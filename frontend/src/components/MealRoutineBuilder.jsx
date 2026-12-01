import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Leaf,
  Loader2,
  Moon,
  Settings2,
  Sparkles,
  Sun,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';
import { PLATFORM_FEE } from '../data/mockData.js';
import { fetchCatalogueApi } from '../services/scheduleService.js';
import { requestAiRecommendationApi } from '../services/aiService.js';

const WEEKDAY_CHIPS = [
  { id: 0, label: 'Sun' },
  { id: 1, label: 'Mon' },
  { id: 2, label: 'Tue' },
  { id: 3, label: 'Wed' },
  { id: 4, label: 'Thu' },
  { id: 5, label: 'Fri' },
  { id: 6, label: 'Sat' },
];

export default function MealRoutineBuilder({ preselectedWeekday = null }) {
  const {
    aiPreferences,
    updateAiPreferences,
    createSchedule,
    selectedFixedFoodId,
  } = useMealPlanner();

  const [title, setTitle] = useState('');
  const [mealType, setMealType] = useState('lunch');
  const [preferredTime, setPreferredTime] = useState('13:00');
  const [weekdays, setWeekdays] = useState([2, 4]);
  const [selectionMode, setSelectionMode] = useState('ai');
  const [dailyBudget, setDailyBudget] = useState(aiPreferences.dailyBudget || 150);

  const [catalogueItems, setCatalogueItems] = useState([]);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [catalogueError, setCatalogueError] = useState('');
  const [fixedFoodId, setFixedFoodId] = useState(selectedFixedFoodId || '');

  const [aiPreview, setAiPreview] = useState(null);
  const [aiPreviewLoading, setAiPreviewLoading] = useState(false);
  const [aiPreviewError, setAiPreviewError] = useState('');

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const submittingRef = useRef(false);

  useEffect(() => {
    setDailyBudget(aiPreferences.dailyBudget || 150);
  }, [aiPreferences.dailyBudget]);

  useEffect(() => {
    if (preselectedWeekday !== null && preselectedWeekday !== undefined) {
      setWeekdays((prev) =>
        prev.includes(preselectedWeekday)
          ? prev
          : [...prev, preselectedWeekday].sort((a, b) => a - b)
      );
    }
  }, [preselectedWeekday]);

  useEffect(() => {
    let active = true;
    setCatalogueLoading(true);
    setCatalogueError('');
    fetchCatalogueApi()
      .then((res) => {
        if (!active) return;
        const items = res.food_items || [];
        setCatalogueItems(items);
        if (items.length > 0 && !fixedFoodId) {
          const availableFirst = items.find(
            (i) => i.availability_status && i.restaurant_available
          );
          setFixedFoodId((availableFirst || items[0]).id);
        }
      })
      .catch((err) => {
        if (active) setCatalogueError(err.message || 'Could not load food catalogue');
      })
      .finally(() => {
        if (active) setCatalogueLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedFixedItem = useMemo(() => {
    const item = catalogueItems.find((i) => i.id === fixedFoodId) || null;
    if (!item) return null;
    const deliveryFee = Number(item.delivery_fee ?? 15);
    const totalPayable = Number(item.price) + deliveryFee + PLATFORM_FEE;
    return {
      ...item,
      deliveryFee,
      platformFee: PLATFORM_FEE,
      totalPayable,
    };
  }, [catalogueItems, fixedFoodId]);

  function toggleWeekday(dayId) {
    setFormError('');
    setWeekdays((prev) =>
      prev.includes(dayId)
        ? prev.filter((d) => d !== dayId)
        : [...prev, dayId].sort((a, b) => a - b)
    );
  }

  async function handlePreviewAiPick() {
    setAiPreviewLoading(true);
    setAiPreviewError('');
    try {
      const res = await requestAiRecommendationApi({
        daily_budget: Number(dailyBudget),
        dietary_type: aiPreferences.dietaryType,
        preferred_cuisines: aiPreferences.preferredCuisines,
        disliked_items: aiPreferences.dislikedItems,
        meal_type: mealType,
        variety_preference: aiPreferences.varietyPreference,
      });
      setAiPreview(res);
    } catch (err) {
      setAiPreviewError(err.message || 'Could not preview AI pick');
      setAiPreview(null);
    } finally {
      setAiPreviewLoading(false);
    }
  }

  async function handleSaveRoutine(e) {
    e.preventDefault();
    if (submittingRef.current) return;

    setFormError('');
    setSuccessMsg('');

    if (!/^\d{2}:\d{2}$/.test(preferredTime)) {
      setFormError('Please enter a valid delivery time (HH:MM).');
      return;
    }
    if (weekdays.length === 0) {
      setFormError('Select at least one weekday for your meal routine.');
      return;
    }
    const budgetNum = Number(dailyBudget);
    if (!Number.isFinite(budgetNum) || budgetNum < 50) {
      setFormError('Daily budget must be at least ₹50.');
      return;
    }
    if (selectionMode === 'fixed') {
      if (!selectedFixedItem) {
        setFormError('Please select a dish from the catalogue.');
        return;
      }
      if (!selectedFixedItem.availability_status || !selectedFixedItem.restaurant_available) {
        setFormError('Selected dish is currently unavailable. Please choose an available dish.');
        return;
      }
      if (selectedFixedItem.totalPayable > budgetNum) {
        setFormError(
          `${selectedFixedItem.name} total (₹${selectedFixedItem.totalPayable} incl. fees) exceeds your ₹${budgetNum} budget.`
        );
        return;
      }
    }

    submittingRef.current = true;
    setSaving(true);
    try {
      if (selectionMode === 'ai') {
        await updateAiPreferences({
          ...aiPreferences,
          dailyBudget: budgetNum,
          mealType,
        });
      }

      const routineTitle =
        title.trim() ||
        `${selectionMode === 'ai' ? 'AI' : 'Fixed'} ${
          mealType === 'lunch' ? 'Lunch' : 'Dinner'
        } Routine`;

      const created = await createSchedule({
        title: routineTitle,
        mealType,
        preferredTime,
        weekdays,
        selectionMode,
        fixedFoodId: selectionMode === 'fixed' ? fixedFoodId : null,
        timezone: 'Asia/Kolkata',
      });

      setTitle('');
      setSuccessMsg(`Saved "${created.title}" to your weekly schedule.`);
    } catch (err) {
      setFormError(err.message || 'Failed to save meal routine');
    } finally {
      setSaving(false);
      submittingRef.current = false;
    }
  }

  return (
    <section aria-label="Meal routine builder" className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
            Routine Builder
          </div>
          <h2 className="mt-0.5 text-[15px] font-extrabold text-[#262622] min-[761px]:text-[17px]">
            Configure a Recurring Meal
          </h2>
        </div>

        <Link
          to="/ai-config"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ee5b35] hover:underline"
        >
          <Settings2 className="h-3.5 w-3.5" />
          Preferences
        </Link>
      </div>

      <form
        onSubmit={handleSaveRoutine}
        className="overflow-hidden rounded-[13px] border border-[#eceae3] bg-white shadow-[0_2px_10px_rgba(38,38,34,0.03)]"
      >
        {/* Builder Header */}
        <div className="flex items-center justify-between border-b border-[#eceae3] bg-[#faf8f4] px-4 py-3.5 min-[761px]:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#fff1ed] text-[#ee5b35]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <strong className="block text-[13px] font-bold text-[#262622]">
                Meal Routine Builder
              </strong>
              <span className="text-[11px] text-[#898982]">
                Default timezone: Asia/Kolkata (IST)
              </span>
            </div>
          </div>
        </div>

        {/* Builder Content */}
        <div className="space-y-5 p-4 min-[761px]:p-6">
          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-[10px] border border-emerald-200 bg-[#eef4e9] px-3.5 py-2.5 text-[12px] font-semibold text-[#46643d]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Optional Routine Name */}
          <div>
            <label
              htmlFor="routine-title"
              className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
            >
              Routine Name (Optional)
            </label>
            <input
              id="routine-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Hostel Tue/Thu Lunch"
              className="w-full rounded-[10px] border border-[#e8e6df] bg-white px-3.5 py-2 text-[13px] text-[#262622] focus:border-[#ee5b35] focus:outline-none"
            />
          </div>

          {/* Row 1: Meal Type & Delivery Time */}
          <div className="grid gap-4 min-[761px]:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
                Meal Type
              </span>
              <div className="grid grid-cols-2 gap-2 rounded-[11px] bg-[#f4f2ed] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMealType('lunch');
                    setPreferredTime('13:00');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-[9px] py-2 text-[12px] font-bold transition ${
                    mealType === 'lunch'
                      ? 'bg-white text-[#ee5b35] shadow-sm'
                      : 'text-[#77776f] hover:text-[#262622]'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Lunch
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMealType('dinner');
                    setPreferredTime('20:00');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-[9px] py-2 text-[12px] font-bold transition ${
                    mealType === 'dinner'
                      ? 'bg-white text-[#ee5b35] shadow-sm'
                      : 'text-[#77776f] hover:text-[#262622]'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dinner
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="routine-delivery-time"
                className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
              >
                Preferred Delivery Time
              </label>
              <input
                id="routine-delivery-time"
                type="time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full rounded-[10px] border border-[#e8e6df] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#262622] focus:border-[#ee5b35] focus:outline-none"
              />
            </div>
          </div>

          {/* Row 2: Weekday Chips */}
          <div>
            <span className="mb-2 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
              Select Weekdays
            </span>
            <div className="flex flex-wrap gap-1.5 min-[761px]:gap-2">
              {WEEKDAY_CHIPS.map((day) => {
                const selected = weekdays.includes(day.id);
                return (
                  <button
                    key={day.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleWeekday(day.id)}
                    className={`rounded-[9px] px-3 py-2 text-[11px] font-bold transition min-[761px]:px-3.5 ${
                      selected
                        ? 'bg-[#262622] text-white'
                        : 'border border-[#eceae3] bg-[#fbfaf7] text-[#77776f] hover:border-[#262622]/40'
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Food Selection Mode */}
          <div>
            <span className="mb-2 block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
              Food Selection Mode
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSelectionMode('ai')}
                className={`flex items-start gap-2.5 rounded-[11px] border p-3.5 text-left transition ${
                  selectionMode === 'ai'
                    ? 'border-[#ee5b35] bg-[#fff1ed]'
                    : 'border-[#eceae3] bg-white hover:bg-[#fbfaf7]'
                }`}
              >
                <Sparkles
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    selectionMode === 'ai' ? 'text-[#ee5b35]' : 'text-[#898982]'
                  }`}
                />
                <div>
                  <div className="text-[12px] font-bold text-[#262622]">AI Pick</div>
                  <div className="mt-0.5 text-[10px] text-[#898982]">
                    Budget &amp; diet-aware pick
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectionMode('fixed')}
                className={`flex items-start gap-2.5 rounded-[11px] border p-3.5 text-left transition ${
                  selectionMode === 'fixed'
                    ? 'border-[#ee5b35] bg-[#fff1ed]'
                    : 'border-[#eceae3] bg-white hover:bg-[#fbfaf7]'
                }`}
              >
                <UtensilsCrossed
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    selectionMode === 'fixed' ? 'text-[#ee5b35]' : 'text-[#898982]'
                  }`}
                />
                <div>
                  <div className="text-[12px] font-bold text-[#262622]">Fixed Meal</div>
                  <div className="mt-0.5 text-[10px] text-[#898982]">
                    Repeat your chosen dish
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Mode Specific Panel */}
          {selectionMode === 'ai' ? (
            <div className="space-y-3 rounded-[11px] border border-[#eceae3] bg-[#fbfaf7] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[12px]">
                  <span className="font-bold text-[#262622]">
                    Preferences: {aiPreferences.dietaryType.toUpperCase()}
                  </span>
                  <span className="ml-2 text-[#898982]">
                    • {aiPreferences.preferredCuisines.join(', ') || 'All cuisines'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={aiPreviewLoading}
                  onClick={handlePreviewAiPick}
                  className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#eef4e9] px-3 py-1.5 text-[11px] font-bold text-[#46643d] transition hover:opacity-90 disabled:opacity-50"
                >
                  {aiPreviewLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Preview AI Pick
                </button>
              </div>

              {aiPreviewError && (
                <p className="text-[11px] font-medium text-red-600">{aiPreviewError}</p>
              )}

              {aiPreview && (
                <div className="rounded-[9px] border border-[#eceae3] bg-white p-3 text-[12px]">
                  {aiPreview.recommended && aiPreview.food_item ? (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-[#262622]">{aiPreview.food_item.name}</strong>
                        <strong className="text-[#ee5b35]">
                          ₹{aiPreview.pricing.total_payable}
                        </strong>
                      </div>
                      <div className="text-[11px] text-[#898982]">
                        {aiPreview.food_item.restaurant_name} • Item ₹
                        {aiPreview.pricing.item_price} + Delivery ₹
                        {aiPreview.pricing.delivery_fee} + Platform ₹
                        {aiPreview.pricing.platform_fee}
                      </div>
                      <p className="mt-1 text-[11px] text-[#595950]">{aiPreview.explanation}</p>
                    </>
                  ) : (
                    <p className="text-[11px] text-amber-800">{aiPreview.explanation}</p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3 rounded-[11px] border border-[#eceae3] bg-[#fbfaf7] p-4">
              <label
                htmlFor="routine-fixed-dish"
                className="block text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]"
              >
                Choose Dish from Catalogue
              </label>

              {catalogueLoading ? (
                <div className="text-[12px] text-[#898982]">Loading catalogue...</div>
              ) : catalogueError ? (
                <div className="text-[12px] text-red-600">{catalogueError}</div>
              ) : (
                <>
                  <select
                    id="routine-fixed-dish"
                    value={fixedFoodId}
                    onChange={(e) => setFixedFoodId(e.target.value)}
                    className="w-full rounded-[10px] border border-[#e8e6df] bg-white px-3 py-2 text-[13px] text-[#262622] focus:border-[#ee5b35] focus:outline-none"
                  >
                    {catalogueItems.map((item) => {
                      const total =
                        Number(item.price) + Number(item.delivery_fee ?? 15) + PLATFORM_FEE;
                      const unavail = !item.availability_status || !item.restaurant_available;
                      return (
                        <option key={item.id} value={item.id}>
                          {item.name} — {item.restaurant_name} (₹{total} incl. fees)
                          {unavail ? ' [Unavailable]' : ''}
                        </option>
                      );
                    })}
                  </select>

                  {selectedFixedItem && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[9px] border border-[#eceae3] bg-white px-3.5 py-2.5 text-[12px]">
                      <div>
                        <div className="font-bold text-[#262622]">{selectedFixedItem.name}</div>
                        <div className="text-[11px] text-[#898982]">
                          {selectedFixedItem.restaurant_name} • Item ₹{selectedFixedItem.price} +
                          Delivery ₹{selectedFixedItem.deliveryFee} + Platform ₹
                          {selectedFixedItem.platformFee}
                        </div>
                      </div>
                      <strong className="text-[14px] font-extrabold text-[#ee5b35]">
                        ₹{selectedFixedItem.totalPayable}
                      </strong>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Row 4: Budget Panel */}
          <div className="rounded-[11px] border border-[#eceae3] bg-[#faf8f4] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-[#fff1ed] text-[#ee5b35]">
                  <Wallet className="h-4 w-4" />
                </span>
                <div>
                  <strong className="block text-[12px] font-bold text-[#262622]">
                    Daily Total Budget (incl. fees)
                  </strong>
                  <span className="text-[11px] text-[#898982]">
                    Includes food, delivery, and ₹{PLATFORM_FEE} platform fee.
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[12px] font-bold text-[#898982]">₹</span>
                <input
                  type="number"
                  min={50}
                  max={1000}
                  value={dailyBudget}
                  onChange={(e) => setDailyBudget(e.target.value)}
                  aria-label="Daily total budget in rupees"
                  className="w-20 rounded-[9px] border border-[#e8e6df] bg-white px-2.5 py-1.5 text-right text-[14px] font-extrabold text-[#ee5b35] focus:border-[#ee5b35] focus:outline-none"
                />
              </div>
            </div>

            <input
              type="range"
              min={60}
              max={300}
              step={5}
              value={Math.min(300, Math.max(60, Number(dailyBudget) || 150))}
              onChange={(e) => setDailyBudget(Number(e.target.value))}
              aria-label="Daily budget slider"
              className="mt-3 w-full accent-[#ee5b35]"
            />
          </div>

          {/* Fallback Information */}
          <div className="flex items-start gap-2.5 rounded-[10px] bg-[#eef4e9] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#46643d]">
            <Leaf className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              If the selected meal becomes unavailable, you will be offered an alternative and
              must approve it before ordering.
            </span>
          </div>
        </div>

        {/* Builder Footer */}
        <div className="flex flex-col justify-between gap-3 border-t border-[#eceae3] bg-[#faf8f4] px-4 py-3.5 min-[761px]:flex-row min-[761px]:items-center min-[761px]:px-6">
          <p className="text-[11px] leading-relaxed text-[#898982]">
            Your meal is planned in advance. You&apos;ll receive a reminder 30 minutes before
            delivery. Nothing is ordered without your confirmation.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-[10px] bg-[#ee5b35] px-5 py-2.5 text-[12px] font-bold text-white transition hover:bg-[#dc4c27] disabled:opacity-50 min-[761px]:w-auto"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            {saving ? 'Saving...' : 'Save Routine'}
          </button>
        </div>
      </form>
    </section>
  );
}
