import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Banknote,
  CalendarCheck,
  Clock,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
  AlertCircle,
  Check,
} from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';
import { getFoodWithRestaurant, WEEKDAYS } from '../data/mockData.js';

const TIMEZONES = [
  { id: 'Asia/Kolkata', label: 'IST (Asia/Kolkata)' },
  { id: 'Asia/Singapore', label: 'SGT (Asia/Singapore)' },
  { id: 'UTC', label: 'UTC' },
  { id: 'Europe/London', label: 'GMT/BST (Europe/London)' },
  { id: 'America/New_York', label: 'EST/EDT (America/New_York)' },
];

export default function CreateSchedulePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const preselectedWeekdayParam = searchParams.get('weekday');
  const preselectedDateParam = searchParams.get('date');

  const {
    schedules,
    createSchedule,
    updateSchedule,
    selectedFixedFoodId,
    setSelectedFixedFoodId,
    aiPreferences,
  } = useMealPlanner();

  const editingSchedule = editId ? schedules.find((s) => s.id === editId) : null;

  const [title, setTitle] = useState('Hostel Weekday Lunch');
  const [mealType, setMealType] = useState('lunch');
  const [preferredTime, setPreferredTime] = useState('13:00');
  const [weekdays, setWeekdays] = useState([2, 4]);
  const [selectionMode, setSelectionMode] = useState('fixed');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingSchedule) {
      setTitle(editingSchedule.title || '');
      setMealType(editingSchedule.mealType || 'lunch');
      setPreferredTime(editingSchedule.preferredTime || '13:00');
      setWeekdays(editingSchedule.weekdays || [2, 4]);
      setSelectionMode(editingSchedule.selectionMode || 'fixed');
      setPaymentMethod(editingSchedule.paymentMethod || 'upi');
      setTimezone(editingSchedule.timezone || 'Asia/Kolkata');
      if (editingSchedule.fixedFoodId) {
        setSelectedFixedFoodId(editingSchedule.fixedFoodId);
      }
    } else if (preselectedWeekdayParam !== null) {
      const wd = Number(preselectedWeekdayParam);
      if (Number.isInteger(wd) && wd >= 0 && wd <= 6) {
        setWeekdays([wd]);
      }
    }
  }, [editingSchedule, preselectedWeekdayParam, setSelectedFixedFoodId]);

  const selectedFood = getFoodWithRestaurant(selectedFixedFoodId);

  function toggleDay(dayId) {
    setWeekdays((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId].sort((a, b) => a - b)
    );
  }

  function applyPreset(days) {
    setWeekdays(days);
    setError('');
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    if (weekdays.length === 0) {
      setError('Please select at least one weekday for your schedule.');
      return;
    }
    if (selectionMode === 'fixed' && !selectedFood) {
      setError('Please choose a food item in Fixed Food Selection first.');
      return;
    }
    if (selectionMode === 'fixed' && !selectedFood.available) {
      setError('The currently selected dish is unavailable. Please pick an available dish.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim() || `${mealType === 'lunch' ? 'Lunch' : 'Dinner'} Schedule`,
        mealType,
        preferredTime,
        weekdays,
        selectionMode,
        fixedFoodId: selectionMode === 'fixed' ? selectedFixedFoodId : null,
        paymentMethod,
        timezone,
      };
      if (editingSchedule) {
        await updateSchedule(editingSchedule.id, payload);
      } else {
        await createSchedule(payload);
      }
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to save schedule');
    } finally {
      setSaving(false);
    }
  }

  const selectedDayLabels = WEEKDAYS.filter((d) => weekdays.includes(d.id))
    .map((d) => d.short)
    .join(', ');

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 lg:pb-12">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#1C1C1C]">
          {editingSchedule ? 'Edit Meal Schedule' : 'Create Meal Schedule'}
        </h1>
        <p className="mt-1 text-xs text-[#686B78] sm:text-sm">
          Choose lunch or dinner, pick your weekdays, configure timezone, and select Fixed Food or
          AI Food mode.
        </p>
        {!editingSchedule && preselectedDateParam && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#fff1ed] px-3 py-1 text-[11px] font-bold text-[#e65330]">
            Planning for selected date: {preselectedDateParam}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2"
        >
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="schedule-title"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#686B78]"
            >
              Schedule Name
            </label>
            <input
              id="schedule-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Hostel Tue/Thu Lunch"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#FC8019] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#686B78]">
                Meal Type
              </span>
              <div className="grid grid-cols-2 gap-2">
                {['lunch', 'dinner'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setMealType(type);
                      if (!editingSchedule) {
                        setPreferredTime(type === 'lunch' ? '13:00' : '20:00');
                      }
                    }}
                    className={`rounded-xl border py-2.5 text-sm font-bold capitalize transition ${
                      mealType === type
                        ? 'border-[#FC8019] bg-[#FFF3E8] text-[#FC8019]'
                        : 'border-gray-200 text-[#686B78] hover:bg-gray-50'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="preferred-time"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#686B78]"
              >
                Preferred Delivery Time
              </label>
              <input
                id="preferred-time"
                type="time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#FC8019] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="schedule-timezone"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#686B78]"
              >
                Timezone
              </label>
              <select
                id="schedule-timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm focus:border-[#FC8019] focus:outline-none"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz.id} value={tz.id}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-[#686B78]">
                Select Weekdays
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset([2, 4])}
                  className="rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-[#686B78] hover:bg-gray-200"
                >
                  Tue &amp; Thu
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset([1, 3])}
                  className="rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-[#686B78] hover:bg-gray-200"
                >
                  Mon &amp; Wed
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset([1, 2, 3, 4, 5])}
                  className="rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-[#686B78] hover:bg-gray-200"
                >
                  Mon–Fri
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {WEEKDAYS.map((day) => {
                const selected = weekdays.includes(day.id);
                return (
                  <button
                    key={day.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleDay(day.id)}
                    className={`rounded-xl py-2.5 text-xs font-bold transition ${
                      selected
                        ? 'bg-[#FC8019] text-white shadow-sm'
                        : 'border border-gray-200 bg-white text-[#686B78] hover:bg-gray-50'
                    }`}
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#686B78]">
              Food Selection Mode
            </span>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSelectionMode('fixed')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  selectionMode === 'fixed'
                    ? 'border-[#FC8019] bg-[#FFF3E8]'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <UtensilsCrossed className="mt-0.5 h-5 w-5 shrink-0 text-[#FC8019]" />
                <div>
                  <div className="text-sm font-bold text-[#1C1C1C]">Fixed Food Mode</div>
                  <div className="mt-0.5 text-xs text-[#686B78]">
                    Repeat your chosen dish on every scheduled day.
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectionMode('ai')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  selectionMode === 'ai'
                    ? 'border-[#FC8019] bg-[#FFF3E8]'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#FC8019]" />
                <div>
                  <div className="text-sm font-bold text-[#1C1C1C]">AI Food Mode</div>
                  <div className="mt-0.5 text-xs text-[#686B78]">
                    Recommend meals within your ₹{aiPreferences.dailyBudget} budget &amp; diet.
                  </div>
                </div>
              </button>
            </div>
          </div>

          {selectionMode === 'fixed' ? (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gray-200 bg-[#F8F9FA] p-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-[11px] font-bold uppercase text-[#686B78]">
                  Selected Fixed Dish
                </div>
                {selectedFood ? (
                  <>
                    <div className="mt-0.5 text-sm font-bold text-[#1C1C1C]">
                      {selectedFood.name} — ₹{selectedFood.totalPayable} incl. fees
                    </div>
                    <div className="text-xs text-[#686B78]">{selectedFood.restaurantName}</div>
                  </>
                ) : (
                  <div className="text-xs text-red-600">No dish selected</div>
                )}
              </div>
              <Link
                to="/fixed-food"
                className="inline-flex items-center justify-center rounded-xl border border-[#FC8019] bg-white px-3.5 py-2 text-xs font-bold text-[#FC8019] transition hover:bg-[#FFF3E8]"
              >
                Change Dish
              </Link>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-purple-200 bg-purple-50 p-4 sm:flex-row sm:items-center">
              <div>
                <div className="text-[11px] font-bold uppercase text-purple-800">
                  Active AI Configuration
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#1C1C1C]">
                  Max ₹{aiPreferences.dailyBudget} • {aiPreferences.dietaryType.toUpperCase()}
                </div>
                <div className="text-xs text-[#686B78]">
                  Cuisines: {aiPreferences.preferredCuisines.join(', ') || 'Any'}
                </div>
              </div>
              <Link
                to="/ai-config"
                className="inline-flex items-center justify-center rounded-xl border border-purple-300 bg-white px-3.5 py-2 text-xs font-bold text-purple-700 transition hover:bg-purple-100"
              >
                Configure AI
              </Link>
            </div>
          )}

          {/* PAYMENT METHOD */}
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#686B78]">
              Payment Method
            </span>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={paymentMethod === 'upi'}
                onClick={() => setPaymentMethod('upi')}
                className={`flex items-start gap-3 rounded-[13px] border p-3.5 text-left transition ${
                  paymentMethod === 'upi'
                    ? 'border-[#ee5b35] bg-[#fff1ed]'
                    : 'border-[#eceae3] bg-white hover:bg-[#fbfaf7]'
                }`}
              >
                <Smartphone
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    paymentMethod === 'upi' ? 'text-[#ee5b35]' : 'text-[#898982]'
                  }`}
                />
                <div>
                  <div className="text-sm font-bold text-[#262622]">Online Payment</div>
                  <div className="mt-0.5 text-xs text-[#898982]">
                    Pay digitally for scheduled meals (Demo preference).
                  </div>
                </div>
              </button>

              <button
                type="button"
                aria-pressed={paymentMethod === 'cod'}
                onClick={() => setPaymentMethod('cod')}
                className={`flex items-start gap-3 rounded-[13px] border p-3.5 text-left transition ${
                  paymentMethod === 'cod'
                    ? 'border-[#ee5b35] bg-[#fff1ed]'
                    : 'border-[#eceae3] bg-white hover:bg-[#fbfaf7]'
                }`}
              >
                <Banknote
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    paymentMethod === 'cod' ? 'text-[#ee5b35]' : 'text-[#898982]'
                  }`}
                />
                <div>
                  <div className="text-sm font-bold text-[#262622]">Cash on Delivery</div>
                  <div className="mt-0.5 text-xs text-[#898982]">
                    Pay when your meal arrives.
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/"
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-[#686B78] hover:bg-gray-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FC8019] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#E36D0D] disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {saving ? 'Saving...' : editingSchedule ? 'Update Schedule' : 'Save Schedule'}
            </button>
          </div>
        </form>

        <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#FC8019]">
            <CalendarCheck className="h-4 w-4" />
            Schedule Preview
          </div>

          <h2 className="mt-3 text-lg font-extrabold text-[#1C1C1C]">
            {title.trim() || 'Untitled Schedule'}
          </h2>

          <dl className="mt-4 space-y-3 border-t border-gray-100 pt-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#686B78]">Meal Type</dt>
              <dd className="font-bold capitalize text-[#1C1C1C]">{mealType}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#686B78]">Delivery Time</dt>
              <dd className="inline-flex items-center gap-1 font-bold text-[#1C1C1C]">
                <Clock className="h-3.5 w-3.5 text-[#FC8019]" />
                {preferredTime}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#686B78]">Timezone</dt>
              <dd className="font-bold text-[#1C1C1C]">{timezone}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-[#686B78]">Active Days</dt>
              <dd className="text-right font-bold text-[#1C1C1C]">
                {selectedDayLabels || 'None selected'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#686B78]">Mode</dt>
              <dd className="font-bold text-[#1C1C1C]">
                {selectionMode === 'fixed' ? 'Fixed Food' : 'AI Food Mode'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#686B78]">Payment Method</dt>
              <dd className="font-bold text-[#1C1C1C]">
                {paymentMethod === 'cod' ? 'Cash on Delivery' : 'UPI / Online (Demo)'}
              </dd>
            </div>
            <div className="flex justify-between border-t border-gray-100 pt-3">
              <dt className="text-[#686B78]">
                {selectionMode === 'fixed' ? 'Total Payable' : 'Budget Cap'}
              </dt>
              <dd className="text-sm font-extrabold text-[#FC8019]">
                {selectionMode === 'fixed'
                  ? `₹${selectedFood?.totalPayable ?? 0}`
                  : `≤ ₹${aiPreferences.dailyBudget}`}
              </dd>
            </div>
          </dl>

          <p className="mt-4 rounded-xl bg-[#F8F9FA] p-3 text-[11px] leading-relaxed text-[#686B78]">
            Occurrences are generated for {selectedDayLabels || 'selected days'} in {timezone}. No
            order is placed automatically without confirmation.
          </p>
        </aside>
      </div>
    </main>
  );
}
