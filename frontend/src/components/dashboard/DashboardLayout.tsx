import React, { useState, useEffect } from "react";
import { Sidebar, type TabType } from "./Sidebar";
import { DashboardOverview } from "./DashboardOverview";
import { AutomationsManager } from "./AutomationsManager";
import { ActivityLogsView } from "./ActivityLogsView";
import { InstagramAccountView } from "./InstagramAccountView";
import { SettingsView } from "./SettingsView";
import type { InstagramAccount, AutomationRule, DashboardStats } from "../../types";
import { api } from "../../lib/api";
import { Menu, CheckCircle2 } from "lucide-react";
import { InstagramIcon } from "../ui/InstagramIcon";
import { useAutomationStore } from "../../stores/automationStore";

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
}) => {
  const [currentTab, setCurrentTab] = useState<TabType>("dashboard");
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Zustand automation state
  const rules = useAutomationStore((state) => state.rules);
  const logs = useAutomationStore((state) => state.logs);
  const isLoading = useAutomationStore((state) => state.loading);

  const fetchAutomations = useAutomationStore(
    (state) => state.fetchAutomations,
  );
  const addRule = useAutomationStore((state) => state.addRule);
  const toggleRule = useAutomationStore((state) => state.toggleRule);
  const deleteRule = useAutomationStore((state) => state.deleteRule);

  const [stats, setStats] = useState<DashboardStats>({
    totalComments: 0,
    totalCommentsDelta: "Recorded triggers",
    dmsSent: 0,
    dmsDeliveryRate: "0%",
    clicksConverted: 0,
    conversionRate: "0%",
    activeRulesCount: 0,
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Load automation rules and logs through Zustand.
  useEffect(() => {
    void fetchAutomations(account.id).catch((error) => {
      console.error("Failed to load automation dashboard:", error);
      showToast(
        error instanceof Error
          ? error.message
          : "Failed to load automation data.",
      );
    });
  }, [account.id, fetchAutomations]);

  // Calculate dashboard stats from persisted database records.
  useEffect(() => {
    const totalTriggers = rules.reduce(
      (total, rule) => total + (rule.stats?.triggersCount ?? 0),
      0,
    );

    const totalDms = rules.reduce(
      (total, rule) => total + (rule.stats?.dmsSent ?? 0),
      0,
    );

    const totalClicks = rules.reduce(
      (total, rule) => total + (rule.stats?.clickedCount ?? 0),
      0,
    );

    const deliveredLogs = logs.filter(
      (log) => log.status === "delivered" || log.status === "clicked",
    ).length;

    const deliveryRate =
      logs.length > 0 ? Math.round((deliveredLogs / logs.length) * 100) : 0;

    const conversionRate =
      totalDms > 0 ? Math.round((totalClicks / totalDms) * 100) : 0;

    setStats({
      totalComments: totalTriggers,
      totalCommentsDelta: "Recorded triggers",
      dmsSent: totalDms,
      dmsDeliveryRate: `${deliveryRate}%`,
      clicksConverted: totalClicks,
      conversionRate: `${conversionRate}%`,
      activeRulesCount: rules.filter((rule) => rule.active).length,
    });
  }, [rules, logs]);

  // Toggle an automation rule through Zustand.
  const handleToggleRule = async (id: string) => {
    const rule = rules.find((item) => item.id === id);

    if (!rule) return;

    try {
      await toggleRule(id, !rule.active);

      showToast(
        rule.active ? "Automation rule paused." : "Automation rule activated.",
      );
    } catch (error) {
      console.error("Failed to update automation rule:", error);
      showToast(
        error instanceof Error
          ? error.message
          : "Could not update automation rule.",
      );
    }
  };

  // Create a new automation rule through Zustand.
  const handleAddRule = async (
    newRuleData: Omit<AutomationRule, "id" | "createdAt" | "stats">,
  ): Promise<void> => {
    try {
      await addRule(account.id, newRuleData);
      showToast(`Created automation rule "${newRuleData.name}"!`);
    } catch (error) {
      console.error("Failed to create automation rule:", error);
      showToast(
        error instanceof Error
          ? error.message
          : "Could not create automation rule.",
      );
      throw error;
    }
  };

  // Delete an automation rule through Zustand.
  const handleDeleteRule = async (id: string) => {
    try {
      await deleteRule(id);
      showToast("Automation rule removed.");
    } catch (error) {
      console.error("Failed to delete automation rule:", error);
      showToast(
        error instanceof Error
          ? error.message
          : "Could not delete automation rule.",
      );
    }
  };

  // Refresh activity logs from the backend.
  const handleRefreshLogs = async () => {
    try {
      await fetchAutomations(account.id);
      showToast("Activity logs refreshed.");
    } catch (error) {
      console.error("Failed to refresh activity logs:", error);
      showToast(
        error instanceof Error
          ? error.message
          : "Could not refresh activity logs.",
      );
    }
  };

  // Local-only test. This does not send Instagram messages or create real logs.
  const handleSimulateComment = (userComment: string, _postTitle: string) => {
    const matchedRule = rules.find((rule) => {
      if (!rule.active) return false;

      return rule.triggerKeywords.some((keyword) => {
        if (rule.matchType === "exact") {
          return userComment.trim().toLowerCase() === keyword.toLowerCase();
        }

        return userComment.toLowerCase().includes(keyword.toLowerCase());
      });
    });

    if (matchedRule) {
      showToast(
        `Local test: matched "${matchedRule.name}". No Instagram DM was sent.`,
      );
    } else {
      showToast(
        "Local test: no active automation rule matched. No DM was sent.",
      );
    }
  };
  useEffect(() => {
    const testMediaFetch = async () => {
      try {
        const response = await api.get(
          `/api/instagram-accounts/${account.id}/media`,
        );

        console.log("Instagram media:", response.data);
      } catch (error) {
        console.error("Media fetch failed:", error);
      }
    };

    if (account?.id) {
      testMediaFetch();
    }
  }, [account?.id]);
  return (
    <div className="min-h-screen bg-[#F6C8B5] flex flex-col lg:flex-row font-body selection:bg-[#D0181E] selection:text-white">
      <Sidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        account={account}
        onDisconnectInstagram={onDisconnectInstagram}
        onSignOut={onSignOut}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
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
                ●{" "}
                {account.tokenStatus
                  ? account.tokenStatus.toUpperCase()
                  : "ACTIVE"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-neutral-100 border-2 border-black">
              {account.profile_picture_url || account.avatarUrl ? (
                <img
                  src={account.profile_picture_url || account.avatarUrl || ""}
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

            <button
              onClick={onDisconnectInstagram}
              className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider border-2 border-black bg-white hover:bg-[#D0181E] hover:text-white transition-colors"
              title="Disconnect to reconnect or change accounts"
            >
              Disconnect
            </button>
          </div>
        </header>

        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-black text-white border-2 border-white px-4 py-3 shadow-[4px_4px_0px_0px_#D0181E] flex items-center gap-2.5 text-xs font-black uppercase tracking-wider animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="w-4 h-4 text-[#D0181E] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <p className="text-sm font-bold uppercase tracking-wider">
                Loading dashboard...
              </p>
            </div>
          ) : (
            <>
              {currentTab === "dashboard" && (
                <DashboardOverview
                  stats={stats}
                  rules={rules}
                  logs={logs}
                  account={account}
                  onNavigateToAutomations={() => setCurrentTab("automations")}
                  onNavigateToLogs={() => setCurrentTab("logs")}
                  onSimulateComment={handleSimulateComment}
                />
              )}

              {currentTab === "automations" && (
                <AutomationsManager
                  accountId={account.id}
                  rules={rules}
                  onToggleRule={handleToggleRule}
                  onAddRule={handleAddRule}
                  onDeleteRule={handleDeleteRule}
                />
              )}

              {currentTab === "logs" && (
                <ActivityLogsView
                  logs={logs}
                  onRefreshLogs={handleRefreshLogs}
                />
              )}

              {currentTab === "account" && (
                <InstagramAccountView
                  account={account}
                  onDisconnect={onDisconnectInstagram}
                  onRefreshAccount={() => {
                    onRefreshAccounts?.();
                    showToast("Refreshed Instagram account data from API.");
                  }}
                />
              )}

              {currentTab === "settings" && <SettingsView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
