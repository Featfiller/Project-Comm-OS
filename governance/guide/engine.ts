import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { Topic } from './schema.ts';

type Article = Omit<Topic, 'roles'> & { url: string; roles: string[] };
type Result = { id?: string; status: 'answered' | 'clarify' | 'unknown'; suggestions: string[] };
type Search = { ask(question: string, context: { roles: string[]; previousId?: string }): Result };
type Factory = new (articles: Article[], options: {synonyms: Record<string, string[]>}) => Search;

// Read only the pinned, dependency-free entry. Never load an arbitrary sibling package,
// execute a setup hook, or expose the module in the browser bundle.
async function loadPlugin(): Promise<Factory | undefined> {
  const digest = 'd64ff243d7fd772d91a512523860dfc6c47259fe6602fb1fe88678733765f6c2';
  for (const path of ['../../.omniguide/engine.mjs', '../../../Project-OmniGuide/src/engine.js']) {
    let source: string;
    try {
      source = readFileSync(new URL(path, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue;
      throw error;
    }
    if (createHash('sha256').update(source).digest('hex') !== digest) {
      console.warn('Unrecognised OmniGuide version. Skipping this module.');
      continue;
    }
    const module = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
    return module.OmniGuide;
  }
}

const Plugin = process.env.COMM_GUIDE_SEARCH === 'local' ? undefined : await loadPlugin();
export const engine = Plugin ? 'OmniGuide' : 'Local search';
const synonyms: Record<string, string[]> = {
  organisation: ['organization','org','community','group','team'],
  member: ['members','teammate','people','users'], administrator: ['admin','admins','administrators'],
  resource: ['resources','documents','document','file','files','notes','note'],
  goal: ['goals','targets','target','objective','objectives'], add: ['create','new','make'],
  diary: ['journal','reflection'], messages: ['messages','message','chat','chats'],
  dm: ['dms','direct'], invite: ['invitation','invites','invitations','invitee'],
  withdraw: ['cancel','cancelled'], audit: ['history','log','logs'],
  edit: ['change','update','modify'], allow: ['allowed','permitted'],
  personal: ['individual','own'], annual: ['yearly'], share: ['sharing','grant'],
  appearance: ['theme','style'], permissions: ['permission','rights'],
  report: ['recap','reports','summary'], delete: ['remove','erase']
};
const alias = new Map(Object.entries(synonyms).flatMap(([key, values]) => values.map(v => [v,key] as const)));
const ignore = new Set('a about an are can could did do does for from have help how i in is it me my of on one or our please the this to we what when where which who why with would you'.split(' '));
export function normalize(q: string) {
  return q.toLowerCase().replace(/[’']/g,'').replace(/acti[ -]?roll/g,'actiroll')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function keywords(text: string) {
  return new Set(normalize(text).split(' ').filter(t => t && !ignore.has(t)).map(t => alias.get(t) ?? t));
}

// Public checkouts without the optional engine can still search reviewed questions.
// Input to both matchers is pre-filtered by current role, never by client claims.
export function createIndex(topics: Topic[]) {
  const records = topics.map(t => ({...t, roles: t.roles ?? ['public'], url: '/#' + encodeURIComponent(t.page)}));
  const guide = Plugin && new Plugin(records, {synonyms});
  const labels = topics.flatMap(t => [t.title, ...t.questions].map(value =>
    ({topic: t, phrase: normalize(value), keys: keywords(value)})));
  return (question: string, role: string, previousId?: string): Result => {
    if (guide) return guide.ask(question, {roles: [role], previousId});
    const phrase = normalize(question);
    const exact = labels.find(l => l.phrase === phrase);
    if (exact) return {status: 'answered', id: exact.topic.id, suggestions: []};
    const words = keywords(question);
    const scores = new Map<Topic,number>();
    for (const {topic, keys} of labels) {
      const hits = [...words].filter(word => keys.has(word)).length;
      if (!hits || hits < words.size / 2) continue;
      const score = 2 * hits / (words.size + keys.size);
      if (score >= 0.48 && score > (scores.get(topic) ?? 0)) scores.set(topic,score);
    }
    const ranked = [...scores].sort((a,b) => b[1] - a[1]);
    if (!ranked.length) return {status: 'unknown', suggestions: []};
    const close = ranked.filter(r => ranked[0][1] - r[1] < 0.07);
    if (close.length > 1) return {status: 'clarify', suggestions: close.slice(0,3).map(([t]) => t.questions[0])};
    return {status: 'answered', id: ranked[0][0].id, suggestions: []};
  };
}
