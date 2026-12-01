import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Clock3,
  Heart,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';
import {
  computeWeeklyOverview,
  formatShortDateBadge,
} from '../utils/weeklyMetrics.js';

function getStatusBadge(status) {
  switch (status) {
    case 'confirmed':
      return { label: 'Confirmed', cls: 'bg-[#eef4e9] text-[#46643d]' };
    case 'skipped':
      return { label: 'Skipped', cls: 'bg-[#f4f2ed] text-[#77776f]' };
    case 'expired':
      return { label: 'Expired', cls: 'bg-amber-50 text-amber-800' };
    case 'unavailable':
      return { label: 'Unavailable', cls: 'bg-red-50 text-red-700' };
    default:
      return { label: 'Pending', cls: 'bg-[#fff1ed] text-[#e65330]' };
  }
}

export default function DashboardRightRail() {
  const navigate = useNavigate();
  const { schedules, confirmations, confirmationsLoading } = useMealPlanner();

  const overview = useMemo(
    () => computeWeeklyOverview({ schedules, confirmations }),
    [schedules, confirmations]
  );

  const visibleUpcoming = overview.upcomingMeals.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* A. Weekly Overview Card */}
      <section aria-label="Weekly overview">
        <div className="text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
          Weekly Overview
        </div>

        <div className="mt-2.5 rounded-[13px] border border-[#eceae3] bg-[#fbfaf7] p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-[24px] font-extrabold tracking-tight text-[#262622]">
              {overview.confirmedCount}
              <span className="text-[13px] font-semibold text-[#898982]">
                {' '}
                / {overview.totalScheduledThisWeek}
              </span>
            </span>
            <span className="text-[11px] font-bold text-[#ee5b35]">
              {overview.completionPercent}% confirmed
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={overview.completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#eceae3]"
          >
            <div
              className="h-full rounded-full bg-[#ee5b35] transition-all"
              style={{ width: `${overview.completionPercent}%` }}
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#eceae3] pt-3 text-center">
            <div>
              <div className="text-[13px] font-extrabold text-[#262622]">
                {overview.totalScheduledThisWeek}
              </div>
              <div className="text-[9px] font-bold uppercase tracking-wide text-[#898982]">
                Scheduled
              </div>
            </div>
            <div>
              <div className="text-[13px] font-extrabold text-[#46643d]">
                {overview.confirmedCount}
              </div>
              <div className="text-[9px] font-bold uppercase tracking-wide text-[#898982]">
                Confirmed
              </div>
            </div>
            <div>
              <div className="text-[13px] font-extrabold text-[#ee5b35]">
                {overview.remainingThisWeek}
              </div>
              <div className="text-[9px] font-bold uppercase tracking-wide text-[#898982]">
                Remaining
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-[10px] leading-relaxed text-[#898982]">
            Current week in Asia/Kolkata ({overview.weekStartStr} to {overview.weekEndStr}).
          </p>
        </div>
      </section>

      <div className="border-t border-[#eceae3]" />

      {/* B. Upcoming Meals Card */}
      <section aria-label="Upcoming meals">
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
            Upcoming Meals
          </div>
          <Link
            to="/confirmations"
            className="text-[10px] font-bold text-[#ee5b35] hover:underline"
          >
            View all
          </Link>
        </div>

        {confirmationsLoading ? (
          <div className="mt-3 space-y-2.5">
            <div className="h-14 animate-pulse rounded-[10px] bg-[#f4f2ed]" />
            <div className="h-14 animate-pulse rounded-[10px] bg-[#f4f2ed]" />
          </div>
        ) : visibleUpcoming.length === 0 ? (
          <div className="mt-3 rounded-[13px] border border-dashed border-[#eceae3] bg-[#fbfaf7] p-4 text-center">
            <p className="text-[11px] text-[#898982]">
              No upcoming meal occurrences yet.
            </p>
            <Link
              to="/create-schedule"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#ee5b35] hover:underline"
            >
              Create a schedule <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            {visibleUpcoming.map((item) => {
              const badge = formatShortDateBadge(item.scheduled_date);
              const statusInfo = getStatusBadge(item.status);
              const isAi = item.selection_mode === 'ai';
              const total = item.pricing?.total_payable ?? item.total_amount ?? 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate('/confirmations')}
                  className="flex w-full items-start gap-2.5 rounded-[11px] border border-[#eceae3] bg-white p-2.5 text-left transition hover:border-[#ee5b35]/60 hover:bg-[#fbfaf7]"
                >
                  {/* Date Badge */}
                  <div className="grid w-9 shrink-0 place-items-center rounded-[8px] bg-[#f4f2ed] py-1 text-center leading-tight">
                    <span className="text-[8px] font-extrabold text-[#898982]">
                      {badge.month}
                    </span>
                    <span className="text-[12px] font-extrabold text-[#262622]">
                      {badge.day}
                    </span>
                  </div>

                  {/* Meal Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-[11px] font-bold text-[#262622]">
                        {item.food_item?.name || item.schedule_title}
                      </span>
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-[6px] ${
                          isAi
                            ? 'bg-[#eef4e9] text-[#46643d]'
                            : 'bg-[#fff1ed] text-[#ee5b35]'
                        }`}
                        title={isAi ? 'AI Pick' : 'Fixed Meal'}
                      >
                        {isAi ? (
                          <Sparkles className="h-3 w-3" />
                        ) : (
                          <UtensilsCrossed className="h-3 w-3" />
                        )}
                      </span>
                    </div>

                    <div className="mt-0.5 truncate text-[10px] text-[#898982]">
                      {item.food_item?.restaurant_name || 'Partner Restaurant'} •{' '}
                      <span className="capitalize">{item.meal_type}</span>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px]">
                      <span className="inline-flex items-center gap-1 text-[#595950]">
                        <Clock3 className="h-3 w-3 text-[#ee5b35]" />
                        {item.preferred_time}
                        {total > 0 && (
                          <strong className="ml-1 text-[#262622]">• ₹{total}</strong>
                        )}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${statusInfo.cls}`}
                      >
                        {statusInfo.label}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between text-[10px] font-bold">
          <Link to="/create-schedule" className="text-[#ee5b35] hover:underline">
            My Schedule
          </Link>
          <Link to="/history" className="text-[#595950] hover:text-[#262622] hover:underline">
            Order History →
          </Link>
        </div>
      </section>

      <div className="border-t border-[#eceae3]" />

      {/* C. Preferences Tip Card */}
      <section
        aria-label="Food preferences tip"
        className="rounded-[13px] border border-[#efede4] bg-[#f8f7f1] p-3.5"
      >
        <div className="mb-2.5 grid h-7 w-7 place-items-center rounded-[7px] bg-[#fff0e9] text-[#e76742]">
          <Heart className="h-3.5 w-3.5" />
        </div>
        <strong className="block text-[12px] font-bold text-[#262622]">
          Better preferences, better meal picks.
        </strong>
        <p className="mt-1 text-[11px] leading-[1.55] text-[#85857c]">
          Set your dietary preferences, favourite cuisines and budget to improve AI
          recommendations.
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] font-bold">
          <Link
            to="/ai-config"
            className="inline-flex items-center gap-0.5 text-[#ee5b35] hover:underline"
          >
            Food Preferences <ChevronRight className="h-3 w-3" />
          </Link>
          <Link
            to="/ai-config"
            className="text-[#595950] hover:text-[#262622] hover:underline"
          >
            AI Configuration
          </Link>
        </div>
      </section>
    </div>
  );
}
