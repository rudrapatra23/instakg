import React, { useState } from 'react';
import { api } from '../../lib/api';
import type { InstagramAccount } from '../../types';
import { Check, ArrowRight, ShieldCheck, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { InstagramIcon } from '../ui/InstagramIcon';

interface InstagramOnboardingProps {
  onConnect?: (account: InstagramAccount) => void;
  userEmail?: string;
  onSignOut?: () => void;
}

export const InstagramOnboarding: React.FC<InstagramOnboardingProps> = ({
  userEmail,
  onSignOut,
}) => {
  const [handle, setHandle] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([
    'PRICE',
    'LINK',
    'GUIDE',
  ]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const availableTriggers = ['PRICE', 'LINK', 'GUIDE', 'COLLAB', 'VIP', 'ANY COMMENT'];

  const toggleTrigger = (trigger: string) => {
    setSelectedTriggers((prev) =>
      prev.includes(trigger) ? prev.filter((t) => t !== trigger) : [...prev, trigger]
    );
  };

  const handleConnect = async () => {
    if (!agreed) return;
    setIsConnecting(true);
    setErrorMessage(null);

    try {
      // Call backend GET /api/instagram/connect with Bearer token attached by Axios
      const response = await api.get<{ url: string }>('/api/instagram/connect?format=json');
      
      if (response.data?.url) {
        // Redirect browser to Meta's OAuth dialog
        window.location.href = response.data.url;
      } else {
        throw new Error('Meta OAuth URL was not returned by the server.');
      }
    } catch (err: unknown) {
      console.error('Instagram connect error:', err);
      setIsConnecting(false);
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to initialize Meta OAuth connection. Please try again.'
      );
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F6C8B5] flex flex-col justify-between overflow-x-hidden selection:bg-[#D0181E] selection:text-white">
      {/* Top Bar with Brand and Optional Auth Controls */}
      <header className="relative z-20 w-full px-6 py-4 flex items-center justify-between border-b-2 border-black/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-editorial text-lg tracking-wider border-2 border-black">
            CY
          </div>
          <span className="font-editorial text-2xl tracking-tight uppercase text-black">
            CHATTY
          </span>
          <span className="ml-2 hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-black text-white border border-black">
            Automations 2.0
          </span>
        </div>

        <div className="flex items-center gap-3">
          {userEmail && (
            <span className="text-xs font-bold uppercase tracking-wider text-black/70 hidden sm:inline">
              Signed in as <span className="text-black underline">{userEmail}</span>
            </span>
          )}
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="px-3 py-1 text-xs font-bold uppercase tracking-wider border-2 border-black bg-white hover:bg-black hover:text-white transition-colors"
            >
              Sign Out
            </button>
          )}
        </div>
      </header>

      {/* Editorial Watermark Giant Letters (Directly inspired by BIG SUNDAY / SAUCE CO.) */}
      <div className="pointer-events-none select-none absolute inset-0 flex flex-col justify-between overflow-hidden z-0">
        <div className="w-full text-center leading-none">
          <span className="font-editorial text-[14vw] sm:text-[13vw] font-black tracking-tight text-[#D0181E] uppercase inline-block whitespace-nowrap opacity-90">
            COMMENT TO DM
          </span>
        </div>
        <div className="w-full text-center leading-none">
          <span className="font-editorial text-[14vw] sm:text-[13vw] font-black tracking-tight text-[#D0181E] uppercase inline-block whitespace-nowrap opacity-90">
            AUTOMATION CO.
          </span>
        </div>
      </div>

      {/* Centered Brutalist Onboarding Card */}
      <main className="relative z-10 my-auto py-10 px-4 flex items-center justify-center">
        <div className="w-full max-w-[520px] bg-white border-2 border-black shadow-[6px_6px_0px_0px_#000000] p-6 sm:p-9 transition-all">
          {/* Card Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#D0181E]/10 text-[#D0181E] border border-[#D0181E] text-[11px] font-black uppercase tracking-wider mb-3">
              <InstagramIcon className="w-3.5 h-3.5" />
              Meta Direct API Integration
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#D0181E] tracking-tight uppercase leading-[0.95] mb-3">
              TURN COMMENTS INTO CLIENTS, STRAIGHT TO THEIR DM
            </h1>
            <p className="text-xs sm:text-sm text-neutral-700 font-medium leading-relaxed max-w-[420px] mx-auto">
              Auto-reply to keywords with links, lead magnets, and discounts the second a follower comments. One-click Meta OAuth setup.
            </p>
          </div>

          {/* Error Banner if connection failed */}
          {errorMessage && (
            <div className="mb-5 p-3.5 bg-red-50 border-2 border-[#D0181E] flex items-start gap-2.5 text-xs text-[#D0181E]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold uppercase tracking-wider">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Connection Loading State */}
          {isConnecting ? (
            <div className="py-8 px-4 text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-[#D0181E] text-white flex items-center justify-center border-2 border-black shadow-[3px_3px_0px_0px_#000]">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
              <div className="space-y-1">
                <p className="font-editorial text-xl uppercase tracking-wider text-black">
                  Connecting to Meta Graph API...
                </p>
                <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Redirecting to Meta OAuth login dialog
                </p>
              </div>
              <div className="w-full bg-neutral-200 h-2 border border-black overflow-hidden mt-4">
                <div className="bg-[#D0181E] h-full w-full animate-pulse" />
              </div>
            </div>
          ) : (
            /* Standard Onboarding Form */
            <div className="space-y-5">
              {/* Instagram Handle / Account Hint */}
              <div className="space-y-1.5 text-left">
                <label className="block text-[11px] font-black uppercase tracking-wider text-black">
                  Instagram Professional Account
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-neutral-500 text-sm">
                    @
                  </span>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value.replace(/^@/, ''))}
                    placeholder="YOUR_BRAND_HANDLE (OR SELECT DURING META OAUTH)"
                    className="w-full bg-white border-2 border-black pl-8 pr-4 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider placeholder:text-neutral-400 focus:outline-none focus:bg-amber-50/20"
                  />
                </div>
              </div>

              {/* Default Triggers Selection */}
              <div className="space-y-2 text-left">
                <label className="block text-[11px] font-black uppercase tracking-wider text-black">
                  Select Comment Keywords to Activate
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableTriggers.map((trigger) => {
                    const isSelected = selectedTriggers.includes(trigger);
                    return (
                      <button
                        key={trigger}
                        type="button"
                        onClick={() => toggleTrigger(trigger)}
                        className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border-2 border-black transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-black text-white shadow-[2px_2px_0px_0px_#D0181E]'
                            : 'bg-white text-black hover:bg-neutral-100'
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5" /> : <span>+</span>}
                        {trigger}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Consent Checkbox */}
              <label className="flex items-start gap-3 cursor-pointer text-left pt-1">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded-none accent-black border-2 border-black cursor-pointer"
                />
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-700 leading-snug">
                  I agree to connect Instagram messaging & comment permissions via Meta OAuth. Disconnect anytime.
                </span>
              </label>

              {/* The Main Connect CTA Button */}
              <button
                type="button"
                onClick={handleConnect}
                disabled={!agreed}
                className="w-full bg-[#D0181E] text-white font-editorial text-xl sm:text-2xl py-3.5 uppercase tracking-wider border-2 border-black shadow-[4px_4px_0px_0px_#000000] hover:bg-[#b01318] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center justify-center gap-2"
              >
                <InstagramIcon className="w-5 h-5" />
                <span>Connect Instagram</span>
                <ArrowRight className="w-5 h-5 ml-1" />
              </button>

              {/* Security info */}
              <div className="pt-2 text-center border-t border-neutral-200">
                <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-neutral-600">
                  Official Meta Business Login • Secure Token Encryption
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer minimal info */}
      <footer className="relative z-20 py-4 px-6 text-center text-[11px] font-bold uppercase tracking-wider text-black/60">
        Chatty Automation Co. • Meta Graph API Compliant • Zero Spam Guarantee
      </footer>
    </div>
  );
};
