import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, Sparkles, X, AlertCircle, Loader2, Utensils } from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';
import { CUISINE_OPTIONS } from '../data/mockData.js';
import { requestAiRecommendationApi } from '../services/aiService.js';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback.jsx';

export default function AiConfigPage() {
  const { aiPreferences, updateAiPreferences } = useMealPlanner();

  const [dailyBudget, setDailyBudget] = useState(aiPreferences.dailyBudget);
  const [dietaryType, setDietaryType] = useState(aiPreferences.dietaryType);
  const [preferredCuisines, setPreferredCuisines] = useState(aiPreferences.preferredCuisines);
  const [dislikedItems, setDislikedItems] = useState(aiPreferences.dislikedItems);
  const [mealType, setMealType] = useState(aiPreferences.mealType);
  const [varietyPreference, setVarietyPreference] = useState(aiPreferences.varietyPreference);
  const [dislikeInput, setDislikeInput] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState('');
  const [recommendation, setRecommendation] = useState(null);

  useEffect(() => {
    setDailyBudget(aiPreferences.dailyBudget);
    setDietaryType(aiPreferences.dietaryType);
    setPreferredCuisines(aiPreferences.preferredCuisines);
    setDislikedItems(aiPreferences.dislikedItems);
    setMealType(aiPreferences.mealType);
    setVarietyPreference(aiPreferences.varietyPreference);
  }, [aiPreferences]);

  function toggleCuisine(cuisine) {
    setPreferredCuisines((prev) =>
      prev.includes(cuisine) ? prev.filter((c) => c !== cuisine) : [...prev, cuisine]
    );
  }

  function addDislikedItem(e) {
    e.preventDefault();
    const trimmed = dislikeInput.trim();
    if (!trimmed) return;
    if (!dislikedItems.some((d) => d.toLowerCase() === trimmed.toLowerCase())) {
      setDislikedItems((prev) => [...prev, trimmed]);
    }
    setDislikeInput('');
  }

  function removeDislikedItem(item) {
    setDislikedItems((prev) => prev.filter((d) => d !== item));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaveError('');
    const parsedBudget = Number(dailyBudget);
    if (!Number.isFinite(parsedBudget) || parsedBudget < 50) {
      setSaveError('Daily total budget must be at least ₹50.');
      return;
    }
    setSaving(true);
    try {
      await updateAiPreferences({
        dailyBudget: parsedBudget,
        dietaryType,
        preferredCuisines,
        dislikedItems,
        mealType,
        varietyPreference,
      });
    } catch (err) {
      setSaveError(err.message || 'Failed to save AI preferences');
    } finally {
      setSaving(false);
    }
  }

  async function handleFetchRecommendation() {
    setRecError('');
    const parsedBudget = Number(dailyBudget);
    if (!Number.isFinite(parsedBudget) || parsedBudget < 50) {
      setRecError('Daily total budget must be at least ₹50.');
      return;
    }
    setRecLoading(true);
    try {
      const res = await requestAiRecommendationApi({
        daily_budget: parsedBudget,
        dietary_type: dietaryType,
        preferred_cuisines: preferredCuisines,
        disliked_items: dislikedItems,
        meal_type: mealType,
        variety_preference: varietyPreference,
      });
      setRecommendation(res);
    } catch (err) {
      setRecError(err.message || 'Could not fetch AI recommendation');
      setRecommendation(null);
    } finally {
      setRecLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 lg:pb-12">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#1C1C1C]">AI Food Configuration</h1>
        <p className="mt-1 text-xs text-[#686B78] sm:text-sm">
          Configure your daily budget (including delivery &amp; platform fees), dietary rules,
          cuisines, and variety preferences. Gemini recommends only verified catalogue meals.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Preferences Form */}
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2"
        >
          {saveError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {/* Daily Budget */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="budget-slider"
                className="text-xs font-bold uppercase tracking-wide text-[#686B78]"
              >
                Daily Total Budget (incl. fees)
              </label>
              <span className="text-lg font-extrabold text-[#FC8019]">
                ₹{Number.isFinite(Number(dailyBudget)) && Number(dailyBudget) > 0
                  ? Number(dailyBudget).toLocaleString('en-IN')
                  : 0}
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                id="budget-slider"
                type="range"
                min={50}
                max={Math.max(10000, Number(dailyBudget) || 10000)}
                step={10}
                value={Math.max(50, Number(dailyBudget) || 50)}
                onChange={(e) => setDailyBudget(Number(e.target.value))}
                className="w-full flex-1 accent-[#FC8019]"
              />
              <div className="flex items-center rounded-xl border border-gray-300 bg-white px-3 py-1.5 focus-within:border-[#FC8019] focus-within:ring-2 focus-within:ring-[#FC8019]/20 sm:w-36">
                <span className="mr-1 text-sm font-bold text-[#686B78]">₹</span>
                <input
                  id="budget-input"
                  aria-label="Custom daily budget in INR"
                  type="number"
                  min={50}
                  step={1}
                  value={dailyBudget}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setDailyBudget(raw === '' ? '' : Number(raw));
                  }}
                  className="w-full bg-transparent text-sm font-bold text-[#1C1C1C] outline-none"
                />
              </div>
            </div>

            {(!Number.isFinite(Number(dailyBudget)) || Number(dailyBudget) < 50) && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                Enter a valid budget of at least ₹50.
              </p>
            )}

            <div className="mt-2.5 flex flex-wrap gap-2">
              {[100, 150, 200, 300, 500, 1000, 2000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDailyBudget(preset)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    Number(dailyBudget) === preset
                      ? 'bg-[#FC8019] text-white'
                      : 'bg-gray-100 text-[#686B78] hover:bg-gray-200'
                  }`}
                >
                  ₹{preset.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Dietary & Meal Type */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#686B78]">
                Dietary Preference
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'veg', label: 'Veg' },
                  { id: 'non_veg', label: 'Non-Veg' },
                  { id: 'any', label: 'Any' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDietaryType(opt.id)}
                    className={`rounded-xl border py-2 text-xs font-bold transition ${
                      dietaryType === opt.id
                        ? 'border-[#FC8019] bg-[#FFF3E8] text-[#FC8019]'
                        : 'border-gray-200 text-[#686B78] hover:bg-gray-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#686B78]">
                Default Meal Type
              </span>
              <div className="grid grid-cols-2 gap-2">
                {['lunch', 'dinner'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMealType(m)}
                    className={`rounded-xl border py-2 text-xs font-bold capitalize transition ${
                      mealType === m
                        ? 'border-[#FC8019] bg-[#FFF3E8] text-[#FC8019]'
                        : 'border-gray-200 text-[#686B78] hover:bg-gray-50'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Preferred Cuisines */}
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#686B78]">
              Preferred Cuisines
            </span>
            <div className="flex flex-wrap gap-2">
              {CUISINE_OPTIONS.map((cuisine) => {
                const active = preferredCuisines.includes(cuisine);
                return (
                  <button
                    key={cuisine}
                    type="button"
                    onClick={() => toggleCuisine(cuisine)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#FC8019] bg-[#FFF3E8] text-[#FC8019]'
                        : 'border-gray-200 text-[#686B78] hover:bg-gray-50'
                    }`}
                  >
                    {cuisine}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Variety Preference */}
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#686B78]">
              Food Variety Preference
            </span>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { id: 'high_variety', label: 'High Variety', desc: 'Avoid recent repeats' },
                { id: 'balanced', label: 'Balanced', desc: 'Mix favorites & new' },
                { id: 'comfort_repeats', label: 'Comfort Repeats', desc: 'Stick to top picks' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVarietyPreference(v.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    varietyPreference === v.id
                      ? 'border-[#FC8019] bg-[#FFF3E8]'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="text-xs font-bold text-[#1C1C1C]">{v.label}</div>
                  <div className="mt-0.5 text-[11px] text-[#686B78]">{v.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Disliked Items */}
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#686B78]">
              Disliked Food Items
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={dislikeInput}
                onChange={(e) => setDislikeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addDislikedItem(e);
                }}
                placeholder="e.g., Mushroom, Brinjal..."
                aria-label="Add disliked food item"
                className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-[#FC8019] focus:outline-none"
              />
              <button
                type="button"
                onClick={addDislikedItem}
                className="inline-flex items-center gap-1 rounded-xl bg-gray-100 px-3.5 py-2 text-xs font-bold text-[#1C1C1C] hover:bg-gray-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {dislikedItems.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => removeDislikedItem(item)}
                    aria-label={`Remove ${item}`}
                    className="rounded-full p-0.5 hover:bg-red-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <Link
              to="/create-schedule"
              className="text-xs font-semibold text-[#FC8019] hover:underline"
            >
              Use in Create Schedule →
            </Link>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={recLoading}
                onClick={handleFetchRecommendation}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300 bg-purple-50 px-4 py-2.5 text-xs font-bold text-purple-800 transition hover:bg-purple-100 disabled:opacity-50"
              >
                {recLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Get AI Recommendation
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FC8019] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#E36D0D] disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </div>
        </form>

        {/* Backend AI Recommendation Panel */}
        <aside className="h-fit space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-purple-700">
              <Sparkles className="h-4 w-4" />
              AI Meal Recommendation
            </div>
            {recommendation?.source && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-[#686B78]">
                {recommendation.source === 'gemini_api' ? 'Gemini AI' : 'Validated Engine'}
              </span>
            )}
          </div>

          {recLoading ? (
            <LoadingState message="Finding the best meal within your budget..." />
          ) : recError ? (
            <ErrorState
              title="Recommendation Failed"
              description={recError}
              onRetry={handleFetchRecommendation}
            />
          ) : !recommendation ? (
            <EmptyState
              title="Test your AI preferences"
              description="Click 'Get AI Recommendation' to see a validated meal pick with full price breakdown."
              actionLabel="Get AI Recommendation"
              onAction={handleFetchRecommendation}
            />
          ) : recommendation.fallback || !recommendation.recommended ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <div className="font-bold">No Eligible Meal Found</div>
              <p className="mt-1 leading-relaxed">{recommendation.explanation}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        recommendation.food_item.dietary_type === 'veg'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {recommendation.food_item.dietary_type === 'veg' ? 'Veg' : 'Non-Veg'}
                    </span>
                    <h2 className="mt-2 text-base font-extrabold text-[#1C1C1C]">
                      {recommendation.food_item.name}
                    </h2>
                    <div className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-[#686B78]">
                      <Utensils className="h-3.5 w-3.5 text-[#FC8019]" />
                      {recommendation.food_item.restaurant_name}
                    </div>
                  </div>
                </div>

                {/* Price & Fee Breakdown */}
                <dl className="mt-4 space-y-1.5 border-t border-purple-200/70 pt-3 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#686B78]">Item Price</dt>
                    <dd className="font-semibold text-[#1C1C1C]">
                      ₹{recommendation.pricing.item_price}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#686B78]">Delivery Fee</dt>
                    <dd className="font-semibold text-[#1C1C1C]">
                      ₹{recommendation.pricing.delivery_fee}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#686B78]">Platform Fee</dt>
                    <dd className="font-semibold text-[#1C1C1C]">
                      ₹{recommendation.pricing.platform_fee}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-purple-200/70 pt-1.5 text-sm font-extrabold">
                    <dt className="text-[#1C1C1C]">Total Payable</dt>
                    <dd className="text-[#FC8019]">₹{recommendation.pricing.total_payable}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-xl bg-[#F8F9FA] p-3.5 text-xs">
                <div className="font-bold text-[#1C1C1C]">Why this meal was selected</div>
                <p className="mt-1 leading-relaxed text-[#686B78]">
                  {recommendation.explanation}
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
