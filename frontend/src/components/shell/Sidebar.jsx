import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  BellRing,
  CalendarDays,
  ChevronRight,
  Heart,
  History,
  Home,
  Sparkles,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import ProfileFooter from './ProfileFooter.jsx';

export default function Sidebar({
  activeSchedulesCount = 0,
  pendingConfirmationsCount = 0,
  onHelpClick,
}) {
  const primaryLinks = [
    { to: '/', label: 'Overview', icon: Home, end: true },
    {
      to: '/create-schedule',
      label: 'My schedule',
      icon: CalendarDays,
      badge: activeSchedulesCount > 0 ? activeSchedulesCount : null,
    },
    { to: '/ai-config', label: 'Food preferences', icon: Heart },
  ];

  const secondaryLinks = [
    { to: '/fixed-food', label: 'Fixed menu', icon: UtensilsCrossed },
    {
      to: '/confirmations',
      label: 'Confirmations',
      icon: BellRing,
      badge: pendingConfirmationsCount > 0 ? pendingConfirmationsCount : null,
    },
    { to: '/history', label: 'Order history', icon: History },
  ];

  function renderLink(item) {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-[9px] px-3 py-2.5 text-[13px] font-semibold transition ${
            isActive
              ? 'bg-[#fff1ed] text-[#e65330]'
              : 'text-[#77776f] hover:bg-[#f7f5f1] hover:text-[#262622]'
          }`
        }
      >
        <Icon className="h-[18px] w-[18px] shrink-0" />
        <span className="truncate">{item.label}</span>
        {item.badge !== null && item.badge !== undefined && (
          <span className="ml-auto rounded-full bg-[#fce2d9] px-2 py-0.5 text-[10px] font-bold text-[#dd5837]">
            {item.badge}
          </span>
        )}
      </NavLink>
    );
  }

  return (
    <aside className="sticky top-0 hidden h-screen min-h-screen flex-col border-r border-[#eceae3] bg-white px-[19px] pb-[18px] pt-[29px] min-[761px]:flex">
      {/* Brand */}
      <Link
        to="/"
        aria-label="Swiggy Schedule home"
        className="flex items-center gap-2.5 px-1.5 pb-8 text-[20px] font-extrabold tracking-[-0.8px] text-[#292923]"
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[11px] bg-[#ee5b35] text-white">
          <Utensils className="h-[18px] w-[18px]" />
        </span>
        <span>
          swiggy<span className="text-[14px] font-medium tracking-[-0.2px] text-[#9c9b94]"> schedule</span>
        </span>
      </Link>

      {/* Workspace Navigation */}
      <div className="px-[11px] pb-3 text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
        Workspace
      </div>
      <nav aria-label="Main navigation" className="grid gap-1">
        {primaryLinks.map(renderLink)}
      </nav>

      <div className="mt-5 px-[11px] pb-2 text-[10px] font-extrabold uppercase tracking-[1.15px] text-[#9c9b94]">
        Meal Controls
      </div>
      <nav aria-label="Meal controls navigation" className="grid gap-1">
        {secondaryLinks.map(renderLink)}
      </nav>

      {/* Bottom Help Card & Profile */}
      <div className="mt-auto pt-4">
        <div className="mb-4 rounded-[12px] border border-[#f0eee8] bg-[#faf8f4] px-3.5 py-3.5">
          <div className="mb-2.5 grid h-[31px] w-[31px] place-items-center rounded-[9px] bg-[#fff0e9] text-[#e9603c]">
            <Sparkles className="h-4 w-4" />
          </div>
          <strong className="block text-[12px] font-bold text-[#262622]">
            Meals, on your terms.
          </strong>
          <p className="mb-2.5 mt-1.5 text-[11px] leading-[1.55] text-[#85857d]">
            Set it up once. Stay in control every day.
          </p>
          <button
            type="button"
            onClick={onHelpClick}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#e65d39] hover:underline"
          >
            How it works
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <ProfileFooter />
      </div>
    </aside>
  );
}
