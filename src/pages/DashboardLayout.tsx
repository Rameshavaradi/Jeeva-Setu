import {
  Activity,
  Camera,
  Database,
  Hospital,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { AppView, UserProfile } from '../types';

interface DashboardLayoutProps {
  activeView: AppView;
  pageTitle: string;
  pageSubtitle?: string;
  currentUser: UserProfile | null;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  onOpenEmergency: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  view: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { view: 'user-dashboard', label: 'Citizen Portal', icon: User },
  { view: 'emergency-map', label: 'Emergency Map', icon: MapPin },
  { view: 'hospital-dashboard', label: 'Hospital Desk', icon: Hospital },
  { view: 'police-dashboard', label: 'Police Desk', icon: ShieldCheck },
  { view: 'camera-monitoring', label: 'AI Camera Monitor', icon: Camera },
  { view: 'model-studio', label: 'AI Model Studio', icon: Database },
  { view: 'admin-dashboard', label: 'Super Admin', icon: Activity },
];

export function DashboardLayout({
  activeView,
  pageTitle,
  pageSubtitle,
  currentUser,
  onNavigate,
  onLogout,
  onOpenEmergency,
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-950 text-slate-200 w-64 shrink-0">
      <div className="h-16 px-6 flex items-center justify-between border-b border-navy-800">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="font-display text-lg font-bold text-white tracking-tight whitespace-nowrap cursor-pointer"
        >
          RakshaGrid AI
        </button>
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav
        aria-label="Workspace navigation"
        className="flex-1 px-3 py-5 space-y-1 overflow-y-auto custom-scrollbar"
      >
        <div className="px-3 pb-2 text-xs font-medium text-slate-400">
          Workspaces
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => {
                onNavigate(item.view);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                active
                  ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                  : 'text-slate-300 hover:bg-navy-800 hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-navy-800 space-y-3">
        <div className="px-2 space-y-0.5">
          <div className="text-sm font-semibold text-white truncate">
            {currentUser?.fullName || 'Guest Explorer'}
          </div>
          <div className="text-xs text-slate-400 truncate">
            {currentUser ? `${currentUser.role} · demo session` : 'No active login'}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex-1 px-3 py-2 text-xs font-medium text-slate-200 bg-navy-900 hover:bg-navy-800 rounded-lg border border-navy-700 cursor-pointer"
          >
            Public Site
          </button>
          {currentUser && (
            <button
              type="button"
              onClick={() => {
                onLogout();
                onNavigate('landing');
              }}
              aria-label="Log out"
              className="p-2 text-slate-300 hover:text-white bg-navy-900 hover:bg-navy-800 rounded-lg border border-navy-700 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-navy-900 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-bold text-navy-900 truncate">
                {pageTitle}
              </div>
              {pageSubtitle && (
                <div className="text-xs text-slate-500 truncate hidden sm:block">
                  {pageSubtitle}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="tel:112"
              className="hidden sm:inline-flex items-center text-xs font-mono font-semibold text-emergency-700 hover:text-emergency-600 whitespace-nowrap"
            >
              112 Helpline
            </a>
            <button
              type="button"
              onClick={onOpenEmergency}
              className="px-4 py-2 text-xs font-semibold text-white bg-emergency-600 hover:bg-emergency-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Report Emergency
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
