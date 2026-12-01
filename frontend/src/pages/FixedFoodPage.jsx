import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Search, Star, Clock, AlertTriangle } from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';
import { PLATFORM_FEE } from '../data/mockData.js';
import { fetchCatalogueApi } from '../services/scheduleService.js';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback.jsx';

export default function FixedFoodPage() {
  const navigate = useNavigate();
  const { selectedFixedFoodId, setSelectedFixedFoodId } = useMealPlanner();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState('');
  const [dietFilter, setDietFilter] = useState('all');
  const [onlyUnder150, setOnlyUnder150] = useState(false);

  async function loadCatalogue() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchCatalogueApi();
      setItems(res.food_items || []);
    } catch (err) {
      setError(err.message || 'Could not load food catalogue from backend');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalogue();
  }, []);

  const enrichedItems = useMemo(() => {
    return items.map((item) => {
      const deliveryFee = Number(item.delivery_fee ?? 15);
      const price = Number(item.price || 0);
      const totalPayable = price + deliveryFee + PLATFORM_FEE;
      const available = Boolean(item.availability_status) && Boolean(item.restaurant_available);
      return {
        ...item,
        price,
        deliveryFee,
        totalPayable,
        available,
        dietaryType: item.dietary_type,
        restaurantName: item.restaurant_name || 'Partner Restaurant',
        restaurantRating: item.restaurant_rating ?? 4.2,
        etaMinutes: item.eta_minutes ?? 25,
        cuisine: item.cuisine || 'Indian',
      };
    });
  }, [items]);

  const filtered = useMemo(() => {
    return enrichedItems.filter((item) => {
      if (dietFilter === 'veg' && item.dietaryType !== 'veg') return false;
      if (dietFilter === 'non_veg' && item.dietaryType !== 'non_veg') return false;
      if (onlyUnder150 && item.totalPayable > 150) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const match =
          item.name.toLowerCase().includes(q) ||
          item.restaurantName.toLowerCase().includes(q) ||
          item.cuisine.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [enrichedItems, dietFilter, onlyUnder150, query]);

  function handleSelectDish(item) {
    if (!item.available) return;
    setSelectedFixedFoodId(item.id);
    navigate('/create-schedule');
  }

  return (
    <main className="mx-auto max-w-[870px] space-y-6 px-[17px] pb-24 pt-[27px] min-[761px]:px-[36px] min-[761px]:pt-[40px] lg:pb-12">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
            Catalogue
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-[#262622]">Fixed Food Selection</h1>
          <p className="mt-1 text-xs text-[#898982] sm:text-sm">
            Pick a dish to repeat automatically on your scheduled days. Prices include delivery and
            ₹{PLATFORM_FEE} platform fee.
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <section className="flex flex-col gap-3 rounded-[13px] border border-[#eceae3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#898982]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dishes, restaurants, or cuisines..."
            aria-label="Search dishes"
            className="w-full rounded-[10px] border border-[#e8e6df] py-2 pl-9 pr-3 text-sm focus:border-[#ee5b35] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'veg', label: 'Pure Veg' },
            { id: 'non_veg', label: 'Non-Veg' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDietFilter(tab.id)}
              className={`rounded-[10px] px-3 py-1.5 text-xs font-bold transition ${
                dietFilter === tab.id
                  ? 'bg-[#ee5b35] text-white'
                  : 'bg-[#f4f2ed] text-[#77776f] hover:text-[#262622]'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setOnlyUnder150((prev) => !prev)}
            className={`rounded-[10px] border px-3 py-1.5 text-xs font-bold transition ${
              onlyUnder150
                ? 'border-[#46643d] bg-[#eef4e9] text-[#46643d]'
                : 'border-[#eceae3] text-[#77776f] hover:bg-[#f4f2ed]'
            }`}
          >
            Total ≤ ₹150
          </button>
        </div>
      </section>

      {/* Dish Grid */}
      {loading ? (
        <LoadingState message="Loading verified restaurant catalogue..." />
      ) : error ? (
        <ErrorState
          title="Could not load food catalogue"
          description={error}
          onRetry={loadCatalogue}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching dishes found"
          description="Try clearing your search or switching dietary/budget filters."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setDietFilter('all');
            setOnlyUnder150(false);
          }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((item) => {
            const isSelected = selectedFixedFoodId === item.id;
            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-[13px] border bg-white p-5 transition ${
                  !item.available
                    ? 'border-[#eceae3] bg-[#fbfaf7] opacity-75'
                    : isSelected
                    ? 'border-[#ee5b35] ring-2 ring-[#ee5b35]/20'
                    : 'border-[#eceae3] hover:border-[#262622]/30'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                        item.dietaryType === 'veg'
                          ? 'bg-[#eef4e9] text-[#46643d]'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {item.dietaryType === 'veg' ? 'Veg' : 'Non-Veg'}
                    </span>

                    {!item.available ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        <AlertTriangle className="h-3 w-3" /> Unavailable
                      </span>
                    ) : isSelected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#fff1ed] px-2.5 py-0.5 text-[11px] font-bold text-[#e65330]">
                        <CheckCircle2 className="h-3 w-3" /> Selected
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-2.5 text-base font-bold text-[#262622]">{item.name}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#898982]">{item.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#898982]">
                    <span className="font-semibold text-[#262622]">{item.restaurantName}</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#46643d]">
                      <Star className="h-3.5 w-3.5 fill-[#46643d] text-[#46643d]" />
                      {item.restaurantRating}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {item.etaMinutes} mins
                    </span>
                  </div>
                </div>

                <div className="mt-4 border-t border-[#eceae3] pt-3">
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-base font-extrabold text-[#262622]">
                        ₹{item.totalPayable}
                      </div>
                      <div className="text-[11px] text-[#898982]">
                        ₹{item.price} item + ₹{item.deliveryFee + PLATFORM_FEE} fees
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!item.available}
                      onClick={() => handleSelectDish(item)}
                      className={`rounded-[10px] px-4 py-2 text-xs font-bold transition ${
                        !item.available
                          ? 'cursor-not-allowed bg-[#f4f2ed] text-[#898982]'
                          : isSelected
                          ? 'bg-[#262622] text-white hover:bg-black'
                          : 'bg-[#ee5b35] text-white hover:bg-[#dc4c27]'
                      }`}
                    >
                      {!item.available
                        ? 'Unavailable'
                        : isSelected
                        ? 'Use in Schedule'
                        : 'Select Dish'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
