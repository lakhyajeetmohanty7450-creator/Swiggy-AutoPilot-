import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BellRing,
  CalendarPlus,
  History,
  Home,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { useMealPlanner } from '../../context/MealPlannerContext.jsx';
import Sidebar from './Sidebar.jsx';
import TopBar from './TopBar.jsx';
import DashboardRightRail from '../DashboardRightRail.jsx';

const MOBILE_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/create-schedule', label: 'Schedule', icon: CalendarPlus },
  { to: '/fixed-food', label: 'Menu', icon: UtensilsCrossed },
  { to: '/ai-config', label: 'Prefs', icon: Sparkles },
  { to: '/confirmations', label: 'Confirm', icon: BellRing },
  { to: '/history', label: 'History', icon: History },
];

export default function AppShell({ children, rightRail = null }) {
  const navigate = useNavigate();
  const { schedules, confirmations, showToast } = useMealPlanner();

  const activeSchedulesCount = schedules.filter((s) => s.active).length;
  const pendingConfirmationsCount = confirmations.filter(
    (c) => c.status === 'pending_confirmation' || c.status === 'unavailable'
  ).length;

  function handleLocationClick() {
    if (showToast) {
      showToast('Demo delivery location: Hostel Block B, Campus Gate', 'info');
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fbfaf7] text-[#262622]">
      <div className="mx-auto min-h-screen max-w-[1680px] min-[761px]:grid min-[761px]:grid-cols-[215px_1fr] min-[1191px]:grid-cols-[240px_minmax(560px,1fr)_300px]">
        <Sidebar
          activeSchedulesCount={activeSchedulesCount}
          pendingConfirmationsCount={pendingConfirmationsCount}
          onHelpClick={() => navigate('/confirmations')}
        />

        <div className="min-w-0">
          <TopBar
            pendingConfirmationsCount={pendingConfirmationsCount}
            onLocationClick={handleLocationClick}
          />
          <div className="pb-20 min-[761px]:pb-8">{children}</div>
        </div>

        {/* 300px Right Rail (Desktop >1190px) */}
        <aside
          aria-label="Weekly overview rail"
          className="hidden border-l border-[#eceae3] bg-white px-5 py-7 min-[1191px]:block"
        >
          {rightRail || <DashboardRightRail />}
        </aside>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#eceae3] bg-white min-[761px]:hidden"
      >
        <div className="grid grid-cols-6">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
                    isActive ? 'text-[#ee5b35]' : 'text-[#898982]'
                  }`
                }
              >
                <div className="relative">
                  <Icon className="h-4 w-4" />
                  {item.to === '/confirmations' && pendingConfirmationsCount > 0 && (
                    <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#ee5b35] px-0.5 text-[9px] font-bold text-white">
                      {pendingConfirmationsCount}
                    </span>
                  )}
                </div>
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
