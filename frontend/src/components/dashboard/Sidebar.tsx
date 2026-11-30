import React from 'react';
import {
  LayoutDashboard,
  Zap,
  History,
  Settings,
  LogOut,
  Unlink,
  CheckCircle2,
} from 'lucide-react';
import { InstagramIcon } from '../ui/InstagramIcon';
import type { InstagramAccount } from '../../types';

export type TabType = 'dashboard' | 'automations' | 'logs' | 'account' | 'settings';

interface SidebarProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  account: InstagramAccount | null;
  onDisconnectInstagram: () => void;
  onSignOut?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  account,
  onDisconnectInstagram,
  onSignOut,
  isMobileOpen,
  onCloseMobile,
}) => {
  const navItems: { id: TabType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'automations', label: 'Automations', icon: Zap },
    { id: 'logs', label: 'Activity Logs', icon: History },
    { id: 'account', label: 'Instagram Account', icon: InstagramIcon },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r-2 border-black flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand / Logo Header */}
        <div>
          <div className="p-5 border-b-2 border-black bg-[#F6C8B5]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-black text-white flex items-center justify-center font-editorial text-xl border-2 border-black shadow-[2px_2px_0px_0px_#D0181E]">
                CY
              </div>
              <div>
                <h1 className="font-editorial text-2xl leading-none tracking-tight text-black uppercase">
                  CHATTY
                </h1>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#D0181E]">
                  Comment to DM Engine
                </span>
              </div>
            </div>
          </div>

          {/* Connected Instagram Profile Capsule */}
          {account && (
            <div className="p-3.5 mx-3 mt-4 border-2 border-black bg-neutral-50 shadow-[3px_3px_0px_0px_#000]">
              <div className="flex items-center gap-2.5">
                {account.profile_picture_url || account.avatarUrl ? (
                  <img
                    src={account.profile_picture_url || account.avatarUrl || ''}
                    alt={account.username}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border border-black shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs border border-black uppercase shrink-0">
                    {account.username.slice(0, 2)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-black uppercase tracking-wider text-black truncate">
                      @{account.username}
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D0181E] shrink-0 fill-current" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block truncate">
                    {account.displayName ? account.displayName : (account.tokenStatus ? account.tokenStatus.toUpperCase() : 'ACTIVE')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="p-3 space-y-1.5 mt-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    onCloseMobile?.();
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-black uppercase tracking-wider border-2 transition-all ${
                    isActive
                      ? 'bg-black text-white border-black shadow-[3px_3px_0px_0px_#D0181E] translate-x-1'
                      : 'border-transparent text-neutral-800 hover:border-black hover:bg-neutral-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#D0181E]' : 'text-neutral-600'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t-2 border-black bg-neutral-50 space-y-2">
          {/* Disconnect Instagram Button */}
          <button
            onClick={onDisconnectInstagram}
            title="Disconnect to re-test onboarding flow"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[11px] font-bold uppercase tracking-wider border-2 border-black bg-white text-neutral-800 hover:bg-[#D0181E] hover:text-white transition-colors"
          >
            <Unlink className="w-3.5 h-3.5" />
            <span>Disconnect IG</span>
          </button>

          {/* Supabase User Sign Out */}
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-[11px] font-bold uppercase tracking-wider border-2 border-neutral-300 text-neutral-600 hover:border-black hover:text-black transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}

          <div className="text-center pt-1">
            <span className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">
              v2.4.0 • Meta Graph API
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
