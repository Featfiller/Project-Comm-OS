import {Hub} from './Hub';
import {useLook,Editor,Pending} from './Extras';
import { CommGuide, GuideDialog } from './CommGuide';
import type { Destination, Role, Page } from '../governance/guide/schema';
import {House,Target,NotebookPen,MessagesSquare,GalleryHorizontalEnd,LifeBuoy} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight, Building2, CircleUserRound, FileText, FolderOpen, Layers,
  Lock, LogOut, Plus, RefreshCw, ShieldCheck, Users
} from 'lucide-react';

type Entry = { id: number; name: string; role: Role };
type User = { id: number; name: string; email: string };
type Home = { orgs: Entry[]; invites: Entry[] };
type Item = { id: number; title: string; owner: number };
type Resource = Item & { content: string; shares: number[] };
type Overview = { members: Entry[]; resources: Item[] };
type Audit = {
  valid: boolean;
  count: number;
  checks: { name: string; passed: boolean }[];
  events: { seq: number; actor: number; time: string; action: string; target: string; outcome: string }[];
};

const permissions = {
  Owner: 'Manage all members, roles and resources. Inspect the audit trail.',
  Administrator: 'Manage editors, viewers and all resources. Inspect the audit trail.',
  Editor: 'Create resources, manage your own and edit resources shared with you.',
  Viewer: 'Read resources shared with you. Editing and sharing are restricted.',
};
const brand = <div className="brand"><Layers />Community OS</div>;
const tabs = ['Home','Goals','Diary','Messages','Resources','Members','Acti-Roll','Security Vault','Comm Guide'] as const;
const icons = [House,Target,NotebookPen,MessagesSquare,FolderOpen,Users,GalleryHorizontalEnd,ShieldCheck,LifeBuoy];
type RequestBody = Record<string, unknown>;
const fields = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
};

export default function Governance() {
  const [help, setHelp] = useState(false);
  const [register, setRegister] = useState(false);
  const [me, setMe] = useState<User>();
  const [home, setHome] = useState<Home>({ orgs: [], invites: [] });
  const [org, setOrg] = useState(0);
  const [page, setPage] = useState<Page>('Organisations');
  const [overview, setOverview] = useState<Overview>();
  const [audit, setAudit] = useState<Audit>();
  const [item, setItem] = useState<Resource>();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [revision, setRevision] = useState(0);

  const look=useLook(me?.id);
  const [query,search]=useState('');
  const [filter,choose]=useState('');
  const [date,setDate]=useState('');
  const current = home.orgs.find(o => o.id === org);
  const role = current?.role;
  const manager = role === 'Owner' || role === 'Administrator';
  const members = overview?.members || [];
  const person = (id: number) => members.find(m => m.id === id)?.name || 'Account #' + id;
  const matches=(s:string)=>s.toLowerCase().includes(query.trim().toLowerCase());
  const find=(name:string)=><label>Search {name}<input type="search" value={query} onChange={e=>search(e.target.value)}/></label>;
  const events=audit?.events.filter(e=>(!filter||e.outcome===filter)&&(!date||e.time.startsWith(date))&&matches([e.action,e.target,person(e.actor)].join(' ')))||[];
  function exportEvents(){
    const rows=events.map(e=>[e.seq,e.time,e.actor,e.action,e.target,e.outcome]);
    const csv=['Sequence,Time UTC,Account ID,Action,Target,Result',...rows.map(r=>r.map(v=>'"'+String(v).replace(/^[=+@-]/,"'  const roles:").replaceAll('"','""')+'"').join(','))].join('\\r\\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='recent-events.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);
  }
  const roles: Role[] = role === 'Owner' ? ['Viewer', 'Editor', 'Administrator'] : ['Viewer', 'Editor'];
  const manageItem = manager || (item?.owner === me?.id && role === 'Editor');

  function clearSession() {
    setHelp(false);
    search("");choose("");setDate("");
    setMe(undefined);
    setHome({ orgs: [], invites: [] });
    setOrg(0);
    setOverview(undefined);
    setItem(undefined);
    setAudit(undefined);
    setCreating(false);
    setRegister(false);
    setPage('Organisations');
  }

  async function api<T>(action: string, body: RequestBody = {}): Promise<T> {
    const r = await fetch('/api/' + action, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({...body,expectedUser:me?.id}), cache: 'no-store',
    });
    if (r.status === 401) clearSession();
    const json = await r.json();
    if (!r.ok) throw new Error(json.error || 'Request failed. Please refresh.');
    return json;
  }

  async function run(task: () => Promise<void>, success = '') {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await task();
      setMessage(success);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function reload(next = page, selected = org, resourceId?: number) {
    setHelp(false);
    search("");choose("");setDate("");
    setAudit(undefined);
    setOverview(undefined);
    setItem(undefined);
    setCreating(false);
    const data = await api<Home>('home');
    setHome(data);
    const active = data.orgs.find(o => o.id === selected) || data.orgs[0];
    setOrg(active?.id || 0);
    setRevision(n => n + 1);
    if (next === 'Comm Guide') {
      setPage(next);
      return;
    }
    if (next === 'Account' || next === 'Organisations' || !active) {
      setPage(next === 'Account' ? next : 'Organisations');
      return;
    }
    setPage(next);
    const params = { org: active.id };
    setOverview(await api<Overview>('overview', params));
    if (next === 'Security Vault' && ['Owner', 'Administrator'].includes(active.role)) {
      setAudit(await api<Audit>('audit', params));
    }
    if (next === 'Resources' && active.id === selected && resourceId) {
      setItem(await api<Resource>('read', { ...params, id: resourceId }));
    }
  }

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const response = await fetch('/api/me', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
        });
        if (!active || response.status === 401) return;
        if (!response.ok) throw new Error('Session check failed. Refresh to retry.');
        const user = await response.json();
        if (active) {
          setMe(user);
          await reload('Home');
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Please refresh.');
      } finally {
        if (active) setBusy(false);
      }
    }
    void restore();
    return () => { active = false; };
  }, []);

  const go = (next: Page, selected = org, id?: number) => run(() => reload(next, selected, id));
  function change(action: string, body: RequestBody, notice: string, id?: number) {
    run(async () => {
      await api(action, { org, ...body });
      await reload(page, org, id);
    }, notice);
  }

  const status = <div className="status" role="status">
    {busy ? 'Working…' : error ? <span className="bad">{error}</span> : message}
  </div>;

  if (!me) return <main className="entry">
    <div className="hero">{brand}
      <div><small>Community Workspace</small>
        <h1>Decide who can<br/>access your work.</h1>
        <p>Share resources with your team and check who did what in the Security Vault.</p>
      </div>
    </div>
    <div className="welcome">
      <div>{brand}
        <h2>{register ? 'Create an account' : 'Welcome back'}</h2>
        <p>{register ? 'Use a test email and a unique password for this local demo.' : 'Sign in to your community workspace.'}</p>
        <fieldset disabled={busy}>
          <form key={String(register)} onSubmit={e => {
            const data = fields(e);
            run(async () => {
              setMe(await api<User>(register ? 'register' : 'login', data));
              await reload('Home');
            });
          }}>
            {register && <label>Display name<input name="name" autoComplete="name" required maxLength={80}/></label>}
            <label>Email address<input type="email" name="email" autoComplete="username" placeholder="you@example.org" required/></label>
            <label>Password<input type="password" name="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={12} maxLength={128} required/>
              {register && <span>Use at least 12 characters.</span>}
            </label>
            <button className="primary">{register ? 'Create account' : 'Sign in'}<ArrowRight/></button>
          </form>
          {status}
          <p>{register ? 'Already registered?' : 'New to Community OS?'} <button className="link" onClick={() => {
            setError(''); setRegister(!register);
          }}>{register ? 'Sign in' : 'Create account'}</button></p>
        </fieldset>
        <details className="entry-help"><summary>Getting started with Community OS</summary>
          <p>Create an account with a fictional email and a unique test password of 12 to 128 characters. If someone has invited you, use the account registered on the same installation.</p>
          <p>After signing in, open Organisations for invitations or choose Comm Guide to ask OmniGuide for help.</p>
        </details>
        <div className="foot"><Lock/> Local prototype · Use sample data only</div>
      </div>
    </div>
  </main>;

  const guide = { org, role, page, api, open: (link: Destination) => {
    if (help && link.page === page && !link.resourceId) { setHelp(false); return; }
    const unsaved = Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'main form :is(input, textarea):not(dialog *)'
    )).some(field => field.value !== (field.name === 'content' ? item?.content ?? '' : field.defaultValue));
    if (help && unsaved &&
        !confirm('Leave this page? Unsaved changes may be lost.')) return;
    setHelp(false);
    void go(link.page, org, link.resourceId);
  }};
  const guideKey = [me.id, org, role, revision, page].join('-');
  return <fieldset className="shell" data-tone={look.tone} style={look.style} disabled={busy}>
    <header>{brand}<div className="row">
      <button onClick={() => go('Account')}><span className="avatar">{me.name.slice(0,1).toUpperCase()}</span>{me.name}</button>
      <button onClick={() => run(async () => { await api('logout'); clearSession(); })}><LogOut/>Sign out</button>
    </div></header>
    <div className="layout">
      <aside>
        <small>Organisation</small>
        {current && <select aria-label="Switch organisation" value={org} onChange={e => go('Home', +e.target.value)}>
          {home.orgs.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>}
        <nav>
          <button aria-current={page === 'Organisations'} onClick={() => go('Organisations')}><Building2/>Organisations {home.invites.length > 0 && <b>{home.invites.length}</b>}</button>
          {tabs.map((tab, i) => {
            if (!current && tab !== 'Comm Guide') return null;
            const Icon = icons[i];
            return <button key={tab} aria-current={page === tab} onClick={() => go(tab)}><Icon/>{tab}</button>;
          })}
        </nav>
        {role && <section><b>{role}</b><p>{permissions[role]}</p></section>}
      </aside>
      <main>
        <div className="row between">
          <div><small>{current && tabs.some(t => t === page) ? current.name + " · " + role : 'Community OS'}</small><h1>{page}</h1></div>
          <div className="row">
            {page !== 'Comm Guide' && <button onClick={() => setHelp(true)} aria-haspopup="dialog"><LifeBuoy/>Ask OmniGuide</button>}
            <button onClick={() => go(page, org, item?.id)}><RefreshCw/>Refresh</button>
          </div>
        </div>
        {status}
        {home.invites.length > 0 && page !== 'Organisations' && <button onClick={() => go('Organisations')}>Review invitations ({home.invites.length})</button>}
        {page==='Account'&&look.panel}
        {help && <GuideDialog key={guideKey} {...guide} close={() => setHelp(false)}/>}
        {page === 'Comm Guide' && <CommGuide key={guideKey} {...guide}/>}
        {overview&&current&&['Home','Goals','Diary','Messages','Acti-Roll'].includes(page)&&
          <Hub key={org+'-'+page+'-'+revision} org={org} owner={role==='Owner'} community={current.name} api={api} name={me.name} user={me.id} people={members} resources={overview.resources.length} page={page} open={next=>go(next)}/>}
        {page === 'Account' && <section>
          <p>Signed in as {me.email} · Account #{me.id}</p>
          <form onSubmit={e => {
            const data = fields(e);
            run(async () => setMe(await api<User>('profile', data)), 'Profile updated.');
          }}>
            <label>Display name<input name="name" defaultValue={me.name} required maxLength={80}/></label>
            <button className="primary">Save profile</button>
          </form>
        </section>}
        {page === 'Organisations' && <>
          <section><h2>Your organisations</h2>
            {!home.orgs.length && <p>Create an organisation or ask an owner to invite {me.email}. Refresh to check for invitations.</p>}
            {home.orgs.map(o => <button key={o.id} className="line" onClick={() => go('Home', o.id)}>{o.name}<b>{o.role}</b><ArrowRight/></button>)}
          </section>
          <section><h2>Invitations</h2>
            {!home.invites.length && <p>No pending invitations.</p>}
            {home.invites.map(i => <div key={i.id} className="row line"><strong>{i.name}</strong><b>{i.role}</b>
              <button className="primary" onClick={() => change('respond', { invite:i.id, accept:true }, 'Invitation accepted. Open the organisation above.')}>Accept</button>
              <button onClick={() => change('respond', { invite:i.id, accept:false }, 'Invitation declined.')}>Decline</button></div>)}
          </section>
          <section><h2>Create an organisation</h2>
            <form key={revision} onSubmit={e => {
              const data = fields(e);
              run(async () => {
                const result = await api<{id:number}>('createOrg', data);
                await reload('Home', result.id);
              }, 'Organisation created. You are the owner.');
            }}>
              <label>Organisation name<input name="name" required maxLength={100}/></label>
              <button className="primary"><Plus/>Create organisation</button>
            </form>
          </section>
        </>}
        {overview && page === 'Members' && <>
          {manager && <section><h2>Invite a member</h2>
            <p>They must register first. Invitations appear under Organisations.</p>
            <form key={revision} onSubmit={e => change('invite', fields(e), 'Invitation sent.')}>
              <label>Member email<input name="email" type="email" required/></label>
              <label>Role<select name="role">{roles.map(r => <option key={r}>{r}</option>)}</select></label>
              <button className="primary">Invite member</button>
            </form>
            <Pending key={revision} api={api} org={org} cancel={id=>change('cancelInvite',{id},'Invitation withdrawn.')}/>
          </section>}
          <section><h2>Members ({members.length})</h2>
            <div className="choices">{find('members')}<label>Role filter<select value={filter} onChange={e=>choose(e.target.value)}><option value="">All roles</option>{Object.keys(permissions).map(r=><option key={r}>{r}</option>)}</select></label></div>
            {members.filter(m=>matches(m.name)&&(!filter||filter===m.role)).map(m => <div className="line row" key={m.id}>
              <strong>{m.name} #{m.id} {m.id === me.id && '(you)'}<p>{permissions[m.role]}</p></strong>
              {manager && roles.includes(m.role) ? <>
                <select aria-label={'Role for ' + m.name} value={m.role}
                  onChange={e => change('role', { user:m.id, role:e.target.value }, 'Role updated.')}>
                  {roles.map(r => <option key={r}>{r}</option>)}
                </select>
                <button className="bad" onClick={() => {
                  if (confirm('Remove ' + m.name + ' from this organisation?')) change('remove', { user:m.id }, 'Member removed.');
                }}>Remove</button>
              </> : <b>{m.role}</b>}
            </div>)}
          </section>
        </>}
        {overview && page === 'Resources' && <>
          {!creating && !item ? <section>
            <div className="row between"><h2>Accessible resources</h2>
              {role !== 'Viewer' && <button className="primary" onClick={() => { setCreating(true); setMessage(''); }}><Plus/>New resource</button>}
            </div>
            {!overview.resources.length && <p>{role === 'Viewer' ? 'Nothing shared with you yet. Refresh after a member grants access.' : 'Create your first resource. Owners and administrators have access automatically.'}</p>}
            {find('resources')}
            {overview.resources.filter(r=>matches(r.title+' '+person(r.owner))).map(r => <button key={r.id} className="line" onClick={() => go('Resources', org, r.id)}>
              <FileText/><strong>{r.title}</strong>Owner · {person(r.owner)}<ArrowRight/>
            </button>)}
          </section> : <section>
            <button className="link" onClick={() => go('Resources')}>← All resources</button>
            <h2>{item ? item.title : 'New resource'}</h2>
            {item && <p>Owned by {person(item.owner)} · #{item.owner}</p>}
            {role === 'Viewer' && item ? <>
              <div className="content">{item.content || 'Empty resource'}</div>
              <p>Check whether the server rejects a save without changing the text.</p>
              <button onClick={() => change('edit', {id:item.id,title:item.title,content:item.content}, 'Unexpected result. The server accepted this save.', item.id)}>Try restricted save</button>
            </> : <form key={revision} onSubmit={e => {
              const data = fields(e);
              run(async () => {
                const result = await api<{id:number}>(item ? 'edit' : 'createResource', {org,id:item?.id,...data});
                await reload('Resources', org, item?.id || result.id);
              }, 'Resource saved.');
            }}>
              <label>Title<input name="title" defaultValue={item?.title} maxLength={150} required/></label>
              <Editor initial={item?.content}/>
              <button className="primary">{item ? 'Save changes' : 'Create resource'}</button>
            </form>}
          </section>}
          {item && <section><h2>Resource access</h2><p>The resource owner and the organisation’s owners and administrators have access. Save edits before changing access.</p>
            {!members.some(m=>m.id!==item.owner&&['Viewer','Editor'].includes(m.role))&&<p>There are no editors or viewers to share with yet.</p>}
            {members.filter(m => m.id !== item.owner && ['Editor','Viewer'].includes(m.role)).map(m => {
              const shared = item.shares.includes(m.id);
              return <div className="row line" key={m.id}><strong>{m.name} #{m.id}</strong>{m.role}<b>{shared ? 'Shared' : 'No access'}</b>
                {manageItem && <button onClick={() => change(shared ? 'revoke' : 'share', { id:item.id,user:m.id }, shared ? 'Access revoked.' : 'Resource shared.', item.id)}>{shared ? 'Revoke' : 'Share'}</button>}
              </div>;
            })}
          </section>}
        </>}
        {overview && page === 'Security Vault' && <>
          <section><h2>Signed in as {me.name}</h2><p>{current?.name} · {members.length} members · {role}</p>
            <p>{role && permissions[role]}</p>
            {!manager && <p>Only owners and administrators can inspect and verify the audit trail.</p>}
          </section>
          {audit && <>
            <section><div className="row between">
              <h2 className={audit.valid ? 'good' : 'bad'}>{audit.valid ? 'Audit chain verified' : 'Audit verification failed'}</h2>
              <button onClick={() => go('Security Vault')}><RefreshCw/>Verify again</button>
            </div><p>{audit.count} records in the chain</p>
              {audit.checks.map(c => <div className="row line" key={c.name}><strong>{c.name}</strong><span className={c.passed ? 'good' : 'bad'}>{c.passed ? 'Passed' : 'Failed'}</span></div>)}
            </section>
            <section><h2>Recent events</h2>
              <p>{audit.events.filter(e => e.outcome === 'denied').length} denied among the {audit.events.length} events shown</p>
              <div className="choices">{find('names and actions')}<label>Outcome<select value={filter} onChange={e=>choose(e.target.value)}><option value="">All outcomes</option><option>success</option><option>denied</option></select></label>
              <label>Date (UTC)<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label></div>
              <button onClick={exportEvents}>Export {events.length} rows · CSV</button>
              {events.map(e => <div className="row line" key={e.seq}>
                <span>#{e.seq}</span><strong>{e.action.replace(/([A-Z])/g,' $1').toLowerCase()} · {e.target.replaceAll(':',' #')}</strong>
                <span>{e.actor ? person(e.actor) + ' #' + e.actor : 'Unknown'}</span>
                <time>{new Date(e.time).toLocaleString()}</time>
                <b className={e.outcome === 'denied' ? 'bad' : ''}>{e.outcome}</b>
              </div>)}
            </section>
          </>}
          <section><h2>Local prototype</h2>
            <p>Emails are unverified. Resources are stored locally without end-to-end encryption. A database administrator could rewrite both the audit records and their verification data. Use sample data only.</p>
          </section>
        </>}
      </main>
    </div>
  </fieldset>;
}
