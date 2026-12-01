import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Ban, XCircle, Clock, RefreshCw } from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';
import { EmptyState, LoadingState } from '../components/StateFeedback.jsx';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'skipped', label: 'Skipped' },
  { id: 'expired', label: 'Expired' },
  { id: 'cancelled', label: 'Cancelled' },
];

export default function OrderHistoryPage() {
  const navigate = useNavigate();
  const { orderHistory, historyLoading, refreshOrderHistory } = useMealPlanner();
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return orderHistory;
    return orderHistory.filter((item) => item.order_status === filter);
  }, [orderHistory, filter]);

  const stats = useMemo(() => {
    const confirmed = orderHistory.filter((o) => o.order_status === 'confirmed');
    const skipped = orderHistory.filter((o) => o.order_status === 'skipped');
    const totalSpend = confirmed.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    return {
      confirmedCount: confirmed.length,
      skippedCount: skipped.length,
      totalSpend,
    };
  }, [orderHistory]);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 pb-24 pt-6 lg:pb-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C1C1C]">Order History</h1>
          <p className="mt-1 text-xs text-[#686B78] sm:text-sm">
            Inspect your confirmed (simulated), skipped, expired, and cancelled scheduled meal
            occurrences.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshOrderHistory}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#686B78] hover:bg-gray-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <section className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <div className="text-xs font-medium text-[#686B78]">Simulated Spend</div>
          <div className="mt-1 text-xl font-extrabold text-[#1C1C1C] sm:text-2xl">
            ₹{stats.totalSpend}
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <div className="text-xs font-medium text-[#686B78]">Confirmed</div>
          <div className="mt-1 text-xl font-extrabold text-emerald-600 sm:text-2xl">
            {stats.confirmedCount}
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <div className="text-xs font-medium text-[#686B78]">Skipped</div>
          <div className="mt-1 text-xl font-extrabold text-[#686B78] sm:text-2xl">
            {stats.skippedCount}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              filter === tab.id
                ? 'bg-[#FC8019] text-white'
                : 'border border-gray-200 bg-white text-[#686B78] hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {historyLoading ? (
        <LoadingState message="Loading order history..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No orders in this category"
          description="Confirm or skip a scheduled meal from Order Confirmations to see it here."
          actionLabel="Go to Confirmations"
          onAction={() => navigate('/confirmations')}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const isConfirmed = order.order_status === 'confirmed';
            const isSkipped = order.order_status === 'skipped';
            const isExpired = order.order_status === 'expired';

            return (
              <article
                key={order.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-[#1C1C1C]">
                      {order.food_name_snapshot || 'Scheduled Meal'}
                    </h2>
                    <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-[#686B78]">
                      Simulated
                    </span>
                  </div>
                  <div className="text-xs text-[#686B78]">
                    {order.restaurant_name_snapshot || 'Partner Restaurant'} •{' '}
                    {new Date(order.created_at).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                      isConfirmed
                        ? 'bg-emerald-50 text-emerald-700'
                        : isSkipped
                        ? 'bg-gray-100 text-gray-700'
                        : isExpired
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {isConfirmed ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : isSkipped ? (
                      <Ban className="h-3.5 w-3.5" />
                    ) : isExpired ? (
                      <Clock className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    {order.order_status}
                  </span>

                  <div className="min-w-[60px] text-right text-sm font-extrabold text-[#1C1C1C]">
                    ₹{order.total_amount}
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
