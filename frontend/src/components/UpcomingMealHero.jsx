import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CalendarPlus,
  Check,
  Clock3,
  MoreHorizontal,
  Sparkles,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';

const MEAL_IMAGE_URL =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80';

export default function UpcomingMealHero({
  occurrence,
  loading = false,
  onConfirm,
  onSkip,
  onApproveAlternative,
}) {
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  if (loading) {
    return (
      <div
        role="status"
        className="grid min-h-[240px] animate-pulse overflow-hidden rounded-[13px] border border-[#eceae3] bg-white min-[761px]:grid-cols-[300px_1fr]"
      >
        <div className="h-[180px] bg-[#f4f2ed] min-[761px]:h-auto" />
        <div className="space-y-4 p-6">
          <div className="h-3 w-28 rounded bg-[#f4f2ed]" />
          <div className="h-6 w-56 rounded bg-[#f4f2ed]" />
          <div className="h-4 w-40 rounded bg-[#f4f2ed]" />
          <div className="h-10 w-48 rounded bg-[#f4f2ed]" />
        </div>
      </div>
    );
  }

  if (!occurrence) {
    return (
      <section className="flex flex-col items-center justify-center rounded-[13px] border border-[#eceae3] bg-white px-6 py-10 text-center">
        <div className="grid h-12 w-12 place-items-center rounded-[12px] bg-[#fff1ed] text-[#ee5b35]">
          <Utensils className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-[18px] font-extrabold text-[#262622]">
          No upcoming meals scheduled yet
        </h2>
        <p className="mt-1.5 max-w-md text-[12px] leading-relaxed text-[#898982]">
          Create a recurring lunch or dinner schedule to receive 30-minute pre-order
          confirmations and budget-validated recommendations.
        </p>
        <Link
          to="/create-schedule"
          className="mt-5 inline-flex items-center gap-2 rounded-[10px] bg-[#ee5b35] px-4 py-2.5 text-[12px] font-bold text-white transition hover:bg-[#dc4c27]"
        >
          <CalendarPlus className="h-4 w-4" />
          Create Schedule
        </Link>
      </section>
    );
  }

  const food = occurrence.food_item;
  const pricing = occurrence.pricing;
  const isAi = occurrence.selection_mode === 'ai';
  const isUnavailable = occurrence.status === 'unavailable';
  const altFood = occurrence.alternative_food_item;
  const altPricing = occurrence.alternative_pricing;

  async function handleAction(fn) {
    if (!fn) return;
    setActionError('');
    setBusy(true);
    try {
      await fn(occurrence.id);
    } catch (err) {
      setActionError(err.message || 'Action failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label="Upcoming meal"
      className="grid overflow-hidden rounded-[13px] border border-[#eceae3] bg-white shadow-[0_2px_10px_rgba(38,38,34,0.03)] min-[761px]:min-h-[240px] min-[761px]:grid-cols-[290px_1fr]"
    >
      {/* Food Photograph */}
      <div className="relative h-[180px] w-full bg-[#f4f2ed] min-[761px]:h-full">
        {!imgFailed ? (
          <img
            src={MEAL_IMAGE_URL}
            alt={food?.name || 'Scheduled meal'}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-[#faf8f4] text-[#ee5b35]">
            <Utensils className="h-10 w-10" />
          </div>
        )}

        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-sm ${
            isAi
              ? 'bg-[#eef4e9] text-[#46643d]'
              : 'bg-white/95 text-[#262622]'
          }`}
        >
          {isAi && <Sparkles className="h-3 w-3" />}
          {isAi ? 'AI Pick' : 'Fixed Meal'}
        </span>
      </div>

      {/* Meal Details */}
      <div className="flex flex-col justify-between p-4 min-[761px]:p-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[1.1px] text-[#898982]">
              <span className="h-2 w-2 rounded-full bg-[#ee5b35]" />
              {occurrence.scheduled_date} • {occurrence.meal_type}
            </span>
            <Link
              to="/confirmations"
              aria-label="Open all confirmations"
              className="grid h-7 w-7 place-items-center rounded-full text-[#898982] hover:bg-[#f4f2ed] hover:text-[#262622]"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Link>
          </div>

          <h2 className="mt-1.5 text-[19px] font-extrabold leading-snug tracking-tight text-[#262622] min-[1450px]:text-[20px]">
            {food?.name || 'No Eligible Meal Assigned'}
          </h2>
          <p className="mt-0.5 text-[12px] font-semibold text-[#77776f]">
            {food?.restaurant_name || 'Partner Restaurant'} •{' '}
            <span className="font-normal text-[#898982]">Simulated Order</span>
          </p>

          {/* Meta & Fee Breakdown */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#595950]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Clock3 className="h-3.5 w-3.5 text-[#ee5b35]" />
              {occurrence.preferred_time} ({occurrence.timezone})
            </span>

            {pricing && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Wallet className="h-3.5 w-3.5 text-[#ee5b35]" />
                Item ₹{pricing.item_price} + Delivery ₹{pricing.delivery_fee} + Platform ₹
                {pricing.platform_fee} ={' '}
                <strong className="font-extrabold text-[#262622]">
                  ₹{pricing.total_payable}
                </strong>
              </span>
            )}
          </div>

          {isUnavailable && altFood && altPricing && (
            <div className="mt-3 flex items-start gap-2 rounded-[10px] border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>
                Unavailable — suggested alternative: <strong>{altFood.name}</strong> (₹
                {altPricing.total_payable} incl. fees)
              </span>
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="mt-3 rounded-[9px] border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-medium text-red-700"
            >
              {actionError}
            </div>
          )}
        </div>

        {/* Confirm / Skip Row & 30-Minute Reminder Note */}
        <div className="mt-4 space-y-2.5 pt-2">
          <div className="flex flex-wrap items-center gap-2.5">
            {isUnavailable && altFood ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAction(onApproveAlternative)}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#ee5b35] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#dc4c27] disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                Approve {altFood.name}
              </button>
            ) : (
              <button
                type="button"
                disabled={busy || !food}
                onClick={() => handleAction(onConfirm)}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#ee5b35] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#dc4c27] disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                Confirm Today&apos;s Meal
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => handleAction(onSkip)}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#eceae3] bg-white px-4 py-2 text-[12px] font-bold text-[#595950] transition hover:bg-[#f4f2ed] disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" />
              Skip
            </button>
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-[#898982]">
            <Bell className="h-3.5 w-3.5 text-[#ee5b35]" />
            30-minute reminder window before delivery • No order is placed without your
            confirmation.
          </p>
        </div>
      </div>
    </section>
  );
}
