import { scheduleStore } from '../db/scheduleStore.js';
import {
  calculatePricing,
  PLATFORM_FEE,
  recommendMealForUser,
} from './aiRecommendationService.js';
import {
  addDaysToDateStr,
  computeScheduleTimeline,
  getLocalDatePartsInTimezone,
  getWeekdayFromDateStr,
  isValidDateString,
  isValidTimeString,
  isValidTimezone,
} from '../utils/timezone.js';

export class ValidationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = statusCode;
  }
}

export function validateScheduleInput(payload, { partial = false } = {}) {
  if (!payload || typeof payload !== 'object') {
    throw new ValidationError('Request body must be a JSON object');
  }

  if (!partial || payload.meal_type !== undefined) {
    if (!['lunch', 'dinner'].includes(payload.meal_type)) {
      throw new ValidationError("meal_type must be 'lunch' or 'dinner'");
    }
  }

  if (!partial || payload.preferred_time !== undefined) {
    if (!isValidTimeString(payload.preferred_time)) {
      throw new ValidationError("preferred_time must be a valid 24h time in HH:MM format (e.g. '13:00')");
    }
  }

  if (!partial || payload.selection_mode !== undefined) {
    if (!['fixed', 'ai'].includes(payload.selection_mode)) {
      throw new ValidationError("selection_mode must be 'fixed' or 'ai'");
    }
  }

  const effectiveMode = payload.selection_mode;
  if (effectiveMode === 'fixed' && !payload.fixed_food_item_id) {
    throw new ValidationError('fixed_food_item_id is required when selection_mode is fixed');
  }

  if (!partial || payload.weekdays !== undefined) {
    if (!Array.isArray(payload.weekdays) || payload.weekdays.length === 0) {
      throw new ValidationError('weekdays must be a non-empty array of integers (0=Sun..6=Sat)');
    }
    const invalid = payload.weekdays.some(
      (d) => !Number.isInteger(Number(d)) || Number(d) < 0 || Number(d) > 6
    );
    if (invalid) {
      throw new ValidationError('weekdays values must be integers between 0 (Sun) and 6 (Sat)');
    }
  }

  if (payload.timezone !== undefined && !isValidTimezone(payload.timezone)) {
    throw new ValidationError(`Invalid IANA timezone: '${payload.timezone}'`);
  }

  if (
    payload.payment_method !== undefined &&
    !['upi', 'cod'].includes(payload.payment_method)
  ) {
    throw new ValidationError("payment_method must be 'upi' or 'cod'");
  }
}

export async function listUserSchedules(userId, { dbClient } = {}) {
  const [schedules, catalogue] = await Promise.all([
    scheduleStore.listSchedules(userId, { dbClient }),
    scheduleStore.listCatalogue(),
  ]);

  const enriched = await Promise.all(
    schedules.map(async (s) => {
      const food = s.fixed_food_item_id
        ? catalogue.food_items.find((f) => f.id === s.fixed_food_item_id) || null
        : null;
      const occurrences = await scheduleStore.listScheduledOrdersForSchedule(s.id);
      return {
        ...s,
        fixed_food_item: food
          ? {
              ...food,
              total_payable: food.price + food.delivery_fee + PLATFORM_FEE,
            }
          : null,
        upcoming_occurrences_count: occurrences.length,
      };
    })
  );

  return enriched;
}

export async function createUserSchedule(userId, payload, { dbClient } = {}) {
  validateScheduleInput(payload, { partial: false });

  if (payload.selection_mode === 'fixed') {
    const food = await scheduleStore.getFoodItemById(payload.fixed_food_item_id);
    if (!food) {
      throw new ValidationError('Selected fixed_food_item_id does not exist in catalogue', 404);
    }
  }

  const title =
    typeof payload.title === 'string' && payload.title.trim()
      ? payload.title.trim()
      : `${payload.meal_type === 'lunch' ? 'Lunch' : 'Dinner'} Schedule`;

  const schedule = await scheduleStore.createSchedule(
    userId,
    {
      title,
      meal_type: payload.meal_type,
      preferred_time: payload.preferred_time,
      selection_mode: payload.selection_mode,
      fixed_food_item_id: payload.selection_mode === 'fixed' ? payload.fixed_food_item_id : null,
      payment_method: payload.payment_method || 'upi',
      weekdays: payload.weekdays,
      active: payload.active !== undefined ? Boolean(payload.active) : true,
      timezone: payload.timezone || 'Asia/Kolkata',
    },
    { dbClient }
  );

  const generated = await generateOccurrencesForSchedule(schedule);
  return { schedule, generated_occurrences: generated };
}

export async function updateUserSchedule(userId, scheduleId, updates, { dbClient } = {}) {
  const existing = await scheduleStore.getScheduleById(scheduleId, userId, { dbClient });
  if (!existing) {
    throw new ValidationError('Schedule not found', 404);
  }

  const merged = {
    ...existing,
    ...updates,
    fixed_food_item_id:
      (updates.selection_mode ?? existing.selection_mode) === 'ai'
        ? null
        : updates.fixed_food_item_id ?? existing.fixed_food_item_id,
  };
  validateScheduleInput(merged, { partial: false });

  if (merged.selection_mode === 'fixed') {
    const food = await scheduleStore.getFoodItemById(merged.fixed_food_item_id);
    if (!food) {
      throw new ValidationError('Selected fixed_food_item_id does not exist in catalogue', 404);
    }
  }

  const updated = await scheduleStore.updateSchedule(
    scheduleId,
    userId,
    {
      title: merged.title,
      meal_type: merged.meal_type,
      preferred_time: merged.preferred_time,
      selection_mode: merged.selection_mode,
      fixed_food_item_id: merged.fixed_food_item_id,
      payment_method: merged.payment_method || 'upi',
      active: merged.active,
      timezone: merged.timezone,
      weekdays: merged.weekdays,
    },
    { dbClient }
  );

  return updated;
}

export async function setScheduleActiveState(
  userId,
  scheduleId,
  activeState,
  { dbClient } = {}
) {
  const existing = await scheduleStore.getScheduleById(scheduleId, userId, { dbClient });
  if (!existing) {
    throw new ValidationError('Schedule not found', 404);
  }

  const nextActive =
    typeof activeState === 'boolean' ? activeState : !existing.active;

  const updated = await scheduleStore.updateSchedule(
    scheduleId,
    userId,
    {
      active: nextActive,
    },
    { dbClient }
  );

  let generated = [];
  if (updated.active) {
    generated = await generateOccurrencesForSchedule(updated);
  }

  return { schedule: updated, generated_occurrences: generated };
}

export async function deleteUserSchedule(userId, scheduleId, { dbClient } = {}) {
  const deleted = await scheduleStore.deleteSchedule(scheduleId, userId, { dbClient });
  if (!deleted) {
    throw new ValidationError('Schedule not found', 404);
  }
  return { deleted: true, id: scheduleId };
}

export async function listScheduleOccurrences(userId, scheduleId, { dbClient } = {}) {
  const existing = await scheduleStore.getScheduleById(scheduleId, userId, { dbClient });
  if (!existing) {
    throw new ValidationError('Schedule not found', 404);
  }
  return scheduleStore.listScheduledOrdersForSchedule(scheduleId);
}

/**
 * Generates unconfirmed scheduled_orders occurrences for eligible dates in the schedule's timezone.
 * - Paused schedules never generate occurrences.
 * - Only selected weekdays generate occurrences.
 * - Duplicate occurrences for (schedule_id, scheduled_date) are prevented idempotently.
 * - AI mode selects a validated catalogue meal within budget/dietary constraints and keeps status='pending_confirmation'.
 */
export async function generateOccurrencesForSchedule(
  schedule,
  { referenceDate = new Date(), startDateStr = null, daysAhead = 7, geminiClientOverride } = {}
) {
  if (!schedule || !schedule.active) {
    return [];
  }

  const daysNum = Number(daysAhead);
  if (!Number.isInteger(daysNum) || daysNum < 1 || daysNum > 31) {
    throw new ValidationError('daysAhead must be an integer between 1 and 31');
  }

  const tz = schedule.timezone || 'Asia/Kolkata';
  if (!isValidTimezone(tz)) {
    throw new ValidationError(`Invalid schedule timezone: '${tz}'`);
  }

  if (startDateStr !== null) {
    if (!isValidDateString(startDateStr)) {
      throw new ValidationError(`Invalid startDate: '${startDateStr}'. Expected YYYY-MM-DD`);
    }
  }

  const localNow = getLocalDatePartsInTimezone(referenceDate, tz);
  const baseDateStr = startDateStr || localNow.dateStr;

  let fixedTotalAmount = 0;
  if (schedule.selection_mode === 'fixed' && schedule.fixed_food_item_id) {
    const fixedFood = await scheduleStore.getFoodItemById(schedule.fixed_food_item_id);
    if (fixedFood) {
      fixedTotalAmount = calculatePricing(fixedFood).total_payable;
    }
  }

  let catalogueItems = null;
  let preferences = null;
  let recentFoodIds = [];
  if (schedule.selection_mode === 'ai') {
    const [catalogue, prefs, recent] = await Promise.all([
      scheduleStore.listCatalogue(),
      scheduleStore.getFoodPreferences(schedule.user_id),
      scheduleStore.listRecentRecommendedFoodIds(schedule.user_id, 5),
    ]);
    catalogueItems = catalogue.food_items;
    preferences = prefs;
    recentFoodIds = [...recent];
  }

  const createdOccurrences = [];

  for (let offset = 0; offset < daysNum; offset++) {
    const dateStr = addDaysToDateStr(baseDateStr, offset);
    const weekday = getWeekdayFromDateStr(dateStr);

    if (!schedule.weekdays.includes(weekday)) {
      continue;
    }

    const timeline = computeScheduleTimeline(
      dateStr,
      schedule.preferred_time,
      tz
    );

    // Skip if today's confirmation deadline in the schedule's timezone has already passed
    if (
      !startDateStr &&
      offset === 0 &&
      new Date(timeline.confirmation_deadline).getTime() <= referenceDate.getTime()
    ) {
      continue;
    }

    // Check idempotency before calling AI so we don't waste Gemini calls on existing dates
    const existing = await scheduleStore.findOccurrence(schedule.id, dateStr);
    if (existing) {
      continue;
    }

    let foodItemId = schedule.selection_mode === 'fixed' ? schedule.fixed_food_item_id : null;
    let totalAmount = schedule.selection_mode === 'fixed' ? fixedTotalAmount : 0;
    let aiExplanation = null;

    if (schedule.selection_mode === 'ai') {
      const rec = await recommendMealForUser({
        catalogue: catalogueItems,
        preferences,
        mealType: schedule.meal_type,
        recentFoodIds,
        geminiClientOverride,
      });
      if (rec.recommended && rec.food_item) {
        foodItemId = rec.food_item.id;
        totalAmount = rec.pricing.total_payable;
        aiExplanation = rec.explanation;
        recentFoodIds.unshift(rec.food_item.id);
      } else {
        foodItemId = null;
        totalAmount = 0;
        aiExplanation = rec.explanation;
      }
    }

    const { created, occurrence } = await scheduleStore.createOccurrenceIdempotent({
      schedule_id: schedule.id,
      scheduled_date: dateStr,
      food_item_id: foodItemId,
      confirmation_deadline: timeline.confirmation_deadline,
      preferred_delivery_at: timeline.preferred_delivery_at,
      prepare_at: timeline.prepare_at,
      order_processing_at: timeline.order_processing_at,
      payment_method: schedule.payment_method || 'upi',
      total_amount: totalAmount,
      ai_explanation: aiExplanation,
      lifecycle_stage: foodItemId ? 'RECOMMENDATION_READY' : 'OCCURRENCE_GENERATED',
    });

    if (created && occurrence) {
      await scheduleStore.createNotificationIdempotent({
        user_id: schedule.user_id,
        scheduled_order_id: occurrence.id,
        notify_at: timeline.notify_at,
        expires_at: timeline.confirmation_deadline,
      });
      createdOccurrences.push(occurrence);
    }
  }

  return createdOccurrences;
}
