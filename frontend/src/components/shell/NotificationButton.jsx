import React from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';

export default function NotificationButton({ unreadCount = 0 }) {
  return (
    <Link
      to="/confirmations"
      aria-label={
        unreadCount > 0
          ? `Order confirmations (${unreadCount} pending)`
          : 'Order confirmations'
      }
      className="relative grid h-9 w-9 place-items-center rounded-full text-[#6f6f67] transition hover:bg-[#f4f2ed] hover:text-[#262622]"
    >
      <Bell className="h-[18px] w-[18px]" />
      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-white bg-[#ee5b35]"
        />
      )}
    </Link>
  );
}
