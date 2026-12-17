import React, { useState, useEffect } from 'react';
import { Community } from '../types';
import {
  MessageSquare,
  Sparkles,
  Bot,
  Kanban,
  FileText,
  BarChart3,
  Heart,
  Lock,
  Briefcase,
  Layers,
  Volume2,
  Video,
  FileBox,
  Compass,
  Tag,
} from 'lucide-react';
import { getUserTier, isTierAdFree } from '../services/adService';

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
  activeCommunity: Community;
  activeChannelId: string;
  onSelectChannel: (channelId: string) => void;
  onOpenPricing?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  activeCommunity,
  activeChannelId,
  onSelectChannel,
  onOpenPricing,
}) => {
  const [currentTier, setCurrentTier] = useState(getUserTier());

  useEffect(() => {
    const handleTierChange = () => setCurrentTier(getUserTier());
    window.addEventListener('community_os_tier_changed', handleTierChange);
    return () => window.removeEventListener('community_os_tier_changed', handleTierChange);
  }, []);
  return (
    <aside className="w-64 shrink-0 bg-slate-950/70 border-r border-slate-800/80 flex flex-col h-[calc(100vh-53px)] overflow-y-auto">
      {/* Community Identity Card */}
      <div className="p-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3 mb-2">
          <img
            src={activeCommunity.avatar}
            alt={activeCommunity.name}
            className="w-10 h-10 rounded-lg object-cover border border-slate-700"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-white truncate">{activeCommunity.name}</h2>
            <p className="text-xs text-slate-400 truncate">{activeCommunity.type}</p>
          </div>
        </div>

        {/* Clean unboxed metadata with separators */}
        <div className="flex items-center gap-2 text-xs text-slate-400 mt-2 font-mono tabular-nums">
          <span>{activeCommunity.membersCount.toLocaleString()} members</span>
          <span aria-hidden="true">·</span>
          <span>{activeCommunity.activeProjects} projects</span>
          <span aria-hidden="true">·</span>
          <span className="text-indigo-400 font-medium">{activeCommunity.privacyLevel}</span>
        </div>
      </div>

      {/* Main Navigation Sections */}
      <div className="flex-1 px-3 py-4 space-y-6 text-xs">
        {/* Core System Navigation */}
        <div>
          <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Primary Modules
          </div>
          <div className="space-y-0.5">
            <button
              onClick={() => onSelectView('workspace')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'workspace'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              <span>Community Workspace</span>
            </button>

            <button
              onClick={() => onSelectView('creator-studio')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'creator-studio'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI Creator Studio (Reels)</span>
            </button>

            <button
              onClick={() => onSelectView('agent-chamber')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'agent-chamber'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Bot className="w-4 h-4 text-cyan-400" />
              <span>11-Agent AI Hub</span>
            </button>

            <button
              onClick={() => onSelectView('productivity')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'productivity'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Kanban className="w-4 h-4 text-emerald-400" />
              <span>Productivity & Kanban</span>
            </button>

            <button
              onClick={() => onSelectView('intelligence')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'intelligence'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-violet-400" />
              <span>Community Intelligence</span>
            </button>

            <button
              onClick={() => onSelectView('wellbeing')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'wellbeing'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Heart className="w-4 h-4 text-rose-400" />
              <span>Wellbeing & Focus Mode</span>
            </button>

            <button
              onClick={() => onSelectView('security')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'security'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Lock className="w-4 h-4 text-teal-400" />
              <span>Security & Crypto Vault</span>
            </button>

            <button
              onClick={() => onSelectView('network')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'network'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Briefcase className="w-4 h-4 text-blue-400" />
              <span>Professional & Bounties</span>
            </button>

            <button
              onClick={() => onSelectView('docs')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'docs'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <FileText className="w-4 h-4 text-slate-300" />
              <span>Master PRD & Architecture</span>
            </button>

            <button
              onClick={() => {
                if (onOpenPricing) onOpenPricing();
                else onSelectView('pricing');
              }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md transition-colors text-left ${
                currentView === 'pricing'
                  ? 'bg-indigo-600/20 text-indigo-200 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Tag className="w-4 h-4 text-amber-400" />
              <span>Pricing & Plans ($15/m & Teams)</span>
            </button>
          </div>
        </div>

        {/* Community Channels Sub-Menu */}
        <div>
          <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Spaces & Channels</span>
            <span className="font-mono text-slate-400">{activeCommunity.channels.length}</span>
          </div>
          <div className="space-y-0.5">
            {activeCommunity.channels.map((ch) => {
              const isActive = currentView === 'workspace' && activeChannelId === ch.id;
              let Icon = MessageSquare;
              if (ch.type === 'announcement') Icon = Compass;
              if (ch.type === 'audio-room') Icon = Volume2;
              if (ch.type === 'video-room') Icon = Video;
              if (ch.type === 'files') Icon = FileBox;
              if (ch.type === 'marketplace') Icon = Briefcase;

              return (
                <button
                  key={ch.id}
                  onClick={() => {
                    onSelectView('workspace');
                    onSelectChannel(ch.id);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md transition-colors text-left ${
                    isActive
                      ? 'bg-slate-800 text-white font-medium'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <Icon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">
                      {ch.type === 'audio-room' || ch.type === 'video-room' ? ch.name : `# ${ch.name}`}
                    </span>
                  </div>
                  {ch.isEncrypted && (
                    <span className="text-[10px] text-teal-400 font-mono shrink-0">E2EE</span>
                  )}
                  {ch.unreadCount && (
                    <span className="text-[10px] text-indigo-400 font-mono tabular-nums shrink-0">
                      +{ch.unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Community Key Goals */}
        <div>
          <div className="px-2 pb-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Shared Goals
          </div>
          <div className="space-y-2">
            {activeCommunity.goals.map((g) => (
              <div key={g.id} className="p-2 rounded-md bg-slate-900/60 border border-slate-800/80">
                <div className="text-xs font-medium text-slate-200 line-clamp-1">{g.title}</div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5 font-mono tabular-nums">
                  <span>{g.progress}% done</span>
                  <span>{g.targetDate}</span>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-indigo-500 h-full rounded-full transition-all"
                    style={{ width: `${g.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sovereign Contributor Status Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
              SO
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-white truncate">Sovereign Builder</div>
              <div className="text-[11px] text-slate-400 truncate">demo@example.org</div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] text-emerald-400 font-mono tabular-nums">89% Create</div>
            <div className="text-[9px] text-slate-400 font-mono">
              {currentTier === 'free' ? '1 ad in 6h' : 'Zero-Ad Space'}
            </div>
          </div>
        </div>

        {/* Current Plan Indicator & Manage CTA */}
        <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[11px]">
          <span className="text-slate-400">
            {currentTier === 'free' && 'Plan: Free (1 ad / 6h)'}
            {currentTier === 'individual' && 'Plan: Individual Pro ($15/m)'}
            {currentTier === 'team_small' && 'Plan: Team (≤6) · $12/head'}
            {currentTier === 'team_medium' && 'Plan: Team (≤10) · $10/head'}
            {currentTier === 'enterprise' && 'Plan: Enterprise Guild'}
          </span>
          <button
            onClick={() => onOpenPricing && onOpenPricing()}
            className="text-indigo-400 hover:text-indigo-300 font-medium underline transition-colors"
          >
            {currentTier === 'free' ? 'Upgrade' : 'Manage'}
          </button>
        </div>
      </div>
    </aside>
  );
};
