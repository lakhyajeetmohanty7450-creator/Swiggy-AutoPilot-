import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback.jsx';

export default function OrderConfirmationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightedOccurrenceId = searchParams.get('occurrenceId') || '';
  const {
    confirmations,
    confirmationsLoading,
    confirmationsError,
    refreshConfirmations,
    confirmOrder,
    skipOrder,
    approveAlternative,
  } = useMealPlanner();

  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;
    const onSwMessage = (event) => {
      if (event.data?.type === 'SW_OCCURRENCE_UPDATED') {
        refreshConfirmations();
      }
    };
    navigator.serviceWorker.addEventListener('message', onSwMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onSwMessage);
  }, [refreshConfirmations]);

  const actionable = confirmations
    .filter((c) => c.status === 'pending_confirmation' || c.status === 'unavailable')
    .sort((a, b) => {
      if (a.id === highlightedOccurrenceId) return -1;
      if (b.id === highlightedOccurrenceId) return 1;
      return 0;
    });
  const resolved = confirmations.filter((c) =>
    ['confirmed', 'skipped', 'expired'].includes(c.status)
  );

  async function runAction(id, fn) {
    setActionError('');
    setBusyId(id);
    try {
      await fn(id);
    } catch (err) {
      setActionError(err.message || 'Action failed');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 pb-24 pt-6 lg:pb-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E8] px-3 py-1 text-[11px] font-bold text-[#FC8019]">
            <BellRing className="h-3.5 w-3.5" />
            30-Minute Pre-Order Confirmation
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-[#1C1C1C]">Order Confirmations</h1>
          <p className="mt-1 text-xs text-[#686B78] sm:text-sm">
            Nothing is ordered unless you explicitly confirm. Skip any day with one tap, or approve
            a safe alternative if an item becomes unavailable.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshConfirmations}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#686B78] hover:bg-gray-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {confirmationsLoading ? (
        <LoadingState message="Checking pending confirmations and notifications..." />
      ) : confirmationsError ? (
        <ErrorState
          title="Could not load confirmations"
          description={confirmationsError}
          onRetry={refreshConfirmations}
        />
      ) : (
        <>
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#686B78]">
              Awaiting Your Decision ({actionable.length})
            </h2>

            {actionable.length === 0 ? (
              <EmptyState
                title="All caught up!"
                description="No pending meal confirmations right now. Check your Order History or create a new schedule."
                actionLabel="View Order History"
                onAction={() => navigate('/history')}
              />
            ) : (
              <div className="space-y-4">
                {actionable.map((item) => {
                  const food = item.food_item;
                  const pricing = item.pricing;
                  const altFood = item.alternative_food_item;
                  const altPricing = item.alternative_pricing;
                  const isFallback = item.status === 'unavailable';
                  const notifStatus = item.notification?.status || 'pending';
                  const isBusy = busyId === item.id;

                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl border bg-white p-5 shadow-sm ${
                        isFallback ? 'border-amber-300' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#1C1C1C]">
                            {item.schedule_title}
                          </span>
                          {item.selection_mode === 'ai' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">
                              <Sparkles className="h-3 w-3" /> AI Pick
                            </span>
                          )}
                          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#686B78]">
                            Simulated Order
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              notifStatus === 'sent'
                                ? 'bg-emerald-50 text-emerald-700'
                                : notifStatus === 'failed'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            Notif: {notifStatus}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                          <Clock className="h-3.5 w-3.5" />
                          {item.scheduled_date} • Est. {item.preferred_time} ({item.timezone})
                        </span>
                      </div>

                      <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl bg-[#F8F9FA] p-4 sm:flex-row sm:items-center">
                        <div>
                          <div className="text-base font-extrabold text-[#1C1C1C]">
                            {food?.name || 'No Eligible Meal Assigned'}
                            {isFallback && (
                              <span className="ml-2 rounded bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">
                                Unavailable
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-[#686B78]">
                            {food?.restaurant_name || 'Partner Restaurant'} • Deadline:{' '}
                            {new Date(item.confirmation_deadline).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                          <div className="mt-1 text-[11px] font-semibold text-[#595950]">
                            Payment:{' '}
                            {item.payment_method === 'cod'
                              ? 'Cash on Delivery'
                              : 'UPI / Online (Demo Preference — Simulated)'}
                          </div>
                        </div>

                        {pricing && !isFallback && (
                          <div className="text-left text-xs sm:text-right">
                            <div className="text-lg font-extrabold text-[#1C1C1C]">
                              ₹{pricing.total_payable}
                            </div>
                            <div className="text-[11px] text-[#686B78]">
                              Item ₹{pricing.item_price} + Delivery ₹{pricing.delivery_fee} +
                              Platform ₹{pricing.platform_fee}
                            </div>
                          </div>
                        )}
                      </div>

                      {item.ai_explanation && (
                        <p className="mt-3 text-xs leading-relaxed text-[#686B78]">
                          {item.ai_explanation}
                        </p>
                      )}

                      {isFallback && altFood && altPricing && (
                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                          <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                            <AlertTriangle className="h-4 w-4 text-amber-600" />
                            Suggested Alternative (Approval Required — No Silent Substitution)
                          </div>
                          <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div>
                              <div className="text-sm font-bold text-[#1C1C1C]">
                                {altFood.name}
                              </div>
                              <div className="text-xs text-[#686B78]">
                                {altFood.restaurant_name}
                              </div>
                            </div>
                            <div className="text-xs font-extrabold text-[#1C1C1C]">
                              ₹{altPricing.total_payable} (Item ₹{altPricing.item_price} + Fees ₹
                              {altPricing.fees_total})
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap justify-end gap-2.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(item.id, skipOrder)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-[#686B78] transition hover:bg-gray-50 disabled:opacity-50"
                        >
                          <XCircle className="h-4 w-4" />
                          Skip Today
                        </button>

                        {isFallback && altFood && altPricing ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => runAction(item.id, approveAlternative)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FC8019] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#E36D0D] disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Approve Alternative (₹{altPricing.total_payable})
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy || !food}
                            onClick={() => runAction(item.id, confirmOrder)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FC8019] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#E36D0D] disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Confirm Order (Simulated)
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {resolved.length > 0 && (
            <section className="space-y-3 pt-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#686B78]">
                Completed / Expired Decisions ({resolved.length})
              </h2>
              <div className="space-y-2">
                {resolved.map((item) => {
                  const isConfirmed = item.status === 'confirmed';
                  const isExpired = item.status === 'expired';
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#1C1C1C]">
                          {item.food_item?.name || 'Scheduled Meal'}
                        </span>
                        <span className="ml-2 text-[#686B78]">
                          ({item.scheduled_date} • {item.preferred_time})
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold capitalize ${
                          isConfirmed
                            ? 'bg-emerald-50 text-emerald-700'
                            : isExpired
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {isConfirmed ? 'Confirmed (Simulated)' : item.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
