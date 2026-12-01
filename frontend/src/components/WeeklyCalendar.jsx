import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Moon,
  Sparkles,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import {
  addDaysToDateStr,
  formatReadableDate,
  formatWeekRangeLabel,
  getDayNumber,
  getSundayOfWeek,
  getTodayIstDateStr,
  getWeekdayFromDateStr,
} from '../utils/istDate.js';

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function WeeklyCalendar({
  schedules = [],
  confirmations = [],
  onSelectWeekdayForCreate,
}) {
  const todayStr = useMemo(() => getTodayIstDateStr(), []);
  const [weekStartStr, setWeekStartStr] = useState(() => getSundayOfWeek(todayStr));
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysToDateStr(weekStartStr, i)),
    [weekStartStr]
  );

  // Map each date in the visible week to its scheduled occurrences & active routine projections
  const mealsByDate = useMemo(() => {
    const map = {};
    for (const dateStr of weekDates) {
      const weekday = getWeekdayFromDateStr(dateStr);
      const dayOccurrences = confirmations.filter((c) => c.scheduled_date === dateStr);
      const occurrenceSchedIds = new Set(dayOccurrences.map((o) => o.schedule_id));

      // Include active recurring schedules for future/un-generated days in the viewed week
      const recurringMatches = schedules
        .filter(
          (s) =>
            s.active &&
            Array.isArray(s.weekdays) &&
            s.weekdays.includes(weekday) &&
            !occurrenceSchedIds.has(s.id) &&
            dateStr >= todayStr
        )
        .map((s) => ({
          id: `proj-${s.id}-${dateStr}`,
          schedule_id: s.id,
          schedule_title: s.title,
          meal_type: s.mealType,
          preferred_time: s.preferredTime,
          selection_mode: s.selectionMode,
          food_item: s.fixedFoodItem || null,
          status: 'scheduled_routine',
          isProjected: true,
        }));

      map[dateStr] = [...dayOccurrences, ...recurringMatches];
    }
    return map;
  }, [weekDates, confirmations, schedules, todayStr]);

  const selectedMeals = mealsByDate[selectedDateStr] || [];
  const lunchMeals = selectedMeals.filter((m) => m.meal_type === 'lunch');
  const dinnerMeals = selectedMeals.filter((m) => m.meal_type === 'dinner');
  const selectedWeekday = getWeekdayFromDateStr(selectedDateStr);

  function handlePrevWeek() {
    const prev = addDaysToDateStr(weekStartStr, -7);
    setWeekStartStr(prev);
    setSelectedDateStr(prev);
  }

  function handleNextWeek() {
    const next = addDaysToDateStr(weekStartStr, 7);
    setWeekStartStr(next);
    setSelectedDateStr(next);
  }

  function handleJumpToday() {
    setWeekStartStr(getSundayOfWeek(todayStr));
    setSelectedDateStr(todayStr);
  }

  function renderMealItem(meal) {
    const isAi = meal.selection_mode === 'ai';
    return (
      <div
        key={meal.id}
        className="flex items-center justify-between gap-3 rounded-[10px] border border-[#eceae3] bg-[#fbfaf7] px-3.5 py-2.5 text-[12px]"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-bold text-[#262622]">
              {meal.food_item?.name || meal.schedule_title}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isAi
                  ? 'bg-[#eef4e9] text-[#46643d]'
                  : 'bg-[#fff1ed] text-[#e65330]'
              }`}
            >
              {isAi ? (
                <>
                  <Sparkles className="h-2.5 w-2.5" /> AI Pick
                </>
              ) : (
                <>
                  <UtensilsCrossed className="h-2.5 w-2.5" /> Fixed Meal
                </>
              )}
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#898982]">
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3 w-3 text-[#ee5b35]" />
              {meal.preferred_time}
            </span>
            {meal.food_item?.restaurant_name && (
              <span className="truncate">• {meal.food_item.restaurant_name}</span>
            )}
          </div>
        </div>

        <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold capitalize text-[#595950] ring-1 ring-[#eceae3]">
          {meal.status === 'pending_confirmation'
            ? 'Pending'
            : meal.status === 'scheduled_routine'
            ? 'Planned'
            : meal.status}
        </span>
      </div>
    );
  }

  return (
    <section aria-label="Weekly schedule calendar" className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
            Weekly Calendar
          </div>
          <h2 className="mt-0.5 text-[15px] font-extrabold text-[#262622] min-[761px]:text-[17px]">
            Your 7-Day Meal View
          </h2>
        </div>

        {weekStartStr !== getSundayOfWeek(todayStr) && (
          <button
            type="button"
            onClick={handleJumpToday}
            className="text-[11px] font-bold text-[#ee5b35] hover:underline"
          >
            Jump to Today
          </button>
        )}
      </div>

      <div className="rounded-[13px] border border-[#eceae3] bg-white p-3.5 shadow-[0_2px_10px_rgba(38,38,34,0.03)] min-[761px]:p-5">
        {/* Month Header & Arrows */}
        <div className="mb-3.5 flex items-center justify-between">
          <span className="text-[14px] font-extrabold text-[#262622]">
            {formatWeekRangeLabel(weekDates)}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevWeek}
              aria-label="Previous week"
              className="grid h-8 w-8 place-items-center rounded-[9px] border border-[#eceae3] text-[#595950] transition hover:bg-[#f4f2ed]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNextWeek}
              aria-label="Next week"
              className="grid h-8 w-8 place-items-center rounded-[9px] border border-[#eceae3] text-[#595950] transition hover:bg-[#f4f2ed]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 7-Column Week Grid */}
        <div className="grid grid-cols-7 gap-1.5 min-[761px]:gap-2.5">
          {weekDates.map((dateStr, idx) => {
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDateStr;
            const dayMeals = mealsByDate[dateStr] || [];
            const hasMeals = dayMeals.length > 0;

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelectedDateStr(dateStr)}
                aria-pressed={isSelected}
                aria-label={`Select ${formatReadableDate(dateStr)}`}
                className={`flex min-h-[62px] flex-col items-center justify-between rounded-[11px] border px-1 py-2 text-center transition min-[761px]:min-h-[72px] min-[761px]:py-2.5 ${
                  isSelected
                    ? 'border-[#ee5b35] bg-[#fff1ed] text-[#e65330]'
                    : hasMeals
                    ? 'border-[#eceae3] bg-[#fbfaf7] text-[#262622] hover:border-[#ee5b35]/50'
                    : 'border-transparent bg-[#fbfaf7]/60 text-[#898982] hover:border-[#eceae3]'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-wide">
                  {SHORT_DAYS[idx]}
                </span>
                <span
                  className={`grid h-7 w-7 place-items-center rounded-full text-[13px] font-extrabold ${
                    isToday
                      ? 'bg-[#ee5b35] text-white'
                      : isSelected
                      ? 'text-[#e65330]'
                      : 'text-[#262622]'
                  }`}
                >
                  {getDayNumber(dateStr)}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasMeals ? 'bg-[#ee5b35]' : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#eceae3] pt-3 text-[10px] text-[#898982]">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#ee5b35]" />
              Scheduled meal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ee5b35] ring-2 ring-[#fff1ed]" />
              Today (IST)
            </span>
          </div>
          <span>Asia/Kolkata</span>
        </div>

        {/* Selected Day Details */}
        <div className="mt-4 border-t border-[#eceae3] pt-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[13px] font-extrabold text-[#262622]">
              {formatReadableDate(selectedDateStr)}
            </h3>
            {onSelectWeekdayForCreate && (
              <button
                type="button"
                onClick={() => onSelectWeekdayForCreate(selectedWeekday)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ee5b35] hover:underline"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                Plan for {SHORT_DAYS[selectedWeekday]}
              </button>
            )}
          </div>

          {selectedMeals.length === 0 ? (
            <div className="flex flex-col items-center justify-between gap-3 rounded-[11px] border border-dashed border-[#eceae3] bg-[#fbfaf7] px-4 py-4 text-center sm:flex-row sm:text-left">
              <p className="text-[12px] text-[#898982]">
                No meals scheduled for {formatReadableDate(selectedDateStr)}.
              </p>
              {onSelectWeekdayForCreate && (
                <button
                  type="button"
                  onClick={() => onSelectWeekdayForCreate(selectedWeekday)}
                  className="shrink-0 rounded-[9px] bg-[#ee5b35] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#dc4c27]"
                >
                  Schedule {SHORT_DAYS[selectedWeekday]}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {lunchMeals.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#898982]">
                    <Sun className="h-3.5 w-3.5 text-[#ee5b35]" /> Lunch
                  </div>
                  <div className="space-y-2">{lunchMeals.map(renderMealItem)}</div>
                </div>
              )}

              {dinnerMeals.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#898982]">
                    <Moon className="h-3.5 w-3.5 text-[#595950]" /> Dinner
                  </div>
                  <div className="space-y-2">{dinnerMeals.map(renderMealItem)}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
