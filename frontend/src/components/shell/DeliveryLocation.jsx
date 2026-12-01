import React from 'react';
import { ChevronDown, MapPin } from 'lucide-react';

export default function DeliveryLocation({
  label = 'DELIVERY ADDRESS (DEMO)',
  address = 'Hostel Block B, Campus Gate',
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 text-left transition hover:opacity-85"
      aria-label="Delivery address"
    >
      <MapPin className="h-4 w-4 shrink-0 text-[#ee5b35]" />
      <span className="grid gap-0.5 leading-none">
        <small className="text-[8px] font-extrabold uppercase tracking-[0.9px] text-[#9c9b93]">
          {label}
        </small>
        <strong className="flex items-center gap-1 text-[11px] font-bold text-[#3c3c36]">
          <span className="max-w-[160px] truncate sm:max-w-[220px]">{address}</span>
          <ChevronDown className="h-3 w-3 text-[#898982]" />
        </strong>
      </span>
    </button>
  );
}
