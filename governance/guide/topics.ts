import { access } from './access.ts';
import { activity } from './activity.ts';
import { basics } from './basics.ts';
import { createIndex, normalize } from './engine.ts';
import type { Page, Role, Topic } from './schema.ts';

export const topics = [...basics, ...activity, ...access];
const introPages = new Set<Page>(['Comm Guide', 'Account', 'Organisations']);
export function visibleTopics(role: Role | null) {
  return topics.filter(t => role ? !t.roles || t.roles.includes(role) : introPages.has(t.page));
}

const homeTopic: Record<Page,string> = {
  Organisations: 'join', Account: 'profile', Home: 'home', Goals: 'personal-goal', Diary: 'diary',
  Messages: 'room', Resources: 'resource-find', Members: 'members', 'Acti-Roll': 'acti-roll',
  'Security Vault': 'vault', 'Comm Guide': 'guide'
};

// These are the app's own names and common shorthand. The article, steps and
// destination always come from an approved record for the current audience.
const intents: [RegExp, string][] = [
  [/^(?:hello|hi|help|hey|start|getting started|community os|comm os|onboarding)$/, 'start'],
  [/^(?:omni ?guide|comm guide|help menu)$/, 'guide'],
  [/^(?:what (?:does|is)|tell me about) (?:comm|community) os(?: do)?$/, 'start'],
  [/\b(?:join|accept|decline)\b.*\b(?:organi[sz]ation|group|communit\w*|invit\w*)\b|\b(?:my invites|invited me)\b/, 'join'],
  [/\b(?:start|create|set up|form|make)\b.*\b(?:organi[sz]ation|club|community|group|workspace|team)$/, 'create-org'],
  [/^(?:invite|invitations?|add member|invite (?:a )?(?:member|user|someone))$/, 'invite'],
  [/\b(?:duplicate|already pending|invitation failed)\b/, 'invite-error'],
  [/\b(?:cancel|withdraw|resend|pending)\b.*\binvit\w*\b/, 'pending'],
  [/\b(?:invite|invte|add)\b (?:a |an |my |more |new )*(?:users?|members?|membr|friend|someone|people|teammates?)\b/, 'invite'],
  [/\b(?:transfer ownership|(?:change|replace) (?:the )?owner|owner transfer|succession)\b/, 'ownership'],
  [/\b(?:change|update|edit|switch)\b.*\b(?:roles?|permissions?)\b/, 'role-change'],
  [/\b(?:switch|change)\b.*\b(?:organi[sz]ation|community|team|workspace)\b/, 'switch'],
  [/\b(?:share|release|publish)\b.*\b(?:reviews?|recap|report|actiroll)\b/, 'report-sharing'],
  [/\b(?:delete|edit|undo|unsend|erase|attach)\b.*\b(?:messages?|dms?|chats?)\b/, 'message-limits'],
  [/\b(?:upload|attach|delete|restore)\b.*\b(?:files?|documents?|pdfs?|resources?|spreadsheets?|photos?)\b/, 'resource-limits'],
  [/\b(?:share|send|give access to)\b.*\b(?:resources?|files?|notes?|docs?|documents?)\b/, 'share'],
  [/\b(?:shared with me|shared by others)\b/, 'resource-find'],
  [/\b(?:who (?:has )?(?:opened|changed|viewed|read|edited)|denied access|denied actions)\b/, 'audit-filter'],
  [/^(?:what does actiroll do|how does actiroll work|explain actiroll)$/, 'acti-roll'],
  [/^(?:act[iy]roll|recap|story|annual report|monthly report|review our month)$/, 'acti-roll'],
  [/^(?:analytics|charts|explore analytics)$/, 'analytics'],
  [/^(?:goals?|personal goals?|my activity|planner|plan a goal)$/, 'personal-goal'],
  [/\b(?:check|create|set|add|see|track)\b (?:my |a |new |personal )*goals?(?: for me)?$/, 'personal-goal'],
  [/\b(?:goals?|targets?)\b.*\b(?:hidden|invisible|missing)\b/, 'missing-goals'],
  [/^(?:diary|journal|reflection)$/, 'diary'],
  [/^(?:chat|messages?|room|group chat|common room)$/, 'room'],
  [/\bsend (?:a |the )?(?:group |room )?message$/, 'room'],
  [/^(?:(?:how (?:do i|can i|to) )?send (?:a )?)?(?:dms?|private (?:messages?|chat)|direct messages?)$/, 'direct-message'],
  [/^(?:resources?|documents?|notes?)$/, 'resource-find'],
  [/^(?:security|vault|security vault|audit|audit log|history)$/, 'vault'],
  [/\b(?:csv|export audit|download audit)\b/, 'audit-export'],
  [/^(?:members?|team|people)$/, 'members'],
  [/^(?:dark mode|light mode|appearance|theme|font|text size)$/, 'appearance'],
  [/^(?:profile|account|settings)$/, 'profile'],
  [/\b(?:mfa|2fa|two factor|passkey|forgot my password)\b/, 'password'],
  [/\b(?:canva|video calls?|conference calls?|audio calls?|voice calls?|google drive|marketplace)\b/, 'limits']
];

function build(role: Role | null) {
  const list = visibleTopics(role);
  const index = createIndex(list);
  const byId = new Map(list.map(t => [t.id,t]));
  const labels = new Map(list.flatMap(t => [t.title, ...t.questions].map(q => [normalize(q),t] as const)));
  const alternative: Record<string,string> = {
    invite:'invite-help', pending:'pending-help', share:'share-help', 'role-change':'role-help',
    'resource-create':'resource-create-help', 'resource-edit':'resource-edit-help',
    vault:'vault-help', 'audit-filter':'vault-help', 'audit-export':'vault-help'
  };
  const resolve = (id: string) => byId.get(id) ?? byId.get(alternative[id]);
  const related = (t: Topic) => {
    const next = t.next && resolve(t.next);
    return [...new Set([...(next ? [next] : []), ...list.filter(other => other.page === t.page)])]
      .filter(other => other !== t).slice(0,3).map(other => other.questions[0]);
  };
  function match(question: string, previousId?: string, page?: Page): {topic?:Topic; suggestions:string[]} {
    const phrase = normalize(question);
    const previous = previousId ? byId.get(previousId) : undefined;
    let target = labels.get(phrase);
    if (!target && previous && /^(?:whats next|what next|next|then what|what do i do next|what happens next)$/.test(phrase)) {
      if (!previous.next || !resolve(previous.next)) return {suggestions: related(previous)};
      target = resolve(previous.next);
    }
    if (!target && previous && /^(?:again|repeat|repeat that|steps|show me the steps|where is that|tell me more)$/.test(phrase)) {
      target = previous;
    }
    if (!target && page && /^(?:what can i do here|help me here|explain this (?:screen|page)|help with this page)$/.test(phrase)) {
      target = resolve(homeTopic[page]);
    }
    if (!target) {
      const rule = intents.find(([re]) => re.test(phrase));
      if (rule) target = resolve(rule[1]);
    }
    if (!target && !role && /\b(?:members?|invite|goals?|diary|messages?|resources?|vault|actiroll|dashboard)\b/.test(phrase)) {
      target = resolve('start');
    }
    if (!target && /^(?:share|how do i share|what can i share)$/.test(phrase) && role) {
      return {suggestions: [resolve('share')!, resolve('report-sharing')!].map(t => t.questions[0])};
    }
    const result = index(target?.questions[0] ?? question, role ?? 'Starter', previous?.id);
    const topic = result.id && byId.get(result.id);
    if (!topic) return {suggestions: result.suggestions};
    return {topic, suggestions: related(topic)};
  }
  return {match, list};
}

// Only static, reviewed instructions are cached. No account or community data.
const indexes = new Map<Role | null, ReturnType<typeof build>>();
export function topicsFor(role: Role | null) {
  if (!indexes.has(role)) indexes.set(role, build(role));
  return indexes.get(role)!;
}
