import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarPlus,
  UtensilsCrossed,
  Sparkles,
  BellRing,
  History,
  CalendarClock,
} from 'lucide-react';
import { useMealPlanner } from '../context/MealPlannerContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { to: '/create-schedule', label: 'Create Schedule', shortLabel: 'Schedule', icon: CalendarPlus },
  { to: '/fixed-food', label: 'Fixed Food', shortLabel: 'Menu', icon: UtensilsCrossed },
  { to: '/ai-config', label: 'AI Config', shortLabel: 'AI', icon: Sparkles },
  { to: '/confirmations', label: 'Confirmations', shortLabel: 'Confirm', icon: BellRing },
  { to: '/history', label: 'Order History', shortLabel: 'History', icon: History },
];

export default function Navbar() {
  const { confirmations } = useMealPlanner();
  const pendingCount = confirmations.filter(
    (c) => c.status === 'pending_confirmation' || c.status === 'unavailable_needs_action'
  ).length;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FC8019] text-white shadow-sm">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-extrabold tracking-tight text-[#1C1C1C] sm:text-base">
                Swiggy Scheduled Meals
              </span>
              <span className="hidden text-[11px] font-medium text-[#686B78] sm:block">
                Plan once • Confirm daily
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-[#FFF3E8] text-[#FC8019]'
                        : 'text-[#686B78] hover:bg-gray-100 hover:text-[#1C1C1C]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.to === '/confirmations' && pendingCount > 0 && (
                    <span className="ml-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FC8019] px-1 text-[10px] font-bold text-white">
                      {pendingCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              UI Preview • Mock Data
            </span>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white lg:hidden"
      >
        <div className="grid grid-cols-6">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
                    isActive ? 'text-[#FC8019]' : 'text-[#686B78]'
                  }`
                }
              >
                <div className="relative">
                  <Icon className="h-4 w-4" />
                  {item.to === '/confirmations' && pendingCount > 0 && (
                    <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#FC8019] px-0.5 text-[9px] font-bold text-white">
                      {pendingCount}
                    </span>
                  )}
                </div>
                <span className="truncate">{item.shortLabel}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}
