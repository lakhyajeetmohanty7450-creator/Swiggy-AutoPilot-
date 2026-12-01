import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_AI_PREFERENCES } from '../data/mockData.js';
import { useAuth } from './AuthContext.jsx';
import {
  createScheduleApi,
  deleteScheduleApi,
  fetchSchedulesApi,
  toggleScheduleApi,
  updateScheduleApi,
} from '../services/scheduleService.js';
import { fetchPreferencesApi, savePreferencesApi } from '../services/aiService.js';
import {
  approveAlternativeApi,
  confirmOccurrenceApi,
  fetchConfirmationsApi,
  fetchOrderHistoryApi,
  skipOccurrenceApi,
} from '../services/confirmationService.js';

const MealPlannerContext = createContext(null);

function mapBackendSchedule(s) {
  return {
    id: s.id,
    title: s.title || `${s.meal_type === 'lunch' ? 'Lunch' : 'Dinner'} Schedule`,
    mealType: s.meal_type,
    preferredTime: s.preferred_time,
    weekdays: s.weekdays || [],
    selectionMode: s.selection_mode,
    fixedFoodId: s.fixed_food_item_id || null,
    fixedFoodItem: s.fixed_food_item || null,
    paymentMethod: s.payment_method || 'upi',
    active: Boolean(s.active),
    timezone: s.timezone || 'Asia/Kolkata',
    upcomingOccurrencesCount: s.upcoming_occurrences_count ?? 0,
    createdAt: s.created_at,
  };
}

export function MealPlannerProvider({ children }) {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [schedulesLoading, setSchedulesLoading] = useState(true);
  const [schedulesError, setSchedulesError] = useState('');

  const [aiPreferences, setAiPreferences] = useState(INITIAL_AI_PREFERENCES);
  const [confirmations, setConfirmations] = useState([]);
  const [confirmationsLoading, setConfirmationsLoading] = useState(true);
  const [confirmationsError, setConfirmationsError] = useState('');

  const [orderHistory, setOrderHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const [selectedFixedFoodId, setSelectedFixedFoodId] = useState(
    '20000000-0000-4000-8000-000000000001'
  );
  const [toast, setToast] = useState(null);

  function showToast(message, type = 'success') {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3500);
  }

  const refreshSchedules = useCallback(async () => {
    setSchedulesLoading(true);
    setSchedulesError('');
    try {
      const data = await fetchSchedulesApi();
      setSchedules((data.schedules || []).map(mapBackendSchedule));
    } catch (err) {
      setSchedulesError(err.message || 'Could not load schedules from backend');
    } finally {
      setSchedulesLoading(false);
    }
  }, []);

  const refreshConfirmations = useCallback(async () => {
    setConfirmationsLoading(true);
    setConfirmationsError('');
    try {
      const data = await fetchConfirmationsApi();
      setConfirmations(data.confirmations || []);
    } catch (err) {
      setConfirmationsError(err.message || 'Could not load confirmations');
    } finally {
      setConfirmationsLoading(false);
    }
  }, []);

  const refreshOrderHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const data = await fetchOrderHistoryApi();
      setOrderHistory(data.order_history || []);
    } catch {
      // Keep existing state if unreachable
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setSchedules([]);
      setConfirmations([]);
      setOrderHistory([]);
      setSchedulesLoading(false);
      setConfirmationsLoading(false);
      setHistoryLoading(false);
      return;
    }

    refreshSchedules();
    refreshConfirmations();
    refreshOrderHistory();
    fetchPreferencesApi()
      .then((res) => {
        if (res?.preferences) {
          const p = res.preferences;
          setAiPreferences({
            dailyBudget: Number(p.daily_budget ?? 150),
            dietaryType: p.dietary_type || 'veg',
            preferredCuisines: p.preferred_cuisines || [],
            dislikedItems: p.disliked_items || [],
            mealType: p.meal_type || 'lunch',
            varietyPreference: p.variety_preference || 'balanced',
          });
        }
      })
      .catch(() => {});
  }, [user, refreshSchedules, refreshConfirmations, refreshOrderHistory]);

  async function createSchedule(newSchedule) {
    const res = await createScheduleApi({
      title: newSchedule.title,
      meal_type: newSchedule.mealType,
      preferred_time: newSchedule.preferredTime,
      weekdays: newSchedule.weekdays,
      selection_mode: newSchedule.selectionMode,
      fixed_food_item_id:
        newSchedule.selectionMode === 'fixed' ? newSchedule.fixedFoodId : null,
      payment_method: newSchedule.paymentMethod || 'upi',
      timezone: newSchedule.timezone || 'Asia/Kolkata',
    });

    await Promise.all([refreshSchedules(), refreshConfirmations()]);
    const count = res.generated_occurrences?.length || 0;
    showToast(
      `Schedule "${res.schedule.title}" saved (${count} upcoming occurrence${
        count === 1 ? '' : 's'
      } generated).`
    );
    return res.schedule;
  }

  async function updateSchedule(scheduleId, updates) {
    const res = await updateScheduleApi(scheduleId, {
      title: updates.title,
      meal_type: updates.mealType,
      preferred_time: updates.preferredTime,
      weekdays: updates.weekdays,
      selection_mode: updates.selectionMode,
      fixed_food_item_id:
        updates.selectionMode === 'fixed' ? updates.fixedFoodId : null,
      payment_method: updates.paymentMethod || 'upi',
      timezone: updates.timezone || 'Asia/Kolkata',
    });

    await Promise.all([refreshSchedules(), refreshConfirmations()]);
    showToast(`Updated "${res.schedule.title}".`);
    return res.schedule;
  }

  async function toggleScheduleActive(scheduleId) {
    try {
      const res = await toggleScheduleApi(scheduleId);
      await Promise.all([refreshSchedules(), refreshConfirmations()]);
      showToast(
        res.schedule.active
          ? `Resumed "${res.schedule.title}"`
          : `Paused "${res.schedule.title}"`,
        'info'
      );
    } catch (err) {
      showToast(err.message || 'Failed to update schedule status', 'info');
    }
  }

  async function deleteSchedule(scheduleId) {
    const target = schedules.find((s) => s.id === scheduleId);
    try {
      await deleteScheduleApi(scheduleId);
      setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
      await Promise.all([refreshConfirmations(), refreshOrderHistory()]);
      if (target) {
        showToast(`Deleted "${target.title}"`, 'info');
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete schedule', 'info');
    }
  }

  async function updateAiPreferences(nextPrefs) {
    const res = await savePreferencesApi({
      daily_budget: Number(nextPrefs.dailyBudget),
      dietary_type: nextPrefs.dietaryType,
      preferred_cuisines: nextPrefs.preferredCuisines,
      disliked_items: nextPrefs.dislikedItems,
      meal_type: nextPrefs.mealType,
      variety_preference: nextPrefs.varietyPreference,
    });
    const saved = res.preferences;
    setAiPreferences({
      dailyBudget: Number(saved.daily_budget),
      dietaryType: saved.dietary_type,
      preferredCuisines: saved.preferred_cuisines || [],
      dislikedItems: saved.disliked_items || [],
      mealType: saved.meal_type || nextPrefs.mealType,
      varietyPreference: saved.variety_preference || nextPrefs.varietyPreference,
    });
    showToast('AI food preferences & budget saved!');
    return saved;
  }

  async function confirmOrder(occurrenceId) {
    const res = await confirmOccurrenceApi(occurrenceId);
    await Promise.all([refreshConfirmations(), refreshOrderHistory()]);
    showToast(res.message || 'Simulated order confirmed!');
    return res;
  }

  async function skipOrder(occurrenceId) {
    const res = await skipOccurrenceApi(occurrenceId);
    await Promise.all([refreshConfirmations(), refreshOrderHistory()]);
    showToast(res.message || 'Occurrence skipped.', 'info');
    return res;
  }

  async function approveAlternative(occurrenceId) {
    const res = await approveAlternativeApi(occurrenceId);
    await Promise.all([refreshConfirmations(), refreshOrderHistory()]);
    showToast(res.message || 'Alternative approved and simulated order placed!');
    return res;
  }

  return (
    <MealPlannerContext.Provider
      value={{
        schedules,
        schedulesLoading,
        schedulesError,
        refreshSchedules,
        aiPreferences,
        confirmations,
        confirmationsLoading,
        confirmationsError,
        refreshConfirmations,
        orderHistory,
        historyLoading,
        refreshOrderHistory,
        selectedFixedFoodId,
        setSelectedFixedFoodId,
        createSchedule,
        updateSchedule,
        toggleScheduleActive,
        deleteSchedule,
        updateAiPreferences,
        confirmOrder,
        skipOrder,
        approveAlternative,
        toast,
        showToast,
        dismissToast: () => setToast(null),
      }}
    >
      {children}
    </MealPlannerContext.Provider>
  );
}

export function useMealPlanner() {
  const ctx = useContext(MealPlannerContext);
  if (!ctx) {
    throw new Error('useMealPlanner must be used within MealPlannerProvider');
  }
  return ctx;
}
