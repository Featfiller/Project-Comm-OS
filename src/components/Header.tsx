import React, { useState, useEffect } from 'react';
import { Community } from '../types';
import { ShieldCheck, Moon, Sun, Zap, Sparkles, Database, Flame, LogOut, User as UserIcon } from 'lucide-react';
import { auth, initAuth, googleSignIn, logout } from '../lib/firebase';
import { User } from 'firebase/auth';

interface HeaderProps {
  currentView: string;
  onSelectView: (view: string) => void;
  activeCommunity: Community;
  onSelectCommunity: (community: Community) => void;
  allCommunities: Community[];
  focusModeActive: boolean;
  onToggleFocusMode: () => void;
  onOpenPricing?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onSelectView,
  activeCommunity,
  onSelectCommunity,
  allCommunities,
  focusModeActive,
  onToggleFocusMode,
  onOpenPricing,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    const unsub = initAuth(
      (user) => setCurrentUser(user),
      () => setCurrentUser(null)
    );
    return () => unsub();
  }, []);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    try {
      const res = await googleSignIn();
      setCurrentUser(res.user);
    } catch (err) {
      console.error('Google Sign In Failed:', err);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setCurrentUser(null);
  };
  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-6 py-3.5 flex items-center justify-between">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => onSelectView('workspace')}
          className="text-lg font-bold tracking-tight text-white hover:text-indigo-300 transition-colors whitespace-nowrap focus:outline-none"
        >
          Community OS
        </button>
        <span className="text-xs text-slate-500 hidden sm:inline" aria-hidden="true">·</span>
        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400">
          <span className="text-slate-300 font-medium">{activeCommunity.name}</span>
          <span aria-hidden="true">·</span>
          <span>{activeCommunity.type}</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-400 font-mono tabular-nums">{activeCommunity.creationRatio}% Creation</span>
        </div>
      </div>

      {/* Zone 2: 4-6 clean text navigation links */}
      <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-slate-400">
        <button
          onClick={() => onSelectView('workspace')}
          className={`hover:text-slate-100 transition-colors whitespace-nowrap pb-0.5 ${
            currentView === 'workspace' ? 'text-white border-b border-indigo-400 font-semibold' : ''
          }`}
        >
          Workspace
        </button>
        <button
          onClick={() => onSelectView('creator-studio')}
          className={`hover:text-slate-100 transition-colors whitespace-nowrap pb-0.5 ${
            currentView === 'creator-studio' ? 'text-white border-b border-indigo-400 font-semibold' : ''
          }`}
        >
          Creator Studio
        </button>
        <button
          onClick={() => onSelectView('agent-chamber')}
          className={`hover:text-slate-100 transition-colors whitespace-nowrap pb-0.5 ${
            currentView === 'agent-chamber' ? 'text-white border-b border-indigo-400 font-semibold' : ''
          }`}
        >
          AI Agents
        </button>
        <button
          onClick={() => onSelectView('productivity')}
          className={`hover:text-slate-100 transition-colors whitespace-nowrap pb-0.5 ${
            currentView === 'productivity' ? 'text-white border-b border-indigo-400 font-semibold' : ''
          }`}
        >
          Productivity
        </button>
        <button
          onClick={() => onSelectView('security')}
          className={`hover:text-slate-100 transition-colors whitespace-nowrap pb-0.5 ${
            currentView === 'security' ? 'text-white border-b border-indigo-400 font-semibold' : ''
          }`}
        >
          Security & Vault
        </button>
        <button
          onClick={() => onSelectView('wellbeing')}
          className={`hover:text-slate-100 transition-colors whitespace-nowrap pb-0.5 ${
            currentView === 'wellbeing' ? 'text-white border-b border-indigo-400 font-semibold' : ''
          }`}
        >
          Wellbeing
        </button>
        <button
          onClick={() => onSelectView('docs')}
          className={`hover:text-slate-100 transition-colors whitespace-nowrap pb-0.5 ${
            currentView === 'docs' ? 'text-white border-b border-indigo-400 font-semibold' : ''
          }`}
        >
          Master PRD & Specs
        </button>
        <button
          onClick={() => {
            if (onOpenPricing) onOpenPricing();
            else onSelectView('pricing');
          }}
          className={`hover:text-slate-100 transition-colors whitespace-nowrap pb-0.5 ${
            currentView === 'pricing' ? 'text-white border-b border-indigo-400 font-semibold' : ''
          }`}
        >
          Pricing & Tiers
        </button>
      </nav>

      {/* Zone 3: 1-2 primary actions */}
      <div className="flex items-center gap-3">
        {/* Pricing & Subscription Quick Action */}
        <button
          onClick={() => onOpenPricing && onOpenPricing()}
          className="hidden md:flex px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors items-center gap-1.5 whitespace-nowrap bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 hover:bg-indigo-600/30"
          title="Sovereign Subscription & Pricing"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Plans ($15/m)</span>
        </button>

        {/* Focus Mode Sentry Button */}
        <button
          onClick={onToggleFocusMode}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            focusModeActive
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
              : 'bg-slate-900 text-slate-300 border border-slate-800 hover:text-white hover:bg-slate-800'
          }`}
          title="Toggle Deep Work Focus Mode to suppress distractions"
        >
          <Zap className={`w-3.5 h-3.5 ${focusModeActive ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
          <span className="hidden sm:inline">{focusModeActive ? 'Focus Mode Active' : 'Focus Mode'}</span>
        </button>

        {/* Community Switcher Dropdown */}
        <div className="relative">
          <select
            value={activeCommunity.id}
            onChange={(e) => {
              const selected = allCommunities.find((c) => c.id === e.target.value);
              if (selected) onSelectCommunity(selected);
            }}
            aria-label="Select community workspace"
            className="bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-md px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            {allCommunities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Cloud SQL & Firebase Status Indicator */}
        <div className="hidden xl:flex items-center gap-2 text-[11px] text-slate-400 pl-2 border-l border-slate-800">
          <span className="flex items-center gap-1 text-teal-400 font-mono" title="Connected to Cloud SQL PostgreSQL in europe-west1">
            <Database className="w-3 h-3" />
            <span>europe-west1</span>
          </span>
          <span className="flex items-center gap-1 text-amber-400 font-mono" title="Firebase Firestore & Auth Active">
            <Flame className="w-3 h-3" />
            <span>Firebase</span>
          </span>
        </div>

        {/* Google Authentication Component */}
        {currentUser ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            {currentUser.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt={currentUser.displayName || 'User'}
                className="w-7 h-7 rounded-full border border-indigo-400 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-indigo-900 border border-indigo-400 flex items-center justify-center text-xs font-bold text-white">
                {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : 'U'}
              </div>
            )}
            <div className="hidden lg:block text-left text-xs">
              <div className="text-white font-medium truncate max-w-[110px]">
                {currentUser.displayName || currentUser.email?.split('@')[0]}
              </div>
              <div className="text-[10px] text-emerald-400 font-mono">Synced to SQL</div>
            </div>
            <button
              onClick={handleSignOut}
              className="p-1.5 text-slate-400 hover:text-rose-400 rounded transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleSignIn}
            disabled={isSigningIn}
            className="flex items-center gap-2 px-3 py-1.5 bg-white text-slate-900 hover:bg-slate-100 rounded-md text-xs font-medium transition-all shadow-sm"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              <path fill="none" d="M0 0h48v48H0z"></path>
            </svg>
            <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>
        )}
      </div>
    </header>
  );
};
