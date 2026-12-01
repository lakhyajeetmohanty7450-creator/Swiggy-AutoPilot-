import React from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export function LoadingState({ message = 'Loading meal plans...' }) {
  return (
    <div
      role="status"
      aria-label={message}
      className="space-y-3 rounded-2xl border border-gray-200 bg-white p-6"
    >
      <div className="h-4 w-40 animate-pulse rounded bg-gray-200" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
        <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
      </div>
      <p className="text-xs font-medium text-[#686B78]">{message}</p>
    </div>
  );
}

export function EmptyState({
  title = 'Nothing here yet',
  description = 'Get started by creating your first meal schedule.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF3E8] text-[#FC8019]">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-sm font-bold text-[#1C1C1C]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[#686B78]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-xl bg-[#FC8019] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#E36D0D]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Could not load data',
  description = 'Something went wrong while loading this section.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
    >
      <AlertTriangle className="h-7 w-7 text-red-600" />
      <h3 className="mt-2 text-sm font-bold text-red-900">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-red-700">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try Again
        </button>
      )}
    </div>
  );
}
