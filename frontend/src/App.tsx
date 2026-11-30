import React, { useState, useEffect, useCallback } from 'react';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import { InstagramOnboarding } from './components/onboarding/InstagramOnboarding';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { supabase } from './lib/supabase';
import { api } from './lib/api';
import type { InstagramAccount } from './types';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

export function App() {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [instagramAccount, setInstagramAccount] = useState<InstagramAccount | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);

  // Navigation state: 'home' | 'auth' | 'app'
  const [currentView, setCurrentView] = useState<'home' | 'auth' | 'app'>('home');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');

  // Fetch real connected Instagram accounts from backend GET /api/instagram-accounts
  const fetchInstagramAccounts = useCallback(async () => {
    setLoadingAccounts(true);
    setAccountError(null);

    try {
      const response = await api.get<{ accounts: InstagramAccount[] }>('/api/instagram-accounts');
      const accounts = response.data?.accounts || [];

      if (accounts.length > 0 && accounts[0]) {
        // Use real connected Instagram account from backend database
        setInstagramAccount(accounts[0]);
      } else {
        setInstagramAccount(null);
      }
    } catch (err: unknown) {
      console.error('Failed to fetch Instagram accounts:', err);
      setAccountError(
        err instanceof Error ? err.message : 'Unable to connect to Instagram accounts API.'
      );
    } finally {
      setLoadingAccounts(false);
    }
  }, []);

  // Check existing Supabase session on mount
  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        const { data } = await supabase.auth.getSession();
        if (isMounted && data?.session?.user) {
          setUser({
            id: data.session.user.id,
            email: data.session.user.email || 'user@example.com',
          });
          setCurrentView('app');
        }
      } catch (err) {
        console.warn('Supabase getSession check:', err);
      } finally {
        if (isMounted) setLoadingSession(false);
      }
    }

    initAuth();

    // Listen to Supabase auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user && isMounted) {
        setUser({
          id: session.user.id,
          email: session.user.email || 'user@example.com',
        });
        setCurrentView('app');
      } else if (!session && isMounted) {
        setUser(null);
        setInstagramAccount(null);
        setCurrentView('home');
      }
    });

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe?.();
    };
  }, []);

  // Whenever user becomes authenticated, fetch real connected Instagram accounts
  useEffect(() => {
    if (user) {
      fetchInstagramAccounts();
    }
  }, [user, fetchInstagramAccounts]);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Sign out error:', err);
    }
    setUser(null);
    setInstagramAccount(null);
    setCurrentView('home');
  };

  const handleDisconnectInstagram = async () => {
    if (!instagramAccount) return;

    try {
      // Call backend DELETE /api/instagram-accounts/:id
      await api.delete(`/api/instagram-accounts/${instagramAccount.id}`);
      setInstagramAccount(null);
    } catch (err) {
      console.error('Failed to disconnect Instagram account:', err);
      // Still refresh from backend to ensure state consistency
      fetchInstagramAccounts();
    }
  };

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-[#F6C8B5] flex items-center justify-center font-editorial text-2xl uppercase tracking-wider text-black">
        <div className="p-6 bg-white border-2 border-black shadow-[4px_4px_0px_0px_#000] flex items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#D0181E]" />
          <span>INITIALIZING CHATTY...</span>
        </div>
      </div>
    );
  }

  // 1. User is viewing Public Homepage
  if (currentView === 'home') {
    return (
      <HomePage
        isAuthenticated={!!user}
        userEmail={user?.email}
        onGetStarted={() => {
          setAuthMode('signup');
          setCurrentView('auth');
        }}
        onSignIn={() => {
          setAuthMode('signin');
          setCurrentView('auth');
        }}
        onGoToDashboard={() => setCurrentView('app')}
      />
    );
  }

  // 2. User is viewing Auth Page (Sign In / Sign Up)
  if (currentView === 'auth') {
    return (
      <AuthPage
        initialMode={authMode}
        onBackToHome={() => setCurrentView('home')}
        onSuccess={(u) => {
          setUser(u);
          setCurrentView('app');
        }}
      />
    );
  }

  // 3. Unauthenticated trying to view app: fallback to AuthPage
  if (!user) {
    return (
      <AuthPage
        initialMode="signin"
        onBackToHome={() => setCurrentView('home')}
        onSuccess={(u) => {
          setUser(u);
          setCurrentView('app');
        }}
      />
    );
  }

  // 4. Loading real accounts from backend: show clean loading state
  if (loadingAccounts && !instagramAccount) {
    return (
      <div className="min-h-screen bg-[#F6C8B5] flex items-center justify-center font-editorial text-xl uppercase tracking-wider text-black">
        <div className="p-8 bg-white border-2 border-black shadow-[5px_5px_0px_0px_#000] text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#D0181E]" />
          <p>CHECKING CONNECTED INSTAGRAM ACCOUNTS...</p>
          <p className="text-xs font-bold text-neutral-500 normal-case">Querying backend at /api/instagram-accounts</p>
        </div>
      </div>
    );
  }

  // 5. API Error loading accounts: show error state with retry button
  if (accountError && !instagramAccount) {
    return (
      <div className="min-h-screen bg-[#F6C8B5] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border-2 border-black shadow-[6px_6px_0px_0px_#000] p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#D0181E]">
            <AlertCircle className="w-5 h-5" />
            <h2 className="font-editorial text-2xl uppercase tracking-tight text-black">API Connection Error</h2>
          </div>
          <p className="text-xs font-semibold text-neutral-700">{accountError}</p>
          <div className="flex gap-2 pt-2">
            <button
              onClick={fetchInstagramAccounts}
              className="flex-1 py-2.5 bg-black text-white font-editorial uppercase tracking-wider text-sm border-2 border-black hover:bg-neutral-800 flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Request</span>
            </button>
            <button
              onClick={handleSignOut}
              className="px-4 py-2.5 bg-white text-black font-editorial uppercase tracking-wider text-sm border-2 border-black hover:bg-neutral-100"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 6. Authenticated but Instagram not connected yet:
  // Hide dashboard and sidebar. Show bold editorial Instagram connection page.
  if (!instagramAccount) {
    return (
      <InstagramOnboarding
        userEmail={user.email}
        onSignOut={handleSignOut}
      />
    );
  }

  // 7. Instagram connected:
  // Show full dashboard with sidebar: Dashboard, Automations, Activity Logs, Instagram Account, Settings
  return (
    <DashboardLayout
      account={instagramAccount}
      onDisconnectInstagram={handleDisconnectInstagram}
      onRefreshAccounts={fetchInstagramAccounts}
      onSignOut={handleSignOut}
      userEmail={user.email}
    />
  );
}

export default App;
