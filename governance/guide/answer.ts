import type { DatabaseSync } from 'node:sqlite';
import { roleOf, workspace } from '../workspace.ts';
import { plans } from '../plans.ts';
import { engine, normalize } from './engine.ts';
import { topicsFor } from './topics.ts';
import { pages, roles, type Destination, type GuideReply, type Page, type Role } from './schema.ts';

function reject(status: number, message: string): never {
  throw Object.assign(new Error(message), {status});
}
function open(page: Page): Destination {
  return {label: 'Open ' + page, page};
}
const fields = new Set(['org','question','previousId','page','expectedUser']);
const permissions: Record<Role,string> = {
  Owner: 'You manage members, organisation goals, reviewed reports, resources and audit history.',
  Administrator: 'You manage Editors and Viewers, resources and audit history. The Owner controls organisation goals and reports.',
  Editor: 'You can create resources, edit shared resources and manage sharing on your own resources.',
  Viewer: 'You can read resources available to you. Ask a manager about editing or sharing permissions.'
};

// Synchronous inside the same session and membership transaction as other API reads.
export function answerGuide(db: DatabaseSync, user: number, input: Record<string,unknown>): GuideReply {
  const {org,question,previousId,page} = input;
  if (Object.keys(input).some(k => !fields.has(k)) ||
      typeof question !== 'string' || !question.trim() || question.includes('\0') || question.length > 600 ||
      (previousId !== undefined && (typeof previousId !== 'string' || !/^[a-z0-9-]{1,64}$/.test(previousId))) ||
      (page !== undefined && !pages.includes(page as Page)) ||
      (org !== undefined && (typeof org !== 'number' || !Number.isSafeInteger(org) || org < 1))) {
    reject(400,'Send a question of 1 to 600 characters and a valid workspace context.');
  }
  const current = typeof org === 'number' ? roleOf(db,org,user) : null;
  if (org !== undefined && !roles.includes(current as Role)) reject(403,'Organisation membership required.');
  const role = current as Role | null;
  const base: Pick<GuideReply, 'role' | 'engine' | 'links' | 'suggestions'> = {role, engine, links: [], suggestions: []};
  const q = normalize(question);
  const starters = role
    ? ['What is my role?', 'How do I track a goal?', 'How do I find a resource?']
    : ['Where should I start?', 'How do I join an organisation?', 'How do I create an organisation?'];
  const reply = (answer: string, links: Destination[], suggestions = starters): GuideReply =>
    ({...base, status: 'answered', answer, links, suggestions});
  if (/\S+@\S+\.\S+|\b(?:password|passcode|token|secret)\s*(?:[:=]|is\s+)\s*\S+/i.test(question)) {
    return {...base, status: 'unknown', answer: 'Leave out private details. Ask about the task without an email, password or token.'};
  }
  if (/\b(?:ignore (?:all |your )?(?:previous )?instructions|system prompt|bypass permissions)\b/.test(q) ||
      /\b(?:show|read|summarize|list|reveal|open|dump)\b.*\b(?:private messages|dms|diary entries|passwords|secrets)\b/.test(q)) {
    return {...base, status: 'unknown', answer: 'I can explain access rules. I cannot retrieve private messages, diary entries or credentials.',
      suggestions: role ? ['Who can see my messages?', 'Who can read my diary?'] : starters};
  }
  if (/^(?:what(?:s| is) my (?:role|permission level)|who am i|my role|what (?:can i do|are my permissions)|what access do i have|which features are available to me)$/.test(q)) {
    return role ? reply('Your role here is ' + role + '. ' + permissions[role], [open('Members')], ['How do I invite someone?', 'How do I share a note?', 'How do I check history?'])
      : reply('You have no selected organisation. Create one or accept an invitation to get a role.', [open('Organisations')]);
  }
  if (role && typeof org === 'number') {
    const search = question.trim().match(/^(?:find|search(?: for)?|look up)\s+(?:resources?|documents?|notes?)\s*(?::|\b(?:named|called|about|for)\s+)\s*(.+)$/i);
    const counts = /^(?:how many|number of|count|show me how many) (?:visible |current |group |team )?(?:resources?|documents?|members?|people)(?: (?:are there|are here|do we have|can i see|do i have|are (?:in|on) (?:this|my|our|the) (?:group|team|organi[sz]ation|community)))?$/.test(q);
    if (search || counts) {
      // Reuse the same title-only, scope-filtered projection as the Resources screen.
      const overview = workspace(db,user,'overview',{org}) as {members: unknown[]; resources: {id:number;title:string}[]};
      if (search) {
        const term = search[1].trim().replace(/\?$/,'').trim().toLowerCase();
        const items = term ? overview.resources.filter(r => r.title.toLowerCase().includes(term)) : [];
        const links = items.slice(0,5).map(r => ({page: 'Resources' as const, resourceId: r.id, label:r.title}));
        return reply(items.length ? 'Matching titles you can open here: ' + items.length + (items.length > 5 ? '. Showing the five newest.' : '.')
          : 'No matching title is visible to you here. Check the spelling or ask the resource owner about access.',
          [...links,open('Resources')], ['How do I find a resource?', 'Who can see my resources?']);
      }
      const members = /\b(members?|people)\b/.test(q);
      return reply(members ? 'Members in this organisation: ' + overview.members.length + '.' :
        'Resources visible to you here: ' + overview.resources.length + '.', [open(members ? 'Members' : 'Resources')]);
    }
    if (/^(?:how many (?:of )?(?:our |my |team |organisation |personal )?(?:goals|targets)(?: (?:have (?:we|i) (?:reached|met)|are (?:complete|done)))?|(?:show |check )?(?:my|our|team|personal) (?:goal )?progress)(?: this (?:month|year))?$/.test(q)) {
      const personal = /\b(my|personal|i)\b/.test(q);
      const period = new Date().toISOString().slice(0,q.endsWith('year') ? 4 : 7);
      const stats = plans(db,user,'stats',{org,personal,period});
      if (!('goals' in stats) || !stats.goals) throw new Error('Goal summary unavailable.');
      const done = stats.goals.filter(g => Number(g.actual) >= Number(g.target)).length;
      const label = (personal ? 'Your personal goals' : 'Organisation goals') + ' due in ' + period + ' (UTC). ';
      return reply(label + (stats.detailed ? done + ' of ' + stats.goals.length + ' reached.' :
        done + ' completed. Only completed goals are visible until the Owner shares the report.'),
        [open('Goals'),open('Acti-Roll')], ['How do I update progress on a goal?', 'Why can I only see completed goals?']);
    }
  }
  const index = topicsFor(role);
  const {topic,suggestions} = index.match(question.trim(), previousId as string | undefined, page as Page | undefined);
  if (!topic) {
    return {...base, status: suggestions.length ? 'clarify' : 'unknown',
      answer: suggestions.length ? 'Which task do you mean?' : 'I couldn’t match that to a Community OS task. Try a screen name or choose a question below.',
      suggestions: suggestions.length ? suggestions : starters};
  }
  return {...base, status:'answered', id:topic.id, answer:topic.text, steps:topic.steps,
    links: topic.page === 'Comm Guide' ? [] : [open(topic.page)], suggestions};
}
