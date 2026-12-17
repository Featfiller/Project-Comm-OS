export type CommunityType = 
  | 'Campus & University'
  | 'Tech Startup'
  | 'Enterprise & Corporation'
  | 'Creator Collective'
  | 'Global NGO'
  | 'Diaspora & Cultural'
  | 'Research Lab'
  | 'Sports & Adventure';

export interface Community {
  id: string;
  name: string;
  type: CommunityType;
  tagline: string;
  avatar: string;
  banner: string;
  membersCount: number;
  activeProjects: number;
  creationRatio: number; // e.g. 88 (88% creation vs 12% consumption)
  verified: boolean;
  privacyLevel: 'Public' | 'Private' | 'Encrypted & Invite-Only';
  channels: Channel[];
  goals: CommunityGoal[];
}

export interface Channel {
  id: string;
  name: string;
  type: 'announcement' | 'discussion' | 'forum' | 'audio-room' | 'video-room' | 'files' | 'marketplace';
  unreadCount?: number;
  isEncrypted?: boolean;
}

export interface CommunityGoal {
  id: string;
  title: string;
  progress: number;
  targetDate: string;
  owner: string;
}

export interface Post {
  id: string;
  author: {
    name: string;
    role: string;
    avatar: string;
    verified: boolean;
  };
  timestamp: string;
  content: string;
  type: 'text' | 'carousel' | 'reel' | 'announcement' | 'poll';
  tags: string[];
  likes: number;
  commentsCount: number;
  isEncrypted?: boolean;
  encryptedPayload?: {
    iv: string;
    ciphertext: string;
    algo: string;
    sha256Plaintext: string;
    sha256Ciphertext: string;
  };
  disappearingIn?: string;
  disappearingSecondsRemaining?: number;
  pollOptions?: { label: string; votes: number }[];
  mediaUrl?: string;
  driveAttachment?: {
    id: string;
    name: string;
    mimeType: string;
    url: string;
    iconUrl?: string;
  };
}

export interface ReelSlide {
  slideNumber: number;
  headline: string;
  caption: string;
  narrationLine: string;
  visualDescription: string;
  transition: string;
  durationSeconds: number;
  colorTheme: string;
  translationPreview: string;
}

export interface GeneratedReel {
  title: string;
  theme: string;
  soundtrack: {
    genre: string;
    bpm: number;
    mood: string;
    instrumentation: string;
    generatedAudioPrompt: string;
  };
  lyrics: string;
  voiceNarration: {
    style: string;
    pacing: string;
    language: string;
    fullScript: string;
  };
  slides: ReelSlide[];
  translations: {
    spanish: string;
    french: string;
    japanese: string;
    arabic: string;
  };
}

export interface AIAgent {
  id: string;
  name: string;
  role: string;
  iconName: string;
  specialty: string;
  status: 'Ready' | 'Collaborating' | 'Synthesizing';
  promptPlaceholder: string;
  systemSummary: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  assignee: string;
  status: 'Backlog' | 'In Progress' | 'Peer Review' | 'Shipped';
  priority: 'High' | 'Medium' | 'Low';
  milestone: string;
  dueDate: string;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  category: string;
  author: string;
  lastUpdated: string;
  summary: string;
  tags: string[];
  citationsCount: number;
}

export interface SecurityAuditEntry {
  id: string;
  timestamp: string;
  action: string;
  principal: string;
  ipHash: string;
  status: 'Verified' | 'Flagged' | 'Encrypted';
  protocol: string;
}

export interface WellbeingMetric {
  date: string;
  creationHours: number;
  consumptionHours: number;
  deepWorkMinutes: number;
  burnoutRisk: 'Low' | 'Moderate' | 'Elevated';
}

export type SubscriptionTierType = 'free' | 'individual' | 'team_small' | 'team_medium' | 'enterprise';

export interface SponsorAd {
  id: string;
  sponsorName: string;
  tagline: string;
  description: string;
  badge: string;
  ctaText: string;
  ctaUrl: string;
  imageUrl?: string;
}

