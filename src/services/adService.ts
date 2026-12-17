/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SponsorAd, SubscriptionTierType } from '../types';

// Six hours in milliseconds
export const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

const STORAGE_KEY_TIER = 'community_os_user_tier';
const STORAGE_KEY_LAST_AD = 'community_os_last_ad_timestamp';
const STORAGE_KEY_DISMISSED_UNTIL = 'community_os_ad_dismissed_until';

export const SPONSOR_ADS: SponsorAd[] = [
  {
    id: 'ad-cypher-vault',
    sponsorName: 'Cypher Security Hardware',
    tagline: 'Zero-Knowledge Physical Enclave',
    description: 'Hardware-attested FIDO2 & WebAuthn cryptographic keys with air-gapped cold memory protection. Designed for sovereign developers and distributed teams.',
    badge: 'Hardware Attestation',
    ctaText: 'Explore Hardware Keys',
    ctaUrl: 'https://yubico.com',
    imageUrl: '/src/assets/images/sponsor_privacy_tech_1792316599035.jpg',
  },
  {
    id: 'ad-nordic-cloud',
    sponsorName: 'Nordic Clean Compute',
    tagline: '100% Geothermal & Hydro Cloud Instances',
    description: 'Zero-emission European cloud servers powered exclusively by renewable energy grids with strict GDPR and EU Data Sovereign compliance.',
    badge: 'Green Compute',
    ctaText: 'Deploy Green Instances',
    ctaUrl: 'https://hetzner.com',
    imageUrl: '/src/assets/images/sponsor_privacy_tech_1792316599035.jpg',
  },
];

export function getUserTier(): SubscriptionTierType {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_TIER);
    if (saved && ['free', 'individual', 'team_small', 'team_medium', 'enterprise'].includes(saved)) {
      return saved as SubscriptionTierType;
    }
  } catch (e) {
    console.warn('Unable to read tier from localStorage', e);
  }
  return 'free';
}

export function setUserTier(tier: SubscriptionTierType): void {
  try {
    localStorage.setItem(STORAGE_KEY_TIER, tier);
    window.dispatchEvent(new CustomEvent('community_os_tier_changed', { detail: { tier } }));
  } catch (e) {
    console.warn('Unable to persist tier to localStorage', e);
  }
}

export function isTierAdFree(tier: SubscriptionTierType): boolean {
  return tier !== 'free';
}

export function getLastAdTimestamp(): number {
  try {
    const val = localStorage.getItem(STORAGE_KEY_LAST_AD);
    if (val) {
      const num = parseInt(val, 10);
      if (!isNaN(num)) return num;
    }
  } catch (e) {
    console.warn('Error reading last ad timestamp', e);
  }
  return 0;
}

export function getDismissedUntil(): number {
  try {
    const val = localStorage.getItem(STORAGE_KEY_DISMISSED_UNTIL);
    if (val) {
      const num = parseInt(val, 10);
      if (!isNaN(num)) return num;
    }
  } catch (e) {
    console.warn('Error reading ad dismissal timestamp', e);
  }
  return 0;
}

export function shouldShowAd(): boolean {
  const tier = getUserTier();
  if (isTierAdFree(tier)) {
    return false;
  }

  const now = Date.now();
  const dismissedUntil = getDismissedUntil();
  if (now < dismissedUntil) {
    return false;
  }

  const lastAd = getLastAdTimestamp();
  if (!lastAd) {
    // First time visitor or fresh session: show the initial ad
    return true;
  }

  return now - lastAd >= SIX_HOURS_MS;
}

export function recordAdImpression(): void {
  try {
    const now = Date.now();
    localStorage.setItem(STORAGE_KEY_LAST_AD, now.toString());
  } catch (e) {
    console.warn('Error saving ad timestamp', e);
  }
}

export function dismissCurrentAd(): void {
  try {
    const now = Date.now();
    localStorage.setItem(STORAGE_KEY_LAST_AD, now.toString());
    localStorage.setItem(STORAGE_KEY_DISMISSED_UNTIL, (now + SIX_HOURS_MS).toString());
    window.dispatchEvent(new CustomEvent('community_os_ad_dismissed'));
  } catch (e) {
    console.warn('Error recording ad dismissal', e);
  }
}

/**
 * Fast-forwards the clock for testing purposes so that the 6-hour window expires immediately.
 */
export function simulateFastForward6Hours(): void {
  try {
    const simulatedPast = Date.now() - SIX_HOURS_MS - 5000;
    localStorage.setItem(STORAGE_KEY_LAST_AD, simulatedPast.toString());
    localStorage.removeItem(STORAGE_KEY_DISMISSED_UNTIL);
    window.dispatchEvent(new CustomEvent('community_os_ad_status_changed'));
  } catch (e) {
    console.warn('Error simulating 6 hours elapsed', e);
  }
}

export function getNextAdTime(): number {
  const lastAd = getLastAdTimestamp();
  if (!lastAd) return Date.now();
  return lastAd + SIX_HOURS_MS;
}

export function getRemainingTimeFormatted(): string {
  const nextTime = getNextAdTime();
  const now = Date.now();
  const diff = nextTime - now;

  if (diff <= 0) {
    return 'Ad window ready';
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m ${seconds}s`;
}

export function getActiveSponsorAd(): SponsorAd {
  return SPONSOR_ADS[0];
}
