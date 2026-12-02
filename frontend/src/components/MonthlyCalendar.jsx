import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Banknote,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  Moon,
  Smartphone,
  Sparkles,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import {
  addMonthsToYearMonth,
  formatMonthYearLabel,
  formatReadableDate,
  getMonthCalendarCells,
  getTodayIstDateStr,
  getWeekdayFromDateStr,
  getYearMonthFromDateStr,
} from '../utils/istDate.js';
import { buildMonthlyMealsMap } from '../utils/monthlyCalendar.js';

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const STATUS_META = {
  planned: {
    label: 'Planned',
    dotClass: 'bg-[#16a34a]',
    badgeClass: 'bg-[#eef4e9] text-[#16a34a]',
  },
  pending_confirmation: {
    label: 'Pending confirmation',
    dotClass: 'bg-[#d97706]',
    badgeClass: 'bg-amber-50 text-amber-800',
  },
  confirmed: {
    label: 'Confirmed',
    dotClass: 'bg-[#166534]',
    badgeClass: 'bg-emerald-100 text-[#166534]',
  },
  skipped: {
    label: 'Skipped',
    dotClass: 'bg-[#77776f]',
    badgeClass: 'bg-[#f4f2ed] text-[#77776f]',
  },
  expired: {
    label: 'Expired',
    dotClass: 'bg-[#b91c1c]',
    badgeClass: 'bg-red-50 text-[#b91c1c]',
  },
  unavailable: {
    label: 'Pending confirmation',
    dotClass: 'bg-[#d97706]',
    badgeClass: 'bg-amber-50 text-amber-800',
  },
};

export default function MonthlyCalendar({ schedules = [], confirmations = [] }) {
  const navigate = useNavigate();
  const todayStr = useMemo(() => getTodayIstDateStr(), []);
  const initialYm = useMemo(() => getYearMonthFromDateStr(todayStr), [todayStr]);

  const [viewYearMonth, setViewYearMonth] = useState(initialYm);
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

  const cells = useMemo(
    () => getMonthCalendarCells(viewYearMonth.year, viewYearMonth.month),
    [viewYearMonth.year, viewYearMonth.month]
  );

  const mealsByDate = useMemo(
    () => buildMonthlyMealsMap({ cells, schedules, confirmations, todayStr }),
    [cells, schedules, confirmations, todayStr]
  );

  const selectedEntry = mealsByDate[selectedDateStr] || {
    meals: [],
    statuses: [],
    hasMeals: false,
  };
  const selectedMeals = selectedEntry.meals;
  const lunchMeals = selectedMeals.filter((m) => m.meal_type === 'lunch');
  const dinnerMeals = selectedMeals.filter((m) => m.meal_type === 'dinner');
  const selectedWeekday = getWeekdayFromDateStr(selectedDateStr);

  function handlePrevMonth() {
    const nextYm = addMonthsToYearMonth(viewYearMonth.year, viewYearMonth.month, -1);
    setViewYearMonth(nextYm);
    setSelectedDateStr(
      `${nextYm.year}-${String(nextYm.month).padStart(2, '0')}-01`
    );
  }

  function handleNextMonth() {
    const nextYm = addMonthsToYearMonth(viewYearMonth.year, viewYearMonth.month, 1);
    setViewYearMonth(nextYm);
    setSelectedDateStr(
      `${nextYm.year}-${String(nextYm.month).padStart(2, '0')}-01`
    );
  }

  function handleToday() {
    setViewYearMonth(initialYm);
    setSelectedDateStr(todayStr);
  }

  function handleSelectCell(cell) {
    setSelectedDateStr(cell.dateStr);
    if (!cell.isCurrentMonth) {
      setViewYearMonth(getYearMonthFromDateStr(cell.dateStr));
    }
  }

  function renderMealCard(meal) {
    const isAi = meal.selection_mode === 'ai';
    const meta = STATUS_META[meal.status] || STATUS_META.planned;

    return (
      <div
        key={meal.id}
        className="rounded-[11px] border border-[#eceae3] bg-[#fbfaf7] p-3 text-[12px]"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <strong className="truncate text-[13px] font-bold text-[#262622]">
                {meal.food_item?.name || meal.schedule_title}
              </strong>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isAi
                    ? 'bg-[#eef4e9] text-[#46643d]'
                    : 'bg-[#fff1ed] text-[#e65330]'
                }`}
              >
                {isAi ? (
                  <>
                    <Sparkles className="h-2.5 w-2.5" /> AI Food
                  </>
                ) : (
                  <>
                    <UtensilsCrossed className="h-2.5 w-2.5" /> Fixed Food
                  </>
                )}
              </span>
            </div>

            <div className="mt-0.5 text-[11px] text-[#77776f]">
              {meal.food_item?.restaurant_name ||
                (isAi ? 'AI recommendation pending generation' : 'Partner Restaurant')}
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#595950]">
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3 w-3 text-[#ee5b35]" />
            {meal.preferred_time}
          </span>
          <span className="inline-flex items-center gap-1">
            {meal.payment_method === 'cod' ? (
              <>
                <Banknote className="h-3 w-3 text-[#898982]" /> Cash on Delivery
              </>
            ) : (
              <>
                <Smartphone className="h-3 w-3 text-[#898982]" /> UPI / Online (Demo)
              </>
            )}
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-3 border-t border-[#eceae3] pt-2 text-[11px] font-bold">
          <Link
            to={`/create-schedule?edit=${meal.schedule_id}`}
            className="inline-flex items-center gap-1 text-[#ee5b35] hover:underline"
          >
            Edit Schedule <ExternalLink className="h-3 w-3" />
          </Link>
          {meal.isOccurrence && (
            <Link
              to="/confirmations"
              className="inline-flex items-center gap-1 text-[#595950] hover:text-[#262622] hover:underline"
            >
              Confirmation Details →
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <section aria-label="Monthly meal planning calendar" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
            Monthly Calendar
          </div>
          <h2 className="mt-0.5 text-[15px] font-extrabold text-[#262622] min-[761px]:text-[17px]">
            Full Month Meal Overview
          </h2>
        </div>

        <button
          type="button"
          onClick={handleToday}
          className="rounded-[9px] border border-[#eceae3] bg-white px-3 py-1.5 text-[11px] font-bold text-[#ee5b35] transition hover:bg-[#fff1ed]"
        >
          Today
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        {/* Calendar Grid Card */}
        <div className="rounded-[13px] border border-[#eceae3] bg-white p-3.5 shadow-[0_2px_10px_rgba(38,38,34,0.03)] min-[761px]:p-5">
          {/* Month Navigation Header */}
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="text-[15px] font-extrabold text-[#262622]">
              {formatMonthYearLabel(viewYearMonth.year, viewYearMonth.month)}
            </h3>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="grid h-8 w-8 place-items-center rounded-[9px] border border-[#eceae3] text-[#595950] transition hover:bg-[#f4f2ed]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="grid h-8 w-8 place-items-center rounded-[9px] border border-[#eceae3] text-[#595950] transition hover:bg-[#f4f2ed]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
            {WEEKDAY_HEADERS.map((wd) => (
              <div
                key={wd}
                className="py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#9c9b94]"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 gap-1 min-[761px]:gap-1.5">
            {cells.map((cell) => {
              const info = mealsByDate[cell.dateStr] || {
                meals: [],
                statuses: [],
                hasMeals: false,
              };
              const isToday = cell.dateStr === todayStr;
              const isSelected = cell.dateStr === selectedDateStr;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => handleSelectCell(cell)}
                  aria-pressed={isSelected}
                  aria-label={`${formatReadableDate(cell.dateStr)}${
                    info.hasMeals ? `, ${info.meals.length} planned` : ', no meals planned'
                  }`}
                  className={`flex min-h-[48px] flex-col items-center justify-between rounded-[10px] border px-1 py-1.5 transition min-[761px]:min-h-[54px] ${
                    !cell.isCurrentMonth
                      ? 'border-transparent bg-[#fbfaf7]/40 opacity-45 hover:border-[#eceae3]'
                      : isSelected
                      ? 'border-[#ee5b35] bg-[#fff1ed]'
                      : isToday
                      ? 'border-[#ee5b35]/60 bg-white'
                      : 'border-[#eceae3]/70 bg-white hover:border-[#ee5b35]/40'
                  }`}
                >
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-full text-[12px] font-bold ${
                      isToday
                        ? 'bg-[#ee5b35] text-white'
                        : isSelected
                        ? 'font-extrabold text-[#e65330]'
                        : 'text-[#262622]'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>

                  {/* Status Indicator Dots */}
                  <div className="flex min-h-[8px] items-center justify-center gap-0.5">
                    {info.statuses.length === 0 ? (
                      <span
                        title="No plan"
                        className="h-1.5 w-1.5 rounded-full bg-[#d6d3cb]"
                      />
                    ) : (
                      info.statuses.slice(0, 3).map((st) => {
                        const meta = STATUS_META[st] || STATUS_META.planned;
                        return (
                          <span
                            key={st}
                            title={meta.label}
                            className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                          />
                        );
                      })
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Status Legend */}
          <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-[#eceae3] pt-3 text-[10px] text-[#898982]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#16a34a]" /> Planned
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#d97706]" /> Pending
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#166534]" /> Confirmed
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#77776f]" /> Skipped
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#b91c1c]" /> Expired
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#d6d3cb]" /> No plan
            </span>
          </div>
        </div>

        {/* Selected-Date Details Panel */}
        <aside
          aria-label="Selected date meal details"
          className="flex flex-col justify-between rounded-[13px] border border-[#eceae3] bg-white p-4 shadow-[0_2px_10px_rgba(38,38,34,0.03)] min-[761px]:p-5"
        >
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-[#eceae3] pb-3">
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-[1.1px] text-[#9c9b94]">
                  Selected Date
                </div>
                <h3 className="mt-0.5 text-[15px] font-extrabold text-[#262622]">
                  {formatReadableDate(selectedDateStr)}
                </h3>
                <div className="text-[11px] text-[#898982]">
                  {selectedDateStr} • Asia/Kolkata
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(`/create-schedule?weekday=${selectedWeekday}&date=${selectedDateStr}`)
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-[9px] bg-[#fff1ed] px-2.5 py-1.5 text-[11px] font-bold text-[#e65330] transition hover:bg-[#fce2d9]"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                Plan a Meal
              </button>
            </div>

            {selectedMeals.length === 0 ? (
              <div className="mt-5 flex flex-col items-center justify-center rounded-[11px] border border-dashed border-[#eceae3] bg-[#fbfaf7] px-4 py-8 text-center">
                <p className="text-[12px] font-semibold text-[#595950]">
                  No meals planned for this date.
                </p>
                <p className="mt-1 text-[11px] text-[#898982]">
                  Create a Fixed Food or AI Food routine for this weekday.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/create-schedule?weekday=${selectedWeekday}&date=${selectedDateStr}`
                    )
                  }
                  className="mt-4 inline-flex items-center gap-1.5 rounded-[10px] bg-[#ee5b35] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#dc4c27]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Plan a Meal
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {lunchMeals.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#898982]">
                      <Sun className="h-3.5 w-3.5 text-[#ee5b35]" /> Lunch
                    </div>
                    <div className="space-y-2">{lunchMeals.map(renderMealCard)}</div>
                  </div>
                )}

                {dinnerMeals.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#898982]">
                      <Moon className="h-3.5 w-3.5 text-[#595950]" /> Dinner
                    </div>
                    <div className="space-y-2">{dinnerMeals.map(renderMealCard)}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
