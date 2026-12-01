import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';

export default function ToastBanner() {
  const { toast, dismissToast } = useMealPlanner();
  if (!toast) return null;

  const isInfo = toast.type === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 right-4 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border border-gray-200 bg-[#1C1C1C] px-4 py-3 text-xs font-medium text-white shadow-lg lg:bottom-6"
    >
      {isInfo ? (
        <Info className="h-4 w-4 shrink-0 text-amber-400" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-gray-400 hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
