import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  MousePointerClick,
  Zap,
  TrendingUp,
  Sparkles,
  ArrowUpRight,
  CheckCircle,
  Play,
  Inbox,
  Workflow,
} from 'lucide-react';
import type { DashboardStats, AutomationRule, ActivityLog, InstagramAccount } from '../../types';

interface DashboardOverviewProps {
  stats: DashboardStats;
  rules: AutomationRule[];
  logs: ActivityLog[];
  account: InstagramAccount | null;
  onNavigateToAutomations: () => void;
  onNavigateToLogs: () => void;
  onSimulateComment: (comment: string, postTitle: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  stats,
  rules,
  logs,
  account,
  onNavigateToAutomations,
  onNavigateToLogs,
  onSimulateComment,
}) => {
  const [testComment, setTestComment] = useState('Hey! Send me the LINK please!');
  const [testPost, setTestPost] = useState(`Reel by @${account?.username || 'user'}`);
  const [justSimulated, setJustSimulated] = useState(false);

  const handleRunSimulation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testComment.trim()) return;
    onSimulateComment(testComment, testPost);
    setJustSimulated(true);
    setTimeout(() => setJustSimulated(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#D0181E] text-white text-[10px] font-black uppercase tracking-wider mb-2 border border-black">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
            Meta Webhook Live
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl text-black uppercase tracking-tight leading-none">
            COMMERCE VIA COMMENTS
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-semibold uppercase tracking-wider mt-2">
            Connected to @{account?.username || 'instagram_account'} • Status: {account?.tokenStatus ? account.tokenStatus.toUpperCase() : 'ACTIVE'}
          </p>
        </div>

        <button
          onClick={onNavigateToAutomations}
          className="self-start md:self-center px-5 py-3 bg-[#D0181E] text-white font-editorial text-lg uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#b01318] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center gap-2"
        >
          <Zap className="w-4 h-4 fill-current" />
          <span>New Automation</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Comments Tracked */}
        <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-neutral-500">
              Comments Processed
            </span>
            <div className="w-7 h-7 bg-[#F6C8B5] border border-black flex items-center justify-center">
              <MessageSquare className="w-3.5 h-3.5 text-black" />
            </div>
          </div>
          <div className="font-editorial text-4xl text-black leading-none">
            {stats.totalComments.toLocaleString()}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-neutral-500 uppercase">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{stats.totalCommentsDelta}</span>
          </div>
        </div>

        {/* Card 2: DMs Delivered */}
        <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-neutral-500">
              Automated DMs Sent
            </span>
            <div className="w-7 h-7 bg-[#F6C8B5] border border-black flex items-center justify-center">
              <Send className="w-3.5 h-3.5 text-black" />
            </div>
          </div>
          <div className="font-editorial text-4xl text-[#D0181E] leading-none">
            {stats.dmsSent.toLocaleString()}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-neutral-500 uppercase">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>{stats.dmsDeliveryRate}</span>
          </div>
        </div>

        {/* Card 3: Clicks & Conversions */}
        <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-neutral-500">
              Links Converted
            </span>
            <div className="w-7 h-7 bg-[#F6C8B5] border border-black flex items-center justify-center">
              <MousePointerClick className="w-3.5 h-3.5 text-black" />
            </div>
          </div>
          <div className="font-editorial text-4xl text-black leading-none">
            {stats.clicksConverted.toLocaleString()}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-neutral-500 uppercase">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>{stats.conversionRate}</span>
          </div>
        </div>

        {/* Card 4: Active Triggers */}
        <div className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-neutral-500">
              Active Trigger Rules
            </span>
            <div className="w-7 h-7 bg-[#F6C8B5] border border-black flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-[#D0181E]" />
            </div>
          </div>
          <div className="font-editorial text-4xl text-black leading-none">
            {rules.filter((r) => r.active).length} / {rules.length}
          </div>
          <div className="mt-3 text-[11px] font-bold text-neutral-500 uppercase">
            <span>Instant Trigger Speed</span>
          </div>
        </div>
      </div>

      {/* Interactive Quick Simulator Widget */}
      <div className="bg-[#F6C8B5] border-2 border-black p-6 shadow-[5px_5px_0px_0px_#000]">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black text-white text-[10px] font-black uppercase tracking-wider mb-2 border border-black">
            <Sparkles className="w-3 h-3 text-[#D0181E]" />
            Live Comment Simulator
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl uppercase tracking-tight text-black leading-none mb-2">
            SIMULATE AN INSTAGRAM COMMENT TO @{account?.username || 'ACCOUNT'}
          </h2>
          <p className="text-xs font-bold uppercase tracking-wider text-black/70 mb-4">
            Test how Chatty catches keywords and triggers direct messages in real time.
          </p>

          <form onSubmit={handleRunSimulation} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-1">
                <label className="block text-[10px] font-black uppercase tracking-wider text-black mb-1">
                  Target Post
                </label>
                <input
                  type="text"
                  value={testPost}
                  onChange={(e) => setTestPost(e.target.value)}
                  className="w-full bg-white border-2 border-black px-3 py-2 text-xs font-bold uppercase tracking-wider focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[10px] font-black uppercase tracking-wider text-black mb-1">
                  Follower Comment Text
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={testComment}
                    onChange={(e) => setTestComment(e.target.value)}
                    placeholder="e.g. Can you send me the LINK or PRICE?"
                    className="flex-1 bg-white border-2 border-black px-3 py-2 text-xs font-bold uppercase tracking-wider focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-black text-white font-editorial text-sm uppercase tracking-wider border-2 border-black hover:bg-[#D0181E] transition-all flex items-center gap-1.5 shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Fire Comment</span>
                  </button>
                </div>
              </div>
            </div>

            {justSimulated && (
              <div className="p-3 bg-white border-2 border-black flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-700 animate-in fade-in slide-in-from-top-1">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Comment caught! Keyword matched. Simulated Instagram DM successfully dispatched to user requests.
                </span>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Two Column Layout: Top Automations & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Active Automations */}
        <div className="bg-white border-2 border-black p-6 shadow-[5px_5px_0px_0px_#000]">
          <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-black">
            <div>
              <h3 className="font-editorial text-2xl uppercase tracking-tight text-black leading-none">
                AUTOMATION RULES
              </h3>
              <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500">
                Keyword-to-DM triggers
              </span>
            </div>
            <button
              onClick={onNavigateToAutomations}
              className="text-xs font-black uppercase tracking-wider text-[#D0181E] hover:underline flex items-center gap-1"
            >
              <span>Manage Flows</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {rules.length === 0 ? (
            <div className="p-8 border-2 border-dashed border-neutral-300 text-center space-y-3">
              <Workflow className="w-8 h-8 mx-auto text-neutral-400" />
              <div className="space-y-1">
                <p className="font-editorial text-xl uppercase tracking-wider text-black">
                  No Automation Rules Created Yet
                </p>
                <p className="text-xs text-neutral-500 font-semibold uppercase tracking-wider">
                  Create your first comment trigger to start automating Instagram DMs.
                </p>
              </div>
              <button
                onClick={onNavigateToAutomations}
                className="px-4 py-2 bg-black text-white font-editorial text-xs uppercase tracking-wider border-2 border-black hover:bg-[#D0181E] transition-colors"
              >
                + Create First Rule
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {rules.slice(0, 3).map((rule) => (
                <div
                  key={rule.id}
                  className="p-3.5 border-2 border-black bg-neutral-50 hover:bg-white transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wider text-black">
                      {rule.name}
                    </span>
                    <span
                      className={`text-[9px] font-black uppercase px-2 py-0.5 border ${
                        rule.active
                          ? 'bg-black text-white border-black'
                          : 'bg-neutral-200 text-neutral-600 border-neutral-400'
                      }`}
                    >
                      {rule.active ? 'Active' : 'Paused'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {rule.triggerKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 bg-[#F6C8B5] border border-black text-black"
                      >
                        &quot;{kw}&quot;
                      </span>
                    ))}
                  </div>

                  <p className="text-[11px] text-neutral-600 font-medium line-clamp-1 italic">
                    DM: &ldquo;{rule.replyDmMessage}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Activity Stream Preview */}
        <div className="bg-white border-2 border-black p-6 shadow-[5px_5px_0px_0px_#000]">
          <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-black">
            <div>
              <h3 className="font-editorial text-2xl uppercase tracking-tight text-black leading-none">
                LIVE COMMENT FEED
              </h3>
              <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500">
                Real-time trigger actions
              </span>
            </div>
            <button
              onClick={onNavigateToLogs}
              className="text-xs font-black uppercase tracking-wider text-[#D0181E] hover:underline flex items-center gap-1"
            >
              <span>Full Logs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {logs.length === 0 ? (
            <div className="p-8 border-2 border-dashed border-neutral-300 text-center space-y-3">
              <Inbox className="w-8 h-8 mx-auto text-neutral-400" />
              <div className="space-y-1">
                <p className="font-editorial text-xl uppercase tracking-wider text-black">
                  No Comments Captured Yet
                </p>
                <p className="text-xs text-neutral-500 font-semibold uppercase tracking-wider">
                  Incoming comments on @{account?.username} will appear here when triggers are hit.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.slice(0, 4).map((log) => (
                <div
                  key={log.id}
                  className="p-3 border-2 border-black bg-neutral-50 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <img
                      src={log.igAvatar}
                      alt={log.igUsername}
                      className="w-8 h-8 rounded-full object-cover border border-black shrink-0 mt-0.5"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black uppercase tracking-wider text-black">
                          @{log.igUsername}
                        </span>
                        <span className="text-[9px] font-bold text-neutral-400">
                          {log.timestamp}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-neutral-700 truncate">
                        &ldquo;{log.userComment}&rdquo;
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-black text-white">
                          Matched: {log.matchedKeyword}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[9px] font-black uppercase px-2 py-0.5 border border-black bg-emerald-100 text-emerald-800 shrink-0">
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
