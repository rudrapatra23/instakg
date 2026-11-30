import React, { useState } from 'react';
import {
  History,
  Search,
  Filter,
  CheckCircle,
  ExternalLink,
  Download,
  RefreshCw,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import type { ActivityLog } from '../../types';

interface ActivityLogsViewProps {
  logs: ActivityLog[];
  onRefreshLogs?: () => void;
}

export const ActivityLogsView: React.FC<ActivityLogsViewProps> = ({
  logs,
  onRefreshLogs,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'delivered' | 'clicked'>('all');
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.igUsername.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.userComment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.matchedKeyword.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      statusFilter === 'all' ? true : log.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const handleExportCsv = () => {
    const headers = 'ID,Timestamp,Username,Post,Comment,Keyword,Status\n';
    const rows = filteredLogs
      .map(
        (l) =>
          `"${l.id}","${l.timestamp}","${l.igUsername}","${l.postTitle}","${l.userComment}","${l.matchedKeyword}","${l.status}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chatty-activity-logs-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black text-white text-[10px] font-black uppercase tracking-wider mb-2 border border-black">
            <History className="w-3 h-3 text-[#D0181E]" />
            Audit Trail
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight text-black leading-none">
            REAL-TIME ACTIVITY LOGS
          </h1>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-600 mt-2">
            Every comment received, keyword detected, and direct message dispatched.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="px-4 py-2.5 text-xs font-black uppercase tracking-wider border-2 border-black bg-white hover:bg-neutral-100 flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by @username, comment text, or keyword..."
            className="w-full bg-white border-2 border-black pl-10 pr-4 py-2 text-xs font-bold uppercase tracking-wider focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          {(['all', 'delivered', 'clicked'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-2 text-xs font-black uppercase tracking-wider border-2 border-black transition-all ${
                statusFilter === filter
                  ? 'bg-black text-white shadow-[2px_2px_0px_0px_#D0181E]'
                  : 'bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table / Cards */}
      <div className="bg-white border-2 border-black shadow-[5px_5px_0px_0px_#000] overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-neutral-500">
            <MessageSquare className="w-10 h-10 mx-auto mb-2 text-neutral-300" />
            <p className="font-editorial text-xl uppercase tracking-wider text-black">
              No matching activity logs found
            </p>
            <p className="text-xs uppercase tracking-wider text-neutral-400 mt-1">
              Try searching a different keyword or fire a simulated comment from the dashboard.
            </p>
          </div>
        ) : (
          <div className="divide-y-2 divide-black">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                onClick={() => setSelectedLog(log)}
                className="p-4 sm:p-5 hover:bg-amber-50/20 cursor-pointer transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <img
                    src={log.igAvatar}
                    alt={log.igUsername}
                    className="w-10 h-10 rounded-full object-cover border-2 border-black shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-black text-xs uppercase tracking-wider text-black">
                        @{log.igUsername}
                      </span>
                      <span className="text-[10px] font-bold uppercase text-neutral-400">
                        • {log.timestamp}
                      </span>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-[#F6C8B5] border border-black text-black">
                        Matched: {log.matchedKeyword}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-neutral-800">
                      &ldquo;{log.userComment}&rdquo;
                    </p>

                    <p className="text-[11px] text-neutral-500 font-medium truncate mt-1">
                      Post: {log.postTitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end md:self-center shrink-0">
                  <div className="text-right hidden sm:block">
                    <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 block">
                      Outgoing Action
                    </span>
                    <span className="text-xs font-bold text-neutral-800 uppercase">
                      Direct Message Sent
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-1 border-2 border-black ${
                      log.status === 'clicked'
                        ? 'bg-[#D0181E] text-white shadow-[2px_2px_0px_0px_#000]'
                        : 'bg-emerald-300 text-black'
                    }`}
                  >
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black p-6 sm:p-8 max-w-lg w-full shadow-[8px_8px_0px_0px_#000] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-black">
              <h3 className="font-editorial text-2xl uppercase tracking-tight text-black">
                LOG DETAIL // @{selectedLog.igUsername}
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-xs font-black uppercase px-2 py-1 border border-black hover:bg-neutral-100"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 block">
                  Instagram User
                </span>
                <span className="font-black text-black text-sm">
                  @{selectedLog.igUsername}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 block">
                  Original Post Comment
                </span>
                <p className="p-3 bg-neutral-100 border border-black font-semibold mt-1">
                  &ldquo;{selectedLog.userComment}&rdquo;
                </p>
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 block">
                  Matched Trigger
                </span>
                <span className="inline-block mt-1 px-2.5 py-1 bg-[#F6C8B5] border border-black font-black uppercase">
                  Keyword: {selectedLog.matchedKeyword}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#D0181E] block">
                  Delivered Direct Message
                </span>
                <p className="p-3 bg-neutral-50 border-2 border-black/20 italic font-medium mt-1">
                  &ldquo;{selectedLog.replyDmSent}&rdquo;
                </p>
              </div>
            </div>

            <div className="pt-4 border-t-2 border-black flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-5 py-2 bg-black text-white font-editorial uppercase tracking-wider text-sm border-2 border-black hover:bg-neutral-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
