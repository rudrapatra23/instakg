import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { ArrowRight, Lock, Mail, ArrowLeft } from 'lucide-react';

interface AuthPageProps {
  onSuccess?: (user: { id: string; email: string }) => void;
  initialMode?: 'signin' | 'signup';
  onBackToHome?: () => void;
}

export default function AuthPage({
  onSuccess,
  initialMode = 'signin',
  onBackToHome,
}: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setIsError(false);

    try {
      const { data, error } = isSignUp
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

      setLoading(false);

      if (error) {
        setIsError(true);
        setMessage(error.message);
        return;
      }

      if (isSignUp && !data.session) {
        setMessage('Account created. Check your email to confirm before signing in.');
        return;
      }

      setMessage(isSignUp ? 'Signed up and logged in!' : 'Signed in!');
      if (data?.user) {
        onSuccess?.({
          id: data.user.id,
          email: data.user.email || email,
        });
      }
    } catch (err: unknown) {
      setLoading(false);
      setIsError(true);
      setMessage(err instanceof Error ? err.message : 'An authentication error occurred.');
    }
  }

  return (
    <div className="relative min-h-screen w-full bg-[#F6C8B5] flex flex-col justify-between overflow-x-hidden selection:bg-[#D0181E] selection:text-white font-body">
      {/* Top Header */}
      <header className="relative z-20 w-full px-6 py-4 flex items-center justify-between border-b-2 border-black/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-editorial text-lg border-2 border-black">
            CY
          </div>
          <span className="font-editorial text-2xl tracking-tight uppercase text-black">
            CHATTY
          </span>
        </div>

        <div className="flex items-center gap-3">
          {onBackToHome && (
            <button
              type="button"
              onClick={onBackToHome}
              className="px-3 py-1 bg-white text-black text-xs font-black uppercase tracking-wider border-2 border-black hover:bg-neutral-100 flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Homepage</span>
            </button>
          )}
          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 bg-black text-white border border-black">
            Supabase Protected
          </span>
        </div>
      </header>

      {/* Editorial Watermark Giant Letters */}
      <div className="pointer-events-none select-none absolute inset-0 flex flex-col justify-between overflow-hidden z-0">
        <div className="w-full text-center leading-none">
          <span className="font-editorial text-[14vw] sm:text-[13vw] font-black tracking-tight text-[#D0181E] uppercase inline-block whitespace-nowrap opacity-90">
            SIGN IN TO
          </span>
        </div>
        <div className="w-full text-center leading-none">
          <span className="font-editorial text-[14vw] sm:text-[13vw] font-black tracking-tight text-[#D0181E] uppercase inline-block whitespace-nowrap opacity-90">
            AUTOMATION CO.
          </span>
        </div>
      </div>

      {/* Centered Auth Card */}
      <main className="relative z-10 my-auto py-10 px-4 flex items-center justify-center">
        <div className="w-full max-w-[440px] bg-white border-2 border-black shadow-[6px_6px_0px_0px_#000000] p-6 sm:p-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#D0181E]/10 text-[#D0181E] border border-[#D0181E] text-[11px] font-black uppercase tracking-wider mb-3">
              <Lock className="w-3.5 h-3.5" />
              Supabase Auth Engine
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-black tracking-tight uppercase leading-none">
              {isSignUp ? 'CREATE ACCOUNT' : 'WELCOME BACK'}
            </h1>
            <p className="text-xs text-neutral-600 font-semibold uppercase tracking-wider mt-2">
              {isSignUp
                ? 'Join thousands of creators automating comment-to-DM funnels.'
                : 'Sign in to access your Instagram automations & analytics.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5 text-left">
              <label className="block text-[11px] font-black uppercase tracking-wider text-black">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="email"
                  placeholder="YOU@EXAMPLE.COM"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border-2 border-black pl-10 pr-4 py-2.5 text-xs font-bold uppercase tracking-wider placeholder:text-neutral-400 focus:outline-none focus:bg-amber-50/20"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="block text-[11px] font-black uppercase tracking-wider text-black">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="password"
                  placeholder="••••••••••••"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border-2 border-black pl-10 pr-4 py-2.5 text-xs font-bold tracking-wider placeholder:text-neutral-400 focus:outline-none focus:bg-amber-50/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#D0181E] text-white font-editorial text-xl py-3 uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_#000000] hover:bg-[#b01318] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'AUTHENTICATING...' : isSignUp ? 'CREATE ACCOUNT' : 'SIGN IN'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {message && (
            <div
              className={`mt-4 p-3 border-2 border-black text-xs font-bold uppercase tracking-wider text-center ${
                isError ? 'bg-red-100 text-red-900' : 'bg-emerald-100 text-emerald-900'
              }`}
            >
              {message}
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-neutral-200 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-600">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsSignUp((prev) => !prev);
                  setMessage('');
                }}
                className="text-[#D0181E] font-black underline hover:text-black ml-1 uppercase"
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-20 py-4 px-6 text-center text-[11px] font-bold uppercase tracking-wider text-black/60">
        Chatty • Secure Supabase Authentication
      </footer>
    </div>
  );
}
