export const roles = ['Owner', 'Administrator', 'Editor', 'Viewer'] as const;
export type Role = typeof roles[number];
export const pages = ['Organisations', 'Account', 'Home', 'Goals', 'Diary', 'Messages', 'Resources', 'Members', 'Acti-Roll', 'Security Vault', 'Comm Guide'] as const;
export type Page = typeof pages[number];

export type Topic = {
  id: string;
  page: Page;
  title: string;
  text: string;
  questions: string[];
  steps?: string[];
  roles?: Role[];
  next?: string;
};
export type Destination = { label: string; page: Page; resourceId?: number };
export type GuideReply = {
  status: 'answered' | 'clarify' | 'unknown';
  id?: string;
  answer: string;
  steps?: string[];
  links: Destination[];
  suggestions: string[];
  role: Role | null;
  engine: 'OmniGuide' | 'Local search';
};
