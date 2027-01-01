import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Compass, Send, Trash2, X } from 'lucide-react';
import type { Destination, GuideReply, Page, Role } from '../governance/guide/schema';
import './comm-guide.css';

type Props = {
  api: <T>(action:string, body?:Record<string,unknown>) => Promise<T>;
  org: number;
  role?: Role;
  page: Page;
  open: (link: Destination) => void;
};
type Turn = { question: string; reply: GuideReply };

const starters = ['Where should I start?', 'How do I join an organisation?', 'How do I create an organisation?', 'How do I turn on dark mode?'];
const tasks = [
  'What is my role?', 'How do I invite someone?', 'How do I share a note?',
  'How do I track a goal?', 'How do I send a direct message?', 'What is Acti-Roll?',
  'Who can read my diary?', 'How do I check history?', 'How do I turn on dark mode?'
];
const live = ['How many members do we have?', 'How many resources can I see?', 'Show my progress this month'];
const focusQuestions: Partial<Record<Page,string>> = {
  Organisations: 'How do I join an organisation?', Account: 'How do I turn on dark mode?',
  Home: 'What counts as a recorded action?', Goals: 'Why can I only see completed goals?',
  Diary: 'Who can read my diary?', Messages: 'Who can see my messages?',
  Resources: 'How do I share a note?', Members: 'How do I invite someone?',
  'Security Vault': 'How do I check history?', 'Acti-Roll': 'How do I share the reviewed report?'
};

export function CommGuide({api, org, page, role, open}: Props) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const sequence = useRef(0);
  const last = turns.at(-1)?.reply;
  const context = page !== 'Comm Guide';
  const suggestions = org ? [...new Set([...(context ? ['What can I do here?', focusQuestions[page]!] : []), ...tasks])] : starters;
  useEffect(() => () => { sequence.current++; }, []);
  useEffect(() => {
    const list = log.current;
    if (list?.lastElementChild) list.scrollTop = (list.lastElementChild as HTMLElement).offsetTop;
  }, [turns]);

  function clear() {
    sequence.current++;
    setTurns([]); setError(''); setWaiting(false); setDraft('');
    input.current?.focus();
  }
  async function ask(value: string) {
    const question = value.trim();
    if (!question || waiting) return;
    if (/\S+@\S+\.\S+|\b(?:password|token|passcode|secret)\s*(?:[:=]|is\s+)\s*\S+/i.test(question)) {
      setError('Remove any emails, passwords and tokens before asking.');
      return;
    }
    const request = ++sequence.current;
    setWaiting(true); setError(''); setDraft('');
    try {
      const reply = await api<GuideReply>('guide', {org:org || undefined, page, question, previousId:last?.id});
      if (request !== sequence.current) return;
      // Do not retain previously returned title lists across permission checks.
      setTurns(old => {
        const history = last?.role === reply.role
          ? old.filter(turn => !turn.reply.links.some(link => link.resourceId)).slice(-11)
          : [];
        return [...history, {question, reply}];
      });
    } catch (e) {
      if (request !== sequence.current) return;
      setTurns([]);
      setError(e instanceof Error ? e.message : 'Could not reach the local guide. Try Refresh.');
    } finally {
      if (request === sequence.current) {
        setWaiting(false);
        if (matchMedia('(pointer: fine)').matches) input.current?.focus({preventScroll:true});
      }
    }
  }
  function buttons(prompts: string[]) {
    return <div className="guide-options">{prompts.map(q =>
      <button type="button" key={q} onClick={() => void ask(q)} disabled={waiting}>{q}</button>)}</div>;
  }
  return <section className="comm-guide" aria-label="Community OS assistant">
    <div className="row between guide-header">
      <div className="row"><span className="guide-icon"><Compass/></span>
        <div><h2>OmniGuide</h2><div className="guide-meta">
          {last ? (last.engine === 'Local search' ? 'Local search' : 'OmniGuide engine') : 'Local help'} · {last?.role ?? role ?? 'Getting started'}{context && ' · ' + page}
        </div></div>
      </div>
      {(turns.length > 0 || waiting) && <button type="button" onClick={clear}><Trash2/>Clear chat</button>}
    </div>
    {!last && <div className="guide-intro">
      <h3>{context ? 'Need a hand on this page?' : 'What would you like to do?'}</h3>
      <p>{org ? 'Ask for steps, check your progress or find a resource by title.' : 'I can help you join your first group or start your own.'}</p>
      {buttons(suggestions.slice(0,context ? 3 : 4))}
    </div>}
    <div className="guide-log" ref={log} role="log" aria-label="Questions and answers" aria-live="polite" aria-relevant="additions">
      {turns.map(({question,reply},i) => <article key={i + question}>
        <div className="guide-question">{question}</div>
        <div className="guide-answer">
          <strong><Compass/> OmniGuide</strong>
          <p>{reply.answer}</p>
          {!!reply.steps?.length && <ol>{reply.steps.map(step => <li key={step}>{step}</li>)}</ol>}
          <div className="row">{reply.links.map(link => <button type="button" key={link.page + (link.resourceId ?? '')}
            onClick={() => open(link)}>{link.resourceId ? <BookOpen/> : null}{link.label}<ArrowRight/></button>)}</div>
          {i === turns.length-1 && buttons(reply.suggestions)}
        </div>
      </article>)}
    </div>
    <div role="status" className={error ? 'bad' : 'guide-meta'}>{waiting ? 'Checking…' : error}</div>
    <form onSubmit={e => { e.preventDefault(); void ask(draft); }}>
      <div className="guide-composer">
        <input ref={input} aria-label="Ask OmniGuide" aria-describedby="guide-notice" placeholder={last ? 'Ask a follow-up…' : 'Ask about Community OS…'}
          maxLength={600} value={draft} autoComplete="off" readOnly={waiting} onChange={e => setDraft(e.target.value)}/>
        <button className="primary" aria-label="Send question" disabled={!draft.trim() || waiting}><Send/></button>
      </div>
      <div className="guide-meta" id="guide-notice">Read-only · Chat clears when you leave. Keep personal details out.</div>
    </form>
    {org !== 0 && <details className="guide-browse">
      <summary>Browse tasks and live questions</summary>
      {buttons([...tasks,...live])}
      <p>To search accessible titles, type “Find resource: meeting notes”.</p>
    </details>}
  </section>;
}

export function GuideDialog({close,...props}: Props & {close: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return <dialog ref={dialog} className="guide-dialog" aria-label="Ask OmniGuide" onCancel={close}>
    <button className="guide-dismiss" onClick={close} aria-label="Close help"><X/></button>
    <CommGuide {...props}/>
  </dialog>;
}
