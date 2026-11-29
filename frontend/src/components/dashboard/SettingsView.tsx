import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Clock,
  Copy,
  Check,
  Save,
  Bell,
  Sparkles,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const [minDelay, setMinDelay] = useState(3);
  const [maxDelay, setMaxDelay] = useState(12);
  const [maxDmsPerUser, setMaxDmsPerUser] = useState(3);
  const [autoLikeGlobal, setAutoLikeGlobal] = useState(true);
  const [publicReplyGlobal, setPublicReplyGlobal] = useState(true);
  const [fallbackMessage, setFallbackMessage] = useState(
    'Hey! Thanks for commenting on our post! Check our bio link for all current drops: https://sauce.co/links'
  );
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const webhookUrl = 'https://moaning-bullish-gruffly.ngrok-free.dev/api/instagram/callback';
  const verifyToken = 'instakg_token_live_77189a87d60';

  const handleCopy = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black text-white text-[10px] font-black uppercase tracking-wider mb-2 border border-black">
            <Settings className="w-3 h-3 text-[#D0181E]" />
            Configuration
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight text-black leading-none">
            SAFETY, DELAYS & WEBHOOKS
          </h1>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-600 mt-2">
            Configure anti-spam protections, typing emulation, and webhook dispatch rules.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-3 bg-[#D0181E] text-white font-editorial text-lg uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#b01318] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      {saved && (
        <div className="p-4 bg-emerald-100 border-2 border-black text-emerald-950 text-xs font-black uppercase tracking-wider flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-700" />
          <span>Automation and safety settings saved successfully!</span>
        </div>
      )}

      {/* Safety & Anti-Spam Controls */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b-2 border-black">
          <Shield className="w-5 h-5 text-[#D0181E]" />
          <h2 className="font-editorial text-2xl uppercase tracking-tight text-black">
            META SPAM PROTECTION & SMART DELAY
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Smart Delay Range */}
          <div className="space-y-2">
            <label className="block text-[11px] font-black uppercase tracking-wider text-black">
              Randomized Human Typing Delay (Seconds)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={60}
                value={minDelay}
                onChange={(e) => setMinDelay(Number(e.target.value))}
                className="w-24 bg-white border-2 border-black px-3 py-2 text-xs font-bold text-center focus:outline-none"
              />
              <span className="text-xs font-bold uppercase text-neutral-400">TO</span>
              <input
                type="number"
                min={1}
                max={120}
                value={maxDelay}
                onChange={(e) => setMaxDelay(Number(e.target.value))}
                className="w-24 bg-white border-2 border-black px-3 py-2 text-xs font-bold text-center focus:outline-none"
              />
              <span className="text-xs font-bold uppercase text-neutral-500">Seconds</span>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Mimics organic creator response velocity so Instagram algorithms won&apos;t flag automation.
            </p>
          </div>

          {/* Rate Limit Per User */}
          <div className="space-y-2">
            <label className="block text-[11px] font-black uppercase tracking-wider text-black">
              Max Automated DMs Per Follower (24 Hours)
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={maxDmsPerUser}
              onChange={(e) => setMaxDmsPerUser(Number(e.target.value))}
              className="w-32 bg-white border-2 border-black px-3 py-2 text-xs font-bold text-center focus:outline-none"
            />
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Prevents bombarding high-frequency commenters on the same post.
            </p>
          </div>
        </div>

        {/* Global Toggles */}
        <div className="pt-4 border-t border-neutral-200 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={autoLikeGlobal}
              onChange={(e) => setAutoLikeGlobal(e.target.checked)}
              className="w-4 h-4 accent-black border-2 border-black"
            />
            <span className="text-xs font-bold uppercase tracking-wider text-black">
              Globally auto-like original comments when sending DMs
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={publicReplyGlobal}
              onChange={(e) => setPublicReplyGlobal(e.target.checked)}
              className="w-4 h-4 accent-black border-2 border-black"
            />
            <span className="text-xs font-bold uppercase tracking-wider text-black">
              Also reply publicly on the comment (&ldquo;Sent to your DMs! Check requests 📥&rdquo;)
            </span>
          </label>
        </div>
      </div>

      {/* Fallback Message */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] space-y-4">
        <h2 className="font-editorial text-2xl uppercase tracking-tight text-black">
          FALLBACK MESSAGE (UNCERTAIN KEYWORD)
        </h2>
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-600">
          Dispatched when a follower comments with general inquiries that do not match a specific trigger.
        </p>
        <textarea
          rows={3}
          value={fallbackMessage}
          onChange={(e) => setFallbackMessage(e.target.value)}
          className="w-full bg-white border-2 border-black p-3 text-xs font-medium focus:outline-none"
        />
      </div>

      {/* Meta Webhooks Configuration */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] space-y-5">
        <div className="flex items-center justify-between pb-4 border-b-2 border-black">
          <div>
            <h2 className="font-editorial text-2xl uppercase tracking-tight text-black">
              META WEBHOOK SUBSCRIPTION
            </h2>
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500">
              Live Event Dispatcher
            </span>
          </div>
          <span className="px-2.5 py-1 text-xs font-black uppercase bg-emerald-200 border-2 border-black text-emerald-950">
            STATUS: 200 HEALTHY
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-black mb-1">
              Callback URL (Paste into Meta App Dashboard)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={webhookUrl}
                className="flex-1 bg-neutral-100 border-2 border-black px-3 py-2 text-xs font-mono font-bold text-neutral-800"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 text-xs font-black uppercase tracking-wider flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-black mb-1">
              Verify Token
            </label>
            <input
              type="text"
              readOnly
              value={verifyToken}
              className="w-full bg-neutral-100 border-2 border-black px-3 py-2 text-xs font-mono font-bold text-neutral-800"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
