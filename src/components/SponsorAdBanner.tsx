/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  shouldShowAd,
  dismissCurrentAd,
  getActiveSponsorAd,
  getRemainingTimeFormatted,
  simulateFastForward6Hours,
  getUserTier,
  isTierAdFree,
  recordAdImpression,
} from '../services/adService';
import { ExternalLink, X, Zap, Shield, Sparkles } from 'lucide-react';

interface SponsorAdBannerProps {
  onOpenPricing: () => void;
  variant?: 'workspace' | 'compact';
}

export const SponsorAdBanner: React.FC<SponsorAdBannerProps> = ({
  onOpenPricing,
  variant = 'workspace',
}) => {
  const [visible, setVisible] = useState<boolean>(false);
  const [remainingTime, setRemainingTime] = useState<string>('');
  const [currentTier, setCurrentTier] = useState(getUserTier());
  const ad = getActiveSponsorAd();

  const checkStatus = () => {
    const tier = getUserTier();
    setCurrentTier(tier);
    if (isTierAdFree(tier)) {
      setVisible(false);
      return;
    }
    const show = shouldShowAd();
    setVisible(show);
    setRemainingTime(getRemainingTimeFormatted());
    if (show) {
      recordAdImpression();
    }
  };

  useEffect(() => {
    checkStatus();

    const handleTierChange = () => checkStatus();
    const handleDismissed = () => {
      setVisible(false);
      setRemainingTime(getRemainingTimeFormatted());
    };
    const handleStatusChange = () => checkStatus();

    window.addEventListener('community_os_tier_changed', handleTierChange);
    window.addEventListener('community_os_ad_dismissed', handleDismissed);
    window.addEventListener('community_os_ad_status_changed', handleStatusChange);

    const interval = setInterval(() => {
      setRemainingTime(getRemainingTimeFormatted());
    }, 1000);

    return () => {
      window.removeEventListener('community_os_tier_changed', handleTierChange);
      window.removeEventListener('community_os_ad_dismissed', handleDismissed);
      window.removeEventListener('community_os_ad_status_changed', handleStatusChange);
      clearInterval(interval);
    };
  }, []);

  const handleDismiss = () => {
    dismissCurrentAd();
    setVisible(false);
  };

  const handleSimulate6Hours = () => {
    simulateFastForward6Hours();
    checkStatus();
  };

  // If user is on an ad-free tier, do not render ads
  if (isTierAdFree(currentTier)) {
    return null;
  }

  // If an ad is currently not due according to the 6-hour rule, render a quiet cadence status bar
  if (!visible) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg px-4 py-2.5 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="text-slate-300 font-medium">Free Tier Cadence</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>1 respectful ad every 6 hours</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-mono tabular-nums text-indigo-400">Next ad in {remainingTime}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSimulate6Hours}
            className="text-[11px] text-slate-400 hover:text-white underline decoration-slate-600 transition-colors"
            title="Fast-forward local timer by 6 hours to test ad delivery"
          >
            ⚡ Test 6h Cadence
          </button>
          <button
            onClick={onOpenPricing}
            className="text-xs text-indigo-300 hover:text-white font-medium transition-colors"
          >
            Go Ad-Free ($15/m)
          </button>
        </div>
      </div>
    );
  }

  // Active Ad Card (1 in 6 hours)
  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-xl p-4 sm:p-5 transition-all relative overflow-hidden">
      {/* Top Cadence Label Bar */}
      <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-slate-800/80 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          <span className="text-amber-400 font-medium">Sponsor Spotlight</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>Free Tier Cadence (1 ad every 6 hours)</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-mono tabular-nums text-slate-400">Next ad in 6h once dismissed</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDismiss}
            className="px-2.5 py-1 text-xs text-slate-400 hover:text-white rounded border border-slate-800 hover:bg-slate-800 transition-colors flex items-center gap-1"
            title="Dismiss ad for 6 hours"
          >
            <X className="w-3.5 h-3.5" />
            <span>Dismiss (6h)</span>
          </button>
        </div>
      </div>

      {/* Main Sponsor Content */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {ad.imageUrl && (
          <div className="md:col-span-4 rounded-lg overflow-hidden border border-slate-800 bg-slate-950 aspect-[16/9] relative">
            <img
              src={ad.imageUrl}
              alt={ad.sponsorName}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur text-[10px] text-emerald-400 font-mono rounded">
              Verified Partner
            </div>
          </div>
        )}

        <div className={`${ad.imageUrl ? 'md:col-span-8' : 'md:col-span-12'} space-y-2`}>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="text-white font-semibold text-sm">{ad.sponsorName}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-indigo-300">{ad.tagline}</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
            {ad.description}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href={ad.ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <span>{ad.ctaText}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={onOpenPricing}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 border border-slate-700"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Remove Ads · Individual $15/m or Teams $12/head</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
