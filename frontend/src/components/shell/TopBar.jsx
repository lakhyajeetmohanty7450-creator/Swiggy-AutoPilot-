import React from 'react';
import { Link } from 'react-router-dom';
import { Utensils } from 'lucide-react';
import DeliveryLocation from './DeliveryLocation.jsx';
import NotificationButton from './NotificationButton.jsx';

export default function TopBar({
  pendingConfirmationsCount = 0,
  onLocationClick,
}) {
  return (
    <header className="sticky top-0 z-30 flex h-[58px] items-center justify-between border-b border-[#eeece6] bg-white/80 px-[18px] backdrop-blur min-[761px]:h-[76px] min-[761px]:justify-end min-[761px]:gap-[21px] min-[761px]:px-[42px]">
      {/* Mobile Brand */}
      <Link
        to="/"
        className="flex items-center gap-2 text-[16px] font-extrabold tracking-[-0.5px] text-[#292923] min-[761px]:hidden"
      >
        <span className="grid h-[27px] w-[27px] place-items-center rounded-[9px] bg-[#ee5b35] text-white">
          <Utensils className="h-4 w-4" />
        </span>
        <span>
          swiggy<span className="text-[11px] font-medium text-[#9c9b94]"> schedule</span>
        </span>
      </Link>

      <div className="flex items-center gap-3">
        <DeliveryLocation onClick={onLocationClick} />
        <div className="hidden min-[761px]:block">
          <NotificationButton unreadCount={pendingConfirmationsCount} />
        </div>
      </div>
    </header>
  );
}
