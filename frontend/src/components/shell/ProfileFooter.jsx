import React from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

function getInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ProfileFooter() {
  const { user, logout } = useAuth();
  const displayName = user?.name || 'Guest';
  const displaySub = user?.email || 'Not signed in';
  const initials = getInitials(user?.name, user?.email);

  return (
    <div className="flex w-full items-center gap-2.5 border-t border-[#efede8] pt-4">
      <div className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-[#efd9c9] text-xs font-bold text-[#905631]">
        {initials}
      </div>
      <div className="grid min-w-0 flex-1 gap-0.5 leading-tight">
        <strong className="truncate text-[12px] font-bold text-[#262622]">
          {displayName}
        </strong>
        <small className="truncate text-[10px] text-[#99988f]">{displaySub}</small>
      </div>
      <button
        type="button"
        onClick={logout}
        title="Sign out"
        aria-label="Sign out"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] text-[#9b9a92] transition hover:bg-[#fff1ed] hover:text-[#e65330]"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}
