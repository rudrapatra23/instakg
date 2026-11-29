import React, { useState } from 'react';
import { Sidebar, TabType } from './Sidebar';
import { DashboardOverview } from './DashboardOverview';
import { AutomationsManager } from './AutomationsManager';
import { ActivityLogsView } from './ActivityLogsView';
import { InstagramAccountView } from './InstagramAccountView';
import { SettingsView } from './SettingsView';
import {
  InstagramAccount,
  AutomationRule,
  ActivityLog,
  DashboardStats,
} from '../../types';
import { Menu, CheckCircle2 } from 'lucide-react';
import { InstagramIcon } from '../ui/InstagramIcon';

interface DashboardLayoutProps {
  account: InstagramAccount;
  onDisconnectInstagram: () => void;
  onRefreshAccounts?: () => void;
  onSignOut?: () => void;
  userEmail?: string;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  account,
  onDisconnectInstagram,
  onRefreshAccounts,
  onSignOut,
  userEmail,
}) => {
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Real state for rules - start empty (no fake hardcoded mock rules)
  const [rules, setRules] = useState<AutomationRule[]>([]);

  // Real state for logs - start empty (no fake hardcoded users/comments)
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  // Real stats starting at 0
  const [stats, setStats] = useState<DashboardStats>({
    totalComments: 0,
    totalCommentsDelta: 'Listening live',
    dmsSent: 0,
    dmsDeliveryRate: '100% active',
    clicksConverted: 0,
    conversionRate: '0%',
    activeRulesCount: 0,
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleToggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
    showToast('Rule status updated.');
  };

  const handleAddRule = (newRuleData: Omit<AutomationRule, 'id' | 'createdAt' | 'stats'>) => {
    const newRule: AutomationRule = {
      ...newRuleData,
      id: `rule-${Date.now()}`,
      createdAt: new Date().toISOString(),
      stats: {
        triggersCount: 0,
        dmsSent: 0,
        clickedCount: 0,
      },
    };
    setRules((prev) => [newRule, ...prev]);
    showToast(`Created automation rule "${newRule.name}"!`);
  };

  const handleDeleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    showToast('Automation rule removed.');
  };

  const handleSimulateComment = (userComment: string, postTitle: string) => {
    let matchedKw = 'GENERAL';
    let replyMsg = `Hey! Thanks for commenting on ${account.username}'s post!`;

    for (const rule of rules) {
      if (!rule.active) continue;
      const found = rule.triggerKeywords.find((kw) =>
        userComment.toUpperCase().includes(kw)
      );
      if (found) {
        matchedKw = found;
        replyMsg = rule.replyDmMessage;
        rule.stats.triggersCount += 1;
        rule.stats.dmsSent += 1;
        break;
      }
    }

    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: 'Just now',
      igUsername: 'follower_user',
      igAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      postTitle,
      userComment,
      matchedKeyword: matchedKw,
      replyDmSent: replyMsg,
      status: 'delivered',
    };

    setLogs((prev) => [newLog, ...prev]);
    setStats((prev) => ({
      ...prev,
      totalComments: prev.totalComments + 1,
      dmsSent: prev.dmsSent + 1,
    }));

    showToast(`Simulated DM sent to @follower_user! (Keyword: "${matchedKw}")`);
  };

  return (
    <div className="min-h-screen bg-[#F6C8B5] flex flex-col lg:flex-row font-body selection:bg-[#D0181E] selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        account={account}
        onDisconnectInstagram={onDisconnectInstagram}
        onSignOut={onSignOut}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white border-b-2 border-black px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden p-1.5 border-2 border-black hover:bg-neutral-100"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <span className="font-editorial text-xl sm:text-2xl uppercase tracking-tight text-black">
                {currentTab.toUpperCase()}
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[9px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-black">
                ● {account.tokenStatus ? account.tokenStatus.toUpperCase() : 'ACTIVE'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Account pill */}
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-neutral-100 border-2 border-black">
              {account.profile_picture_url || account.avatarUrl ? (
                <img
                  src={account.profile_picture_url || account.avatarUrl || ''}
                  alt={account.username}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover border border-black shrink-0"
                />
              ) : (
                <InstagramIcon className="w-3.5 h-3.5 text-[#D0181E]" />
              )}
              <span className="text-xs font-black uppercase tracking-wider text-black">
                @{account.username}
              </span>
            </div>

            {/* Quick Disconnect */}
            <button
              onClick={onDisconnectInstagram}
              className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider border-2 border-black bg-white hover:bg-[#D0181E] hover:text-white transition-colors"
              title="Disconnect to reconnect or change accounts"
            >
              Disconnect
            </button>
          </div>
        </header>

        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-black text-white border-2 border-white px-4 py-3 shadow-[4px_4px_0px_0px_#D0181E] flex items-center gap-2.5 text-xs font-black uppercase tracking-wider animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="w-4 h-4 text-[#D0181E] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Tab View Container */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {currentTab === 'dashboard' && (
            <DashboardOverview
              stats={stats}
              rules={rules}
              logs={logs}
              account={account}
              onNavigateToAutomations={() => setCurrentTab('automations')}
              onNavigateToLogs={() => setCurrentTab('logs')}
              onSimulateComment={handleSimulateComment}
            />
          )}

          {currentTab === 'automations' && (
            <AutomationsManager
              rules={rules}
              onToggleRule={handleToggleRule}
              onAddRule={handleAddRule}
              onDeleteRule={handleDeleteRule}
            />
          )}

          {currentTab === 'logs' && (
            <ActivityLogsView
              logs={logs}
              onRefreshLogs={() => showToast('Logs refreshed.')}
            />
          )}

          {currentTab === 'account' && (
            <InstagramAccountView
              account={account}
              onDisconnect={onDisconnectInstagram}
              onRefreshAccount={() => {
                onRefreshAccounts?.();
                showToast('Refreshed Instagram account data from API.');
              }}
            />
          )}

          {currentTab === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  );
};
