/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  getUserTier,
  setUserTier,
  SIX_HOURS_MS,
  simulateFastForward6Hours,
} from '../services/adService';
import { SubscriptionTierType } from '../types';
import {
  Check,
  X,
  Sparkles,
  Users,
  ShieldCheck,
  Zap,
  ArrowRight,
  Calculator,
  Sliders,
  HelpCircle,
} from 'lucide-react';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTier?: (tier: SubscriptionTierType) => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  onSelectTier,
}) => {
  const [activeTier, setActiveTier] = useState<SubscriptionTierType>(getUserTier());
  const [teamMembers, setTeamMembers] = useState<number>(4);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  // Calculate pricing for interactive team seat calculator
  const calculateTeamPricing = (members: number) => {
    if (members <= 1) {
      return { ratePerHead: 15, total: 15, tierLabel: 'Individual Pro', tierKey: 'individual' as SubscriptionTierType };
    } else if (members <= 6) {
      return { ratePerHead: 12, total: members * 12, tierLabel: 'Team (≤ 6 Members)', tierKey: 'team_small' as SubscriptionTierType };
    } else if (members <= 10) {
      return { ratePerHead: 10, total: members * 10, tierLabel: 'Team (7–10 Members)', tierKey: 'team_medium' as SubscriptionTierType };
    } else {
      return { ratePerHead: 8, total: members * 8, tierLabel: 'Enterprise Guild (11+)', tierKey: 'enterprise' as SubscriptionTierType };
    }
  };

  const calculated = calculateTeamPricing(teamMembers);

  const handleApplyPlan = (tier: SubscriptionTierType, planName: string) => {
    setUserTier(tier);
    setActiveTier(tier);
    if (onSelectTier) onSelectTier(tier);
    setSuccessMessage(`Switched to ${planName}. Settings updated.`);
    setTimeout(() => {
      setSuccessMessage(null);
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-6xl bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>Sovereign Subscription & Transparent Pricing</span>
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
              <span>Zero surveillance advertising</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Free tier supported by 1 ad every 6 hours</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Ad-free upgrades starting at $15/m</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
            aria-label="Close pricing window"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Alert Banner */}
        {successMessage && (
          <div className="bg-emerald-950/60 border-b border-emerald-800/50 px-6 py-3 text-xs text-emerald-300 flex items-center justify-between">
            <span className="font-medium">{successMessage}</span>
            <button onClick={() => setSuccessMessage(null)} className="text-emerald-400 hover:text-white">
              Dismiss
            </button>
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-8 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Main 4-Tier Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Free Sovereign Tier */}
            <div className={`rounded-xl border p-5 flex flex-col justify-between transition-all ${
              activeTier === 'free'
                ? 'bg-slate-900/90 border-indigo-500/80 shadow-lg'
                : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
            }`}>
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Community Essential
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">Free Tier</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    For individuals and public contributors learning and building openly.
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/80">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white font-mono tabular-nums">$0</span>
                    <span className="text-xs text-slate-400">/ forever</span>
                  </div>
                  {/* Cadence callout */}
                  <div className="text-xs text-amber-400 font-medium mt-1.5 flex items-center gap-1.5">
                    <span>Includes 1 ad in 6 hours</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-300 pt-3 border-t border-slate-800/80">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>1 non-intrusive sponsor ad every 6 hours</strong></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Unlimited public community channels</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>10 GB zero-knowledge encrypted vault</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>10 AI agent calls / day</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Focus mode & basic wellbeing sentry</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => handleApplyPlan('free', 'Free Tier')}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                    activeTier === 'free'
                      ? 'bg-slate-800 text-indigo-300 border border-indigo-500/40 cursor-default'
                      : 'bg-slate-800 hover:bg-slate-700 text-white'
                  }`}
                >
                  {activeTier === 'free' ? 'Current Active Plan' : 'Select Free Tier'}
                </button>
              </div>
            </div>

            {/* 2. Individual Pro Tier */}
            <div className={`rounded-xl border p-5 flex flex-col justify-between transition-all relative ${
              activeTier === 'individual'
                ? 'bg-slate-900/90 border-indigo-500/80 shadow-lg'
                : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
            }`}>
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                    Sovereign Creator
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">Individual Pro</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    For solo creators, researchers, and engineers demanding flow state.
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/80">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white font-mono tabular-nums">$15</span>
                    <span className="text-xs text-slate-400">/ m</span>
                  </div>
                  <div className="text-xs text-emerald-400 font-medium mt-1.5 flex items-center gap-1.5">
                    <span>100% Zero Ads Guaranteed</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-300 pt-3 border-t border-slate-800/80">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span><strong>100% Ad-Free (Zero ads)</strong></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>Unlimited AI Agent runs & Creator Studio reels</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>250 GB zero-knowledge encrypted vault</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>E2EE Signal Double Ratchet audio & video</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>Google Picker & Drive deep sync</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => handleApplyPlan('individual', 'Individual Pro ($15/m)')}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                    activeTier === 'individual'
                      ? 'bg-indigo-600/30 text-indigo-200 border border-indigo-500/60 cursor-default'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm'
                  }`}
                >
                  {activeTier === 'individual' ? 'Current Active Plan' : 'Upgrade to Individual ($15/m)'}
                </button>
              </div>
            </div>

            {/* 3. Teams of 6 and below Tier */}
            <div className={`rounded-xl border p-5 flex flex-col justify-between transition-all ${
              activeTier === 'team_small'
                ? 'bg-slate-900/90 border-indigo-500/80 shadow-lg'
                : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
            }`}>
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-teal-400 uppercase tracking-wider">
                    Core Collaboration
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">Team (≤ 6 Members)</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    For small working groups, agile labs, and boutique studios.
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/80">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white font-mono tabular-nums">$12</span>
                    <span className="text-xs text-slate-400">per head / m</span>
                  </div>
                  <div className="text-xs text-teal-400 font-medium mt-1.5 flex items-center gap-1.5">
                    <span>Teams of 6 and below</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-300 pt-3 border-t border-slate-800/80">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span><strong>100% Ad-Free for all 6 team seats</strong></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>Shared community workspaces & Drive vaults</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>Kanban project boards & milestone velocity</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>Unified single-invoice billing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>Priority cryptographic key rotation</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => handleApplyPlan('team_small', 'Team (≤6 Members - $12/head)')}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                    activeTier === 'team_small'
                      ? 'bg-teal-600/30 text-teal-200 border border-teal-500/60 cursor-default'
                      : 'bg-teal-600 hover:bg-teal-500 text-white shadow-sm'
                  }`}
                >
                  {activeTier === 'team_small' ? 'Current Active Plan' : 'Select Team ≤6 ($12/head)'}
                </button>
              </div>
            </div>

            {/* 4. Teams of 10 and below Tier */}
            <div className={`rounded-xl border p-5 flex flex-col justify-between transition-all ${
              activeTier === 'team_medium'
                ? 'bg-slate-900/90 border-indigo-500/80 shadow-lg'
                : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
            }`}>
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                    Scale & Governance
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">Team (≤ 10 Members)</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    For growing collectives, departments, and established guilds.
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/80">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white font-mono tabular-nums">$10</span>
                    <span className="text-xs text-slate-400">per head / m</span>
                  </div>
                  <div className="text-xs text-emerald-400 font-medium mt-1.5 flex items-center gap-1.5">
                    <span>10 members and below rate</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-300 pt-3 border-t border-slate-800/80">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>100% Ad-Free for up to 10 members</strong></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Cloud SQL PostgreSQL compliance audit logs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Role-Based Access Control (RBAC)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Centralized admin console & seat manager</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Multi-channel compliance retention</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => handleApplyPlan('team_medium', 'Team (≤10 Members - $10/head)')}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                    activeTier === 'team_medium'
                      ? 'bg-emerald-600/30 text-emerald-200 border border-emerald-500/60 cursor-default'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                  }`}
                >
                  {activeTier === 'team_medium' ? 'Current Active Plan' : 'Select Team ≤10 ($10/head)'}
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Team Headcount Calculator */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-indigo-400" />
                  <span>Interactive Headcount & Cost Calculator</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Slide or enter member count to see the tiered rate applied in real-time.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">Team Size:</span>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={teamMembers}
                  onChange={(e) => setTeamMembers(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 bg-slate-950 border border-slate-700 rounded-md px-2 py-1 text-sm font-mono text-white text-center focus:outline-none focus:border-indigo-500"
                />
                <span className="text-xs text-slate-400">members</span>
              </div>
            </div>

            {/* Slider */}
            <div className="space-y-2">
              <input
                type="range"
                min="1"
                max="20"
                value={teamMembers}
                onChange={(e) => setTeamMembers(parseInt(e.target.value))}
                className="w-full accent-indigo-500 bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>1 member ($15/m)</span>
                <span>6 members ($12/head)</span>
                <span>10 members ($10/head)</span>
                <span>15+ members ($8/head)</span>
              </div>
            </div>

            {/* Real-time Calculation Breakdown Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-slate-950/80 border border-slate-800">
              <div>
                <div className="text-[11px] text-slate-400">Calculated Plan</div>
                <div className="text-sm font-bold text-indigo-300 mt-0.5">{calculated.tierLabel}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Rate Per Head</div>
                <div className="text-sm font-bold text-white font-mono tabular-nums mt-0.5">
                  ${calculated.ratePerHead} <span className="text-xs font-normal text-slate-400">/ user / mo</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Total Monthly Investment</div>
                <div className="text-base font-extrabold text-emerald-400 font-mono tabular-nums mt-0.5">
                  ${calculated.total} <span className="text-xs font-normal text-slate-400">/ month</span>
                </div>
              </div>
              <div className="flex items-center sm:justify-end">
                <button
                  onClick={() => handleApplyPlan(calculated.tierKey, `${calculated.tierLabel} (${teamMembers} members)`)}
                  className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-xs font-medium transition-colors shadow-sm"
                >
                  Activate for {teamMembers} Seat{teamMembers > 1 ? 's' : ''}
                </button>
              </div>
            </div>
          </div>

          {/* Transparent Policy Summary */}
          <div className="border-t border-slate-800/80 pt-6">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
              Monetization Covenant & Ad Policy
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-400">
              <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800/60">
                <div className="font-semibold text-slate-200 mb-1">1. Respectful 6-Hour Cadence</div>
                <p>Free tier users receive at most one privacy-audited sponsor ad every 6 hours. Zero popups, zero video takeovers.</p>
              </div>
              <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800/60">
                <div className="font-semibold text-slate-200 mb-1">2. Zero Tracking Cookies</div>
                <p>We never track browsing behavior, sell demographic profiles, or execute third-party ad surveillance pixels.</p>
              </div>
              <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800/60">
                <div className="font-semibold text-slate-200 mb-1">3. Team Economy Scaling</div>
                <p>Teams scale fairly: $12 per head for teams up to 6, and $10 per head for teams up to 10 members.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
