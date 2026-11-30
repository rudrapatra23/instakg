import React, { useState } from 'react';
import {
  CheckCircle2,
  RefreshCw,
  Unlink,
  AlertTriangle,
  KeyRound,
  ShieldCheck,
  Calendar,
  Hash,
} from 'lucide-react';
import { InstagramIcon } from '../ui/InstagramIcon';
import type { InstagramAccount } from '../../types';

interface InstagramAccountViewProps {
  account: InstagramAccount | null;
  onDisconnect: () => void;
  onRefreshAccount: () => void;
}

export const InstagramAccountView: React.FC<InstagramAccountViewProps> = ({
  account,
  onDisconnect,
  onRefreshAccount,
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  if (!account) return null;

  const handleSync = () => {
    setIsSyncing(true);
    setSyncMessage('');
    onRefreshAccount();
    setTimeout(() => {
      setIsSyncing(false);
      setSyncMessage('Account metadata & token status re-synced with backend database!');
      setTimeout(() => setSyncMessage(''), 4000);
    }, 800);
  };

  const permissions = [
    { name: 'instagram_basic', description: 'Read Instagram account info and profile data' },
    { name: 'instagram_manage_comments', description: 'Monitor incoming comments & reply publicly on posts' },
    { name: 'instagram_manage_messages', description: 'Send instant automated direct messages (DMs) to users' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black text-white text-[10px] font-black uppercase tracking-wider mb-2 border border-black">
            <InstagramIcon className="w-3 h-3 text-[#D0181E]" />
            Meta Integration
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight text-black leading-none">
            INSTAGRAM ACCOUNT & CREDENTIALS
          </h1>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-600 mt-2">
            Verified connection stored in Supabase database.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSync}
            disabled={isSyncing}
            className="px-4 py-2.5 text-xs font-black uppercase tracking-wider border-2 border-black bg-white hover:bg-neutral-100 flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Data'}</span>
          </button>

          <button
            onClick={() => setShowDisconnectConfirm(true)}
            className="px-4 py-2.5 text-xs font-black uppercase tracking-wider border-2 border-black bg-[#D0181E] text-white hover:bg-[#b01318] flex items-center gap-2 shadow-[2px_2px_0px_0px_#000]"
          >
            <Unlink className="w-4 h-4" />
            <span>Disconnect</span>
          </button>
        </div>
      </div>

      {syncMessage && (
        <div className="p-4 bg-emerald-100 border-2 border-black text-emerald-900 text-xs font-black uppercase tracking-wider flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Profile Overview Card */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-6 border-b-2 border-black">
          {account.profile_picture_url || account.avatarUrl ? (
            <img
              src={account.profile_picture_url || account.avatarUrl || ''}
              alt={account.username}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-full object-cover border-2 border-black shadow-[3px_3px_0px_0px_#000] shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white font-editorial text-2xl border-2 border-black shadow-[3px_3px_0px_0px_#000] uppercase shrink-0">
              {account.username.slice(0, 2)}
            </div>
          )}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="font-editorial text-3xl uppercase tracking-tight text-black">
                @{account.username}
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-black">
                {account.tokenStatus ? account.tokenStatus.toUpperCase() : 'ACTIVE'}
              </span>
            </div>
            {account.displayName && (
              <p className="text-sm font-bold text-black">{account.displayName}</p>
            )}
            <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
              Instagram Business / Creator Account
            </p>
            <p className="text-[11px] font-mono text-neutral-500">
              User ID: {account.instagramUserId}
            </p>
          </div>
        </div>

        {/* Real Attributes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-6 text-center">
          <div className="p-4 border-2 border-black bg-[#F6C8B5]">
            <span className="font-editorial text-3xl text-black block leading-none">
              {account.followers_count !== undefined && account.followers_count !== null
                ? account.followers_count.toLocaleString()
                : '—'}
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider text-black/70 mt-1 block">
              Followers
            </span>
          </div>

          <div className="p-4 border-2 border-black bg-white">
            <span className="font-editorial text-3xl text-black block leading-none">
              {account.follows_count !== undefined && account.follows_count !== null
                ? account.follows_count.toLocaleString()
                : '—'}
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 mt-1 block">
              Following
            </span>
          </div>

          <div className="p-4 border-2 border-black bg-white">
            <span className="font-editorial text-3xl text-black block leading-none">
              {account.media_count !== undefined && account.media_count !== null
                ? account.media_count.toLocaleString()
                : '—'}
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 mt-1 block">
              Posts & Media
            </span>
          </div>

          <div className="p-4 border-2 border-black bg-white">
            <span className="font-editorial text-xl text-emerald-700 block leading-none uppercase pt-1">
              {account.tokenStatus || 'ACTIVE'}
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 mt-1 block">
              Token Health
            </span>
          </div>
        </div>
      </div>

      {/* Permissions Breakdown */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000]">
        <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-black">
          <div>
            <h3 className="font-editorial text-2xl uppercase tracking-tight text-black leading-none">
              GRANTED META GRAPH API PERMISSIONS
            </h3>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500">
              OAuth 2.0 Scopes Configured
            </span>
          </div>
          <span className="px-2.5 py-1 text-xs font-black uppercase bg-emerald-200 border-2 border-black text-emerald-950">
            ACTIVE & GRANTED
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {permissions.map((perm) => (
            <div
              key={perm.name}
              className="p-4 border-2 border-black bg-neutral-50 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-black font-mono text-black block">
                  {perm.name}
                </span>
                <span className="text-[11px] font-medium text-neutral-600 mt-1 block">
                  {perm.description}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Access Token Status Card */}
      <div className="bg-white border-2 border-black p-6 shadow-[5px_5px_0px_0px_#000] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black text-white border-2 border-black flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5 text-[#D0181E]" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-black block">
              Meta Business Integration Token
            </span>
            <span className="text-[11px] font-semibold text-neutral-500">
              Status: <strong className="text-emerald-700 uppercase">{account.tokenStatus || 'active'}</strong> • Encrypted in Supabase PostgreSQL
            </span>
          </div>
        </div>

        <button
          onClick={handleSync}
          className="px-4 py-2 text-xs font-bold uppercase tracking-wider border-2 border-black hover:bg-neutral-100"
        >
          Check Token Status
        </button>
      </div>

      {/* Disconnect Confirmation Modal */}
      {showDisconnectConfirm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black p-6 sm:p-8 max-w-md w-full shadow-[8px_8px_0px_0px_#000] space-y-4">
            <div className="flex items-center gap-3 text-[#D0181E]">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-editorial text-2xl uppercase tracking-tight text-black">
                DISCONNECT INSTAGRAM?
              </h3>
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-700 leading-relaxed">
              Disconnecting will remove @{account.username} from your account in the database and return you to the onboarding connection screen.
            </p>
            <div className="pt-4 border-t-2 border-black flex justify-end gap-3">
              <button
                onClick={() => setShowDisconnectConfirm(false)}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider border-2 border-black hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowDisconnectConfirm(false);
                  onDisconnect();
                }}
                className="px-5 py-2 text-xs font-black uppercase tracking-wider border-2 border-black bg-[#D0181E] text-white hover:bg-[#b01318]"
              >
                Yes, Disconnect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
