import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import {
  fetchAutomationStatus,
  runAutomationCycleNow,
  subscribeBrowserPush,
  unsubscribeBrowserPush,
} from '../services/automationService.js';

function formatIst(iso) {
  if (!iso) return 'Not scheduled';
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

const STAGE_STYLES = {
  SIMULATED_COMPLETED: 'bg-[#eaf7ef] text-[#1c7c44]',
  CONFIRMED: 'bg-[#eaf7ef] text-[#1c7c44]',
  SIMULATED_PROCESSING: 'bg-[#fff3ec] text-[#ee5b35]',
  PENDING_CONFIRMATION: 'bg-[#fff3ec] text-[#ee5b35]',
  CART_PREPARED: 'bg-[#eef4ff] text-[#2563eb]',
  RECOMMENDATION_READY: 'bg-[#eef4ff] text-[#2563eb]',
  OCCURRENCE_GENERATED: 'bg-[#f4f3ee] text-[#6d6d66]',
  UNAVAILABLE: 'bg-[#fef2f2] text-[#b91c1c]',
  EXECUTION_FAILED: 'bg-[#fef2f2] text-[#b91c1c]',
  EXPIRED: 'bg-[#f4f3ee] text-[#898982]',
  SKIPPED: 'bg-[#f4f3ee] text-[#898982]',
};

export default function AutomationStatusSection({ onRefreshAll }) {
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState('');
  const [feedback, setFeedback] = useState(null);

  const loadStatus = useCallback(async () => {
    try {
      const data = await fetchAutomationStatus();
      setStatusData(data);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleRunCycle = async () => {
    setBusyAction('run');
    setFeedback(null);
    try {
      const res = await runAutomationCycleNow();
      await loadStatus();
      if (onRefreshAll) await onRefreshAll();
      setFeedback({
        type: 'success',
        text: `Automation cycle complete: ${res.result?.generated || 0} generated, ${res.result?.prepared || 0} prepared, ${res.result?.executed || 0} simulated orders executed.`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusyAction('');
    }
  };

  const handleTogglePush = async () => {
    setBusyAction('push');
    setFeedback(null);
    try {
      if (statusData?.push?.enabled) {
        await unsubscribeBrowserPush();
        setFeedback({ type: 'success', text: 'Web Push notifications disabled.' });
      } else {
        await subscribeBrowserPush();
        setFeedback({ type: 'success', text: 'Web Push notifications enabled for this device.' });
      }
      await loadStatus();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusyAction('');
    }
  };

  const nextOcc = statusData?.next_occurrence;
  const stage = nextOcc?.lifecycle_stage || 'OCCURRENCE_GENERATED';
  const stageStyle = STAGE_STYLES[stage] || STAGE_STYLES.OCCURRENCE_GENERATED;

  return (
    <section className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
            Background Automation Engine
          </div>
          <h2 className="mt-0.5 text-[15px] font-extrabold text-[#262622] min-[761px]:text-[17px]">
            Autopilot Lifecycle & Web Push
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePush}
            disabled={busyAction === 'push' || loading}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#e6e4db] bg-white px-3 py-1.5 text-[11px] font-bold text-[#262622] transition hover:bg-[#f8f7f3] disabled:opacity-60"
          >
            {statusData?.push?.enabled ? (
              <>
                <BellOff className="h-3.5 w-3.5 text-[#ee5b35]" />
                Disable Push
              </>
            ) : (
              <>
                <Bell className="h-3.5 w-3.5 text-[#ee5b35]" />
                Enable Push
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRunCycle}
            disabled={busyAction === 'run' || loading}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#262622] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#3a3a35] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busyAction === 'run' ? 'animate-spin' : ''}`} />
            {busyAction === 'run' ? 'Running...' : 'Run Cycle'}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-[11px] border px-3.5 py-2.5 text-[12px] font-medium ${
            feedback.type === 'error'
              ? 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]'
              : 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="rounded-[15px] border border-[#e6e4db] bg-white p-4 shadow-sm space-y-4">
        {loading ? (
          <div className="text-[12px] text-[#898982]">Loading automation engine status...</div>
        ) : (
          <>
            {/* Top summary row */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-[11px] bg-[#faf9f5] p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#9c9b94]">
                  <Cpu className="h-3.5 w-3.5 text-[#ee5b35]" />
                  Worker Engine
                </div>
                <div className="mt-1 text-[13px] font-bold text-[#262622]">
                  {statusData?.worker?.running ? 'Running (30s poll)' : 'On-Demand Ready'}
                </div>
                <div className="mt-0.5 text-[11px] text-[#898982]">
                  {statusData?.active_schedules_count || 0} active plans monitored
                </div>
              </div>

              <div className="rounded-[11px] bg-[#faf9f5] p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#9c9b94]">
                  <Clock className="h-3.5 w-3.5 text-[#ee5b35]" />
                  Next Processing
                </div>
                <div className="mt-1 text-[13px] font-bold text-[#262622]">
                  {formatIst(statusData?.next_processing_at)}
                </div>
                <div className="mt-0.5 text-[11px] text-[#898982]">
                  Asia/Kolkata cutoff rules
                </div>
              </div>

              <div className="rounded-[11px] bg-[#faf9f5] p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#9c9b94]">
                  {statusData?.failed_jobs_count > 0 ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-[#b91c1c]" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#1c7c44]" />
                  )}
                  Jobs & Push
                </div>
                <div className="mt-1 text-[13px] font-bold text-[#262622]">
                  {statusData?.failed_jobs_count || 0} failed / retrying
                </div>
                <div className="mt-0.5 text-[11px] text-[#898982]">
                  Web Push: {statusData?.push?.enabled ? `${statusData.push.active_subscriptions} device` : 'In-app fallback'}
                </div>
              </div>
            </div>

            {/* Next meal lifecycle status */}
            {nextOcc ? (
              <div className="rounded-[12px] border border-[#eceae2] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bot className="h-4 w-4 text-[#ee5b35]" />
                    <span className="text-[13px] font-bold text-[#262622]">
                      {nextOcc.schedule_title} — {nextOcc.food_name || 'Pending AI Selection'}
                    </span>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${stageStyle}`}>
                    {stage}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-[#6d6d66] sm:grid-cols-4">
                  <div>
                    <span className="font-semibold text-[#262622]">Date:</span> {nextOcc.scheduled_date}
                  </div>
                  <div>
                    <span className="font-semibold text-[#262622]">Mode:</span>{' '}
                    {nextOcc.selection_mode === 'ai' ? 'AI Pick' : 'Fixed'}
                  </div>
                  <div>
                    <span className="font-semibold text-[#262622]">Cart:</span>{' '}
                    {nextOcc.cart_snapshot ? `Prepared (₹${nextOcc.cart_snapshot.total_payable})` : 'Queued'}
                  </div>
                  <div>
                    <span className="font-semibold text-[#262622]">Execution:</span>{' '}
                    {nextOcc.status === 'confirmed' ? 'Confirmed (Simulated)' : 'Awaiting Confirmation'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-[12px] border border-dashed border-[#e6e4db] p-3 text-[12px] text-[#898982]">
                <ShoppingBag className="h-4 w-4 text-[#9c9b94]" />
                No upcoming occurrences in queue. Create or activate a schedule to start automation.
              </div>
            )}

            {/* Recent Automation Job History */}
            {Array.isArray(statusData?.recent_jobs) && statusData.recent_jobs.length > 0 && (
              <div>
                <div className="mb-2 text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
                  Recent Automation History
                </div>
                <div className="space-y-1.5">
                  {statusData.recent_jobs.slice(0, 5).map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between rounded-[9px] bg-[#faf9f5] px-3 py-2 text-[11px]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#262622]">{job.job_type}</span>
                        <span className="text-[#898982]">({job.attempts}x)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            job.status === 'completed'
                              ? 'bg-[#eaf7ef] text-[#1c7c44]'
                              : job.status === 'failed'
                                ? 'bg-[#fef2f2] text-[#b91c1c]'
                                : 'bg-[#fff3ec] text-[#ee5b35]'
                          }`}
                        >
                          {job.status}
                        </span>
                        <span className="text-[#9c9b94]">{formatIst(job.updated_at)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
