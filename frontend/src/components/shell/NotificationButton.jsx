import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  BellOff,
  BellRing,
  Check,
  Clock,
  RefreshCw,
  ShieldAlert,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useMealPlanner } from '../../context/MealPlannerContext.jsx';
import {
  fetchAutomationStatus,
  fetchNotifications,
  subscribeBrowserPush,
  unsubscribeBrowserPush,
} from '../../services/automationService.js';

function formatIstShort(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function NotificationButton({ unreadCount = 0 }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    confirmations,
    confirmationsLoading,
    confirmationsError,
    refreshConfirmations,
    confirmOrder,
    skipOrder,
  } = useMealPlanner();

  const [open, setOpen] = useState(false);
  const [pushStatus, setPushStatus] = useState(null);
  const [scheduledReminders, setScheduledReminders] = useState([]);
  const [pushLoading, setPushLoading] = useState(false);
  const [busyOccurrenceId, setBusyOccurrenceId] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [permissionState, setPermissionState] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  const containerRef = useRef(null);
  const fetchingRef = useRef(false);

  const loadDropdownData = useCallback(async () => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    try {
      if (typeof Notification !== 'undefined') {
        setPermissionState(Notification.permission);
      }
      const [, autoData, notifData] = await Promise.all([
        refreshConfirmations(),
        fetchAutomationStatus().catch(() => null),
        fetchNotifications().catch(() => null),
      ]);
      if (autoData) {
        setPushStatus(autoData.push || null);
      }
      if (notifData?.notifications) {
        setScheduledReminders(notifData.notifications);
      }
    } finally {
      fetchingRef.current = false;
    }
  }, [refreshConfirmations]);

  // Auto-hide when navigating to another page
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return undefined;
    loadDropdownData();

    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open, loadDropdownData]);

  const pendingItems = confirmations.filter(
    (c) => c.status === 'pending_confirmation' || c.status === 'unavailable'
  );
  const recentNotifications = confirmations
    .filter((c) => ['confirmed', 'skipped', 'expired'].includes(c.status))
    .slice(0, 3);
  const upcomingReminders = scheduledReminders
    .filter((n) => n.status === 'pending' || n.status === 'sent')
    .slice(0, 3);

  const badgeCount = pendingItems.length > 0 ? pendingItems.length : unreadCount;

  const handleSelectOccurrence = (occurrenceId) => {
    setOpen(false);
    navigate(
      occurrenceId
        ? `/confirmations?occurrenceId=${encodeURIComponent(occurrenceId)}`
        : '/confirmations'
    );
  };

  const handleConfirm = async (occurrenceId) => {
    if (busyOccurrenceId) return;
    setBusyOccurrenceId(occurrenceId);
    setFeedback(null);
    try {
      const res = await confirmOrder(occurrenceId);
      setFeedback({
        type: 'success',
        text: res?.message || 'Simulated meal order confirmed.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not confirm order.' });
    } finally {
      setBusyOccurrenceId('');
    }
  };

  const handleSkip = async (occurrenceId) => {
    if (busyOccurrenceId) return;
    setBusyOccurrenceId(occurrenceId);
    setFeedback(null);
    try {
      const res = await skipOrder(occurrenceId);
      setFeedback({
        type: 'success',
        text: res?.message || 'Meal skipped. No order placed.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not skip meal.' });
    } finally {
      setBusyOccurrenceId('');
    }
  };

  const handleTogglePush = async () => {
    if (pushLoading) return;
    setPushLoading(true);
    setFeedback(null);
    try {
      if (pushStatus?.enabled) {
        await unsubscribeBrowserPush();
        setFeedback({ type: 'success', text: 'Web Push notifications disabled.' });
      } else {
        await subscribeBrowserPush();
        setFeedback({ type: 'success', text: 'Web Push notifications enabled on this device.' });
      }
      if (typeof Notification !== 'undefined') {
        setPermissionState(Notification.permission);
      }
      const autoData = await fetchAutomationStatus().catch(() => null);
      if (autoData) setPushStatus(autoData.push || null);
    } catch (err) {
      if (typeof Notification !== 'undefined') {
        setPermissionState(Notification.permission);
      }
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setPushLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={
          badgeCount > 0
            ? `Notifications (${badgeCount} pending)`
            : 'Notifications and push settings'
        }
        className="relative grid h-9 w-9 place-items-center rounded-full text-[#6f6f67] transition hover:bg-[#f4f2ed] hover:text-[#262622]"
      >
        <Bell className="h-[18px] w-[18px]" />
        {badgeCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-white bg-[#ee5b35] px-1 text-[10px] font-extrabold leading-none text-white">
            {badgeCount > 9 ? '9+' : badgeCount}
          </span>
        )}
      </button>

      <div
        role="dialog"
        aria-label="Notifications and meal confirmations"
        aria-hidden={!open}
        className={`fixed right-3 top-[62px] z-50 w-[calc(100vw-24px)] max-w-[390px] origin-top-right overflow-hidden rounded-[16px] border border-[#e6e4db] bg-white shadow-xl transition-all duration-200 ease-out min-[761px]:absolute min-[761px]:right-0 min-[761px]:top-[46px] min-[761px]:w-[380px] ${
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-1.5 scale-95 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#eeece6] px-4 py-3">
          <div>
            <div className="text-[13px] font-extrabold text-[#262622]">
              Notifications
            </div>
            <div className="text-[11px] text-[#898982]">
              {pendingItems.length > 0
                ? `${pendingItems.length} meal${pendingItems.length > 1 ? 's' : ''} awaiting confirmation`
                : 'All caught up'}
            </div>
          </div>
          <button
            type="button"
            onClick={loadDropdownData}
            disabled={confirmationsLoading}
            aria-label="Refresh notifications"
            className="grid h-7 w-7 place-items-center rounded-full text-[#898982] transition hover:bg-[#f4f2ed] hover:text-[#262622] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${confirmationsLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="max-h-[70vh] divide-y divide-[#f0eee8] overflow-y-auto">
          {/* Feedback Banner */}
          {feedback && (
            <div
              className={`px-4 py-2.5 text-[11px] font-medium ${
                feedback.type === 'error'
                  ? 'bg-[#fef2f2] text-[#b91c1c]'
                  : 'bg-[#f0fdf4] text-[#166534]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Pending Meal Confirmation Cards */}
          <div className="space-y-2.5 p-3.5">
            <div className="text-[10px] font-extrabold uppercase tracking-[1.1px] text-[#9c9b94]">
              Pending Confirmations
            </div>

            {confirmationsLoading && pendingItems.length === 0 ? (
              <div className="py-4 text-center text-[12px] text-[#898982]">
                Loading pending meals...
              </div>
            ) : confirmationsError ? (
              <div className="rounded-[10px] bg-[#fef2f2] p-2.5 text-[11px] text-[#b91c1c]">
                {confirmationsError}
              </div>
            ) : pendingItems.length === 0 ? (
              <div className="rounded-[11px] border border-dashed border-[#e6e4db] p-3 text-center text-[11px] text-[#898982]">
                No pending meal confirmations right now.
              </div>
            ) : (
              pendingItems.map((occ) => {
                const isBusy = busyOccurrenceId === occ.id;
                const foodName = occ.food_item?.name || occ.cart_snapshot?.food_name || 'Scheduled Meal';
                const restaurantName =
                  occ.food_item?.restaurant_name ||
                  occ.cart_snapshot?.restaurant_name ||
                  'Partner Restaurant';
                const totalPrice = occ.pricing?.total_payable ?? occ.total_amount ?? 0;

                return (
                  <div
                    key={occ.id}
                    className="space-y-2.5 rounded-[12px] border border-[#eceae2] bg-[#faf9f5] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectOccurrence(occ.id)}
                      className="block w-full text-left transition hover:opacity-80"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-bold text-[#262622]">
                            {foodName}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#6f6f67]">
                            <UtensilsCrossed className="h-3 w-3 shrink-0 text-[#ee5b35]" />
                            <span className="truncate">{restaurantName}</span>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full border border-[#e6e4db] bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#262622]">
                          ₹{totalPrice}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#898982]">
                        <Clock className="h-3 w-3 text-[#9c9b94]" />
                        <span>
                          {occ.scheduled_date} at {String(occ.preferred_time || '13:00').slice(0, 5)}
                        </span>
                      </div>
                    </button>

                    {occ.status === 'unavailable' ? (
                      <button
                        type="button"
                        onClick={() => handleSelectOccurrence(occ.id)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-[9px] border border-[#fecaca] bg-[#fef2f2] px-3 py-1.5 text-[11px] font-bold text-[#b91c1c] hover:bg-[#fee2e2]"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Unavailable — Review Alternative
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleConfirm(occ.id)}
                          disabled={Boolean(busyOccurrenceId)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-[9px] bg-[#ee5b35] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#dc4c27] disabled:opacity-60"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {isBusy ? 'Confirming...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSkip(occ.id)}
                          disabled={Boolean(busyOccurrenceId)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-[9px] border border-[#e6e4db] bg-white px-3 py-1.5 text-[11px] font-bold text-[#262622] transition hover:bg-[#f4f2ed] disabled:opacity-60"
                        >
                          <X className="h-3.5 w-3.5" />
                          Skip
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Scheduled Meal Reminders */}
          {upcomingReminders.length > 0 && (
            <div className="space-y-2 p-3.5">
              <div className="text-[10px] font-extrabold uppercase tracking-[1.1px] text-[#9c9b94]">
                Scheduled Meal Reminders
              </div>
              <div className="space-y-1.5">
                {upcomingReminders.map((rem) => (
                  <button
                    key={rem.id}
                    type="button"
                    onClick={() => handleSelectOccurrence(rem.scheduled_order_id)}
                    className="flex w-full items-center justify-between rounded-[9px] bg-[#faf9f5] px-2.5 py-2 text-left text-[11px] transition hover:bg-[#f2efe7]"
                  >
                    <div className="flex min-w-0 items-center gap-1.5 pr-2">
                      <BellRing className="h-3.5 w-3.5 shrink-0 text-[#ee5b35]" />
                      <span className="truncate font-semibold text-[#262622]">
                        Reminder at {formatIstShort(rem.notify_at)}
                      </span>
                    </div>
                    <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-bold capitalize text-[#6f6f67] border border-[#eceae2]">
                      {rem.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Recent Notifications */}
          {recentNotifications.length > 0 && (
            <div className="space-y-2 p-3.5">
              <div className="text-[10px] font-extrabold uppercase tracking-[1.1px] text-[#9c9b94]">
                Recent Activity
              </div>
              <div className="space-y-1.5">
                {recentNotifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectOccurrence(item.id)}
                    className="flex w-full items-center justify-between rounded-[9px] bg-[#faf9f5] px-2.5 py-2 text-left text-[11px] transition hover:bg-[#f2efe7]"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate font-semibold text-[#262622]">
                        {item.food_item?.name || 'Scheduled Meal'}
                      </div>
                      <div className="text-[10px] text-[#898982]">{item.scheduled_date}</div>
                    </div>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold capitalize ${
                        item.status === 'confirmed'
                          ? 'bg-[#eaf7ef] text-[#1c7c44]'
                          : 'bg-[#f0eee8] text-[#6f6f67]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Web Push Settings */}
          <div className="space-y-2 bg-[#faf9f5] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-[#262622]">
                  Browser Push Notifications
                </div>
                <div className="text-[10px] text-[#898982]">
                  {pushStatus?.enabled
                    ? `Enabled (${pushStatus.active_subscriptions || 1} device)`
                    : 'Disabled — using in-app alerts'}
                </div>
              </div>

              <button
                type="button"
                onClick={handleTogglePush}
                disabled={pushLoading}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-[9px] border border-[#e6e4db] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#262622] transition hover:bg-[#f4f2ed] disabled:opacity-60"
              >
                {pushStatus?.enabled ? (
                  <>
                    <BellOff className="h-3.5 w-3.5 text-[#ee5b35]" />
                    {pushLoading ? 'Updating...' : 'Disable'}
                  </>
                ) : (
                  <>
                    <Bell className="h-3.5 w-3.5 text-[#ee5b35]" />
                    {pushLoading ? 'Enabling...' : 'Enable'}
                  </>
                )}
              </button>
            </div>

            {permissionState === 'denied' && (
              <div className="flex items-start gap-1.5 rounded-[9px] border border-[#fed7aa] bg-[#fff7ed] p-2 text-[10px] text-[#9a3412]">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Browser permission is blocked. Open Site Settings from your browser address bar,
                  set Notifications to <strong>Allow</strong>, then click Enable.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#eeece6] bg-white px-4 py-2.5 text-center">
          <Link
            to="/confirmations"
            onClick={() => setOpen(false)}
            className="text-[11px] font-bold text-[#ee5b35] hover:underline"
          >
            Open Full Order Confirmations →
          </Link>
        </div>
      </div>
    </div>
  );
}
