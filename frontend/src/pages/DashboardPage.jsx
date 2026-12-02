import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  Pencil,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';
import { getFoodWithRestaurant, WEEKDAYS } from '../data/mockData.js';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback.jsx';
import UpcomingMealHero from '../components/UpcomingMealHero.jsx';
import WeeklyCalendar from '../components/WeeklyCalendar.jsx';
import MonthlyCalendar from '../components/MonthlyCalendar.jsx';

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    schedules,
    schedulesLoading,
    schedulesError,
    refreshSchedules,
    aiPreferences,
    confirmations,
    confirmationsLoading,
    confirmOrder,
    skipOrder,
    approveAlternative,
    toggleScheduleActive,
    deleteSchedule,
  } = useMealPlanner();

  const nextUpcoming =
    confirmations.find(
      (c) => c.status === 'pending_confirmation' || c.status === 'unavailable'
    ) || null;

  return (
    <main className="mx-auto max-w-[870px] space-y-8 px-[17px] pt-[27px] min-[761px]:px-[36px] min-[761px]:pt-[40px] min-[1191px]:px-[43px]">
      {/* Greeting & Create Row */}
      <section className="flex items-start justify-between gap-3 min-[761px]:items-center">
        <div>
          <div className="text-[8px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94] min-[761px]:text-[10px]">
            Swiggy Scheduled Meals
          </div>
          <h1 className="mt-1 text-[21px] font-extrabold tracking-tight text-[#262622] min-[761px]:text-[26px]">
            Plan once. Confirm daily.
          </h1>
          <p className="mt-1 text-[11px] text-[#898982] min-[761px]:text-[13px]">
            Your upcoming meal, recurring weekday plans, and budget controls in one place.
          </p>
        </div>

        <Link
          to="/create-schedule"
          aria-label="Create new meal schedule"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[11px] bg-[#ee5b35] p-2.5 text-[12px] font-bold text-white shadow-sm transition hover:bg-[#dc4c27] min-[761px]:px-4 min-[761px]:py-2.5"
        >
          <Plus className="h-[18px] w-[18px]" />
          <span className="hidden min-[761px]:inline">New Schedule</span>
        </Link>
      </section>

      {/* Upcoming Meal Hero Card */}
      <UpcomingMealHero
        occurrence={nextUpcoming}
        loading={confirmationsLoading}
        onConfirm={confirmOrder}
        onSkip={skipOrder}
        onApproveAlternative={approveAlternative}
      />

      {/* Weekly Calendar */}
      <WeeklyCalendar
        schedules={schedules}
        confirmations={confirmations}
        onSelectWeekdayForCreate={(wd) => navigate(`/create-schedule?weekday=${wd}`)}
      />

      {/* Monthly Meal Planning Calendar */}
      <MonthlyCalendar schedules={schedules} confirmations={confirmations} />

      {/* Existing Active Schedules List */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
              Active Plans
            </div>
            <h2 className="mt-0.5 text-[15px] font-extrabold text-[#262622] min-[761px]:text-[17px]">
              Your Meal Schedules ({schedules.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={refreshSchedules}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#eceae3] bg-white px-3 py-1.5 text-[11px] font-bold text-[#595950] transition hover:bg-[#f4f2ed]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {schedulesLoading ? (
          <LoadingState message="Loading your active schedules..." />
        ) : schedulesError ? (
          <ErrorState
            title="Could not load schedules"
            description={schedulesError}
            onRetry={refreshSchedules}
          />
        ) : schedules.length === 0 ? (
          <EmptyState
            title="No meal schedules yet"
            description="Create a recurring lunch or dinner schedule for the weekdays you want."
            actionLabel="Create Your First Schedule"
            onAction={() => navigate('/create-schedule')}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {schedules.map((sched) => {
              const food =
                sched.selectionMode === 'fixed' && sched.fixedFoodId
                  ? sched.fixedFoodItem || getFoodWithRestaurant(sched.fixedFoodId)
                  : null;

              return (
                <article
                  key={sched.id}
                  className={`flex flex-col justify-between rounded-[13px] border border-[#eceae3] bg-white p-5 transition ${
                    sched.active ? '' : 'opacity-70'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#fff1ed] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#e65330]">
                            {sched.mealType}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              sched.selectionMode === 'ai'
                                ? 'bg-[#eef4e9] text-[#46643d]'
                                : 'bg-[#f4f2ed] text-[#595950]'
                            }`}
                          >
                            {sched.selectionMode === 'ai' ? (
                              <>
                                <Sparkles className="h-3 w-3" /> AI Pick
                              </>
                            ) : (
                              <>
                                <UtensilsCrossed className="h-3 w-3" /> Fixed Meal
                              </>
                            )}
                          </span>
                        </div>
                        <h3 className="mt-2 text-[15px] font-bold text-[#262622]">{sched.title}</h3>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          sched.active
                            ? 'bg-[#eef4e9] text-[#46643d]'
                            : 'bg-[#f4f2ed] text-[#898982]'
                        }`}
                      >
                        {sched.active ? 'Active' : 'Paused'}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-[#898982]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#ee5b35]" />
                        {sched.preferredTime} ({sched.timezone || 'Asia/Kolkata'})
                      </span>
                      <span className="rounded bg-[#f4f2ed] px-2 py-0.5 text-[10px] font-semibold text-[#595950]">
                        {sched.upcomingOccurrencesCount ?? 0} upcoming
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {WEEKDAYS.map((day) => {
                        const selected = sched.weekdays.includes(day.id);
                        return (
                          <span
                            key={day.id}
                            className={`rounded-[7px] px-2 py-1 text-[10px] font-bold ${
                              selected
                                ? 'bg-[#262622] text-white'
                                : 'bg-[#f4f2ed] text-[#898982]'
                            }`}
                          >
                            {day.short}
                          </span>
                        );
                      })}
                    </div>

                    <div className="mt-4 rounded-[10px] bg-[#fbfaf7] p-3 text-[12px]">
                      {sched.selectionMode === 'fixed' && food ? (
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-[#262622]">{food.name}</div>
                            <div className="text-[11px] text-[#898982]">
                              {food.restaurant_name || food.restaurantName}
                            </div>
                          </div>
                          <div className="text-right font-extrabold text-[#262622]">
                            ₹{food.total_payable ?? food.totalPayable}
                            <div className="text-[10px] font-normal text-[#898982]">
                              incl. fees
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-[#262622]">
                              AI Budget Meal ({aiPreferences.dietaryType.toUpperCase()})
                            </div>
                            <div className="text-[11px] text-[#898982]">
                              {aiPreferences.preferredCuisines.join(', ') || 'All cuisines'}
                            </div>
                          </div>
                          <div className="text-right font-extrabold text-[#ee5b35]">
                            ≤ ₹{aiPreferences.dailyBudget}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#eceae3] pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleScheduleActive(sched.id)}
                        className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#eceae3] px-3 py-1.5 text-[11px] font-bold text-[#262622] transition hover:bg-[#f4f2ed]"
                      >
                        {sched.active ? (
                          <>
                            <Pause className="h-3.5 w-3.5" /> Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" /> Resume
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/create-schedule?edit=${sched.id}`)}
                        aria-label={`Edit ${sched.title}`}
                        className="inline-flex items-center gap-1 rounded-[9px] border border-[#eceae3] px-2.5 py-1.5 text-[11px] font-bold text-[#262622] transition hover:bg-[#f4f2ed]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSchedule(sched.id)}
                        aria-label={`Delete ${sched.title}`}
                        className="inline-flex items-center gap-1 rounded-[9px] border border-red-200 px-2.5 py-1.5 text-[11px] font-bold text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <Link
                      to={sched.selectionMode === 'fixed' ? '/fixed-food' : '/ai-config'}
                      className="text-[11px] font-bold text-[#ee5b35] hover:underline"
                    >
                      {sched.selectionMode === 'fixed' ? 'Browse Menu' : 'Tune AI Budget'}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
