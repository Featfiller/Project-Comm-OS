import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test, type TestContext } from 'node:test';
import { createApp } from '../governance/api.ts';

// Each client represents a separate browser profile. No cloud services or live data.
async function serve(t: TestContext, file = ':memory:') {
  const db = new DatabaseSync(file);
  const server = createApp(db).listen(0, '127.0.0.1');
  let closed = false;
  async function close() {
    if (closed) return;
    closed = true;
    await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
    db.close();
  }
  t.after(close);
  await once(server, 'listening');
  const address = server.address();
  assert(address && typeof address === 'object');
  const origin = 'http://127.0.0.1:' + address.port;
  function client(cookie = '') {
    return {
      get session() { return cookie; },
      async post(action: string, body: object = {}, status = 200) {
        const response = await fetch(origin + '/api/' + action, {
          method: 'POST', headers: { 'Content-Type': 'application/json', origin, cookie },
          body: JSON.stringify(body)
        });
        const next = response.headers.get('set-cookie');
        if (next) cookie = next.split(';')[0];
        const result = await response.json() as any;
        assert.equal(response.status, status, action + ' returned ' + response.status + ' ' + (result.error ?? ''));
        if (status >= 400) assert.equal(typeof result.error, 'string');
        return result;
      }
    };
  }
  return { db, client, close };
}

function account(name: string) {
  return { name, email: name.toLowerCase() + '@example.org', password: randomUUID() };
}

test('Account lifecycle, profile ownership and expired sessions', async t => {
  const { client, db } = await serve(t);
  const a = client(), b = client();
  const first = account('Amina');
  await a.post('me', {}, 401);
  await a.post('home', {}, 401);
  await a.post('register', { ...first, password: 'short' }, 400);
  const owner = await a.post('register', first);
  const peer = await b.post('register', account('Ben'));
  assert.equal(owner.email, first.email);
  assert(!('password' in owner));
  await a.post('profile', { name: 'Amina K.' });
  assert.equal((await a.post('me')).name, 'Amina K.');
  assert.equal((await b.post('me')).id, peer.id);
  assert.equal((await b.post('me')).name, 'Ben');
  const session = a.session;
  assert(session);
  await a.post('logout');
  await client(session).post('me', {}, 401);
  await a.post('login', { email: first.email, password: randomUUID() }, 401);
  const signedIn = await a.post('login', { email: first.email, password: first.password });
  assert.equal(signedIn.id, owner.id);
  const logins = db.prepare("SELECT outcome FROM audit_events WHERE scope=0 AND action='login' ORDER BY seq").all();
  assert.deepEqual(logins.map(row => row.outcome), ['denied', 'success']);
  assert.notEqual(a.session, session);
  db.exec('UPDATE sessions SET expires=1');
  await a.post('home', {}, 401);
});

test('Three accounts, two organisations, role changes, sharing, denial, verification and removal', async t => {
  const { client, db } = await serve(t);
  const a = client(), b = client(), c = client();
  const owner = await a.post('register', account('Amina'));
  const member = await b.post('register', account('Ben'));
  const outsider = await c.post('register', account('Cleo'));
  await a.post('createOrg', { name: '   ' }, 400);
  const { id: org } = await a.post('createOrg', { name: 'River club' });
  const other = (await c.post('createOrg', { name: 'Forest club' })).id;
  assert.equal((await a.post('home')).orgs[0].role, 'Owner');
  const invite = { org, email: member.email, role: 'Editor' };
  await a.post('invite', invite);
  const pending = (await b.post('home')).invites[0].id;
  await b.post('respond', { invite: pending, accept: false });
  assert.deepEqual((await b.post('home')).orgs, []);
  await a.post('invite', invite);
  const invitation = (await b.post('home')).invites[0].id;
  await b.post('respond', { invite: invitation, accept: true });
  assert.equal((await b.post('home')).orgs[0].role, 'Editor');
  const target = { org, user: member.id };
  await a.post('role', { ...target, role: 'Viewer' });
  assert.equal((await b.post('home')).orgs[0].role, 'Viewer');
  const fields = { title: 'Meeting notes', content: 'Water quality discussion' };
  const { id } = await a.post('createResource', { org, ...fields });
  const resource = { org, id };
  assert.deepEqual((await b.post('overview', { org })).resources, []);
  await b.post('read', resource, 403);
  await a.post('share', { ...target, id });
  const shared = await b.post('read', resource);
  assert.equal(shared.content, fields.content);
  assert.equal(shared.owner, owner.id);
  assert.deepEqual(shared.shares, [member.id]);
  await b.post('edit', { ...resource, ...fields, content: 'Viewer update' }, 403);
  assert.equal((await a.post('read', resource)).content, fields.content);
  await b.post('audit', { org }, 403);
  await c.post('overview', { org }, 403);
  await c.post('read', resource, 403);
  await c.post('read', { org: other, id }, 403);
  await a.post('share', { ...resource, user: outsider.id }, 404);
  const audit = await a.post('audit', { org });
  assert.equal(audit.valid, true);
  assert(audit.events.some((e: any) => e.actor === member.id && e.action === 'edit' && e.outcome === 'denied'));
  assert(!JSON.stringify(audit).includes(fields.content));
  assert(audit.checks.length > 0 && audit.checks.every((check: any) => check.passed));
  await a.post('role', { ...target, role: 'Editor' });
  await b.post('edit', { ...resource, ...fields, content: 'Editor update' });
  assert.equal((await a.post('read', resource)).content, 'Editor update');
  await a.post('revoke', { ...target, id });
  await b.post('read', resource, 403);
  const owned = await b.post('createResource', { org, ...fields });
  assert.equal((await a.post('read', { org, id: owned.id })).owner, member.id);
  await a.post('role', { ...target, role: 'Administrator' });
  assert.equal((await b.post('audit', { org })).valid, true);
  await b.post('remove', { org, user: owner.id }, 403);
  await a.post('remove', target);
  await b.post('overview', { org }, 403);
  assert.equal((await a.post('read', { org, id: owned.id })).owner, owner.id);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
  assert.throws(() => db.prepare('UPDATE members SET role=? WHERE org=?').run('Unknown', org), /CHECK/);
});

test('Account, role, resource and audit history persist after reopening an isolated database', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'community-os-'));
  const file = join(directory, 'test.sqlite');
  try {
    const initial = await serve(t, file);
    const user = account('Dara');
    const a = initial.client();
    const owner = await a.post('register', user);
    const { id: org } = await a.post('createOrg', { name: 'Garden group' });
    const { id } = await a.post('createResource', { org, title: 'Seed list', content: 'Maize' });
    const before = await a.post('audit', { org });
    await initial.close();
    const reopened = await serve(t, file);
    const b = reopened.client();
    const signedIn = await b.post('login', { email: user.email, password: user.password });
    assert.equal(signedIn.id, owner.id);
    assert.equal((await b.post('home')).orgs[0].role, 'Owner');
    assert.equal((await b.post('read', { org, id })).content, 'Maize');
    const after = await b.post('audit', { org });
    assert(after.valid && after.count > before.count);
    await reopened.close();
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('Planning, publication, journal and message boundaries',async t=>{
  const {client}=await serve(t);
  const a=client(),b=client(),c=client(),outside=client();
  const owner=await a.post('register',account('Owner'));
  const peer=await b.post('register',account('Peer'));
  const third=await c.post('register',account('Other'));
  await outside.post('register',account('Outside'));
  const {id:org}=await a.post('createOrg',{name:'Community'});
  const other=(await a.post('createOrg',{name:'Neighbourhood'})).id;
  for(const [user,who] of [[peer,b],[third,c]] as const){
    const {id}=await a.post('invite',{org,email:user.email,role:'Viewer'});
    await a.post('invite',{org,email:user.email,role:'Viewer'},409);
    assert.equal((await a.post('pending',{org})).length,1);
    await who.post('respond',{invite:id,accept:true});
  }
  await b.post('pending',{org},403);
  const p={org,personal:false,period:'2026-12'};
  const goal={...p,title:'Visits',target:4,due:'2026-12-09',cadence:'Weekly'};
  await outside.post('stats',p,403);
  await b.post('addGoal',goal,403);
  await a.post('addGoal',{...goal,due:'2026-02-30'},400);
  await a.post('addGoal',goal);
  const g=(await a.post('stats',p)).goals[0];
  const review={...p,versions:[[g.id,g.version]]};
  assert.equal((await b.post('stats',p)).goals.length,0);
  await b.post('publishReview',review,403);
  await a.post('publishReview',review);
  assert.equal((await b.post('stats',p)).goals.length,1);
  await a.post('progress',{...p,id:g.id,version:1,actual:2});
  await a.post('publishReview',review,409);
  assert.equal((await b.post('stats',p)).goals.length,0);
  await b.post('addGoal',{...goal,personal:true});
  assert.equal((await a.post('stats',{...p,personal:true})).goals.length,0);
  await a.post('addGoal',{...goal,personal:true});
  assert.equal((await a.post('stats',{...p,org:other,personal:true})).goals.length,0);
  await b.post('writeNote',{day:goal.due,note:'For me only'});
  assert.deepEqual(await a.post('journal'),[]);
  const note=(await b.post('journal'))[0];
  await a.post('deleteNote',{id:note.id},404);
  await b.post('deleteNote',{id:note.id});
  await a.post('sendMessage',{org,peer:peer.id,body:'Direct'});
  await b.post('sendMessage',{org,peer:null,body:'Public'});
  assert.deepEqual((await b.post('conversation',{org,peer:owner.id})).map((m:any)=>m.body),['Direct']);
  assert.deepEqual(await c.post('conversation',{org,peer:peer.id}),[]);
  assert.deepEqual((await c.post('conversation',{org,peer:null})).map((m:any)=>m.body),['Public']);
  await a.post('remove',{org,user:peer.id});
  await b.post('conversation',{org,peer:null},403);
  assert.equal((await a.post('audit',{org})).valid,true);
});

test('Stale tabs cannot submit a diary note into another account',async t=>{
  const {client}=await serve(t);
  const a=client(),b=client();
  const old=await a.post('register',account('First'));
  await b.post('register',account('Second'));
  await b.post('writeNote',{expectedUser:old.id,day:'2026-12-17',note:'stale draft'},401);
  assert.deepEqual(await b.post('journal'),[]);
});

test('Guide requires a current session and rejects role overrides and malformed inputs', async t => {
  const { client } = await serve(t);
  const a = client();
  const question = 'How do I create an organisation?';
  await a.post('guide', { question }, 401);
  const user = await a.post('register', account('GuideUser'));
  const start = await a.post('guide', { question, expectedUser: user.id });
  assert.equal(start.role, null);
  assert.ok(start.links.some((link: any) => link.page === 'Organisations'));
  const { id: org } = await a.post('createOrg', { name: 'Garden' });
  await a.post('guide', { org, question, expectedUser: user.id + 1 }, 401);
  for (const input of [{}, { question: ' ' }, { question: 'x'.repeat(601) }, { question: 'a\0b' }, { question: 5 }])
    await a.post('guide', { org, ...input }, 400);
  for (const input of [{ org: 0 }, { roles: ['Owner'] }, { role: 'Owner' }, { user: user.id }, { unexpected: true }])
    await a.post('guide', { org, question, ...input }, 400);
});

test('Guide rechecks organisation, role and resource visibility on each turn without storing prompts', async t => {
  const { client, db } = await serve(t);
  const a = client(), b = client();
  await a.post('register', account('Founder'));
  const member = await b.post('register', account('Helper'));
  const { id: org } = await a.post('createOrg', { name: 'Summit' });
  const other = (await a.post('createOrg', { name: 'Valley' })).id;
  const ask = (question: string, previousId?: string) => b.post('guide', { org, question, previousId });
  const invite = 'How do I invite someone?';
  const find = 'Find resource: Alpine';
  await b.post('guide', { org: other, question: find }, 403);
  const { id: invitation } = await a.post('invite', { org, email: member.email, role: 'Administrator' });
  await b.post('respond', { invite: invitation, accept: true });
  const { id } = await a.post('createResource', { org, title: 'Alpine plan', content: 'Body stays private' });
  await a.post('createResource', { org: other, title: 'Alpine valley', content: 'Separate workspace' });
  const changes = () => db.prepare('SELECT total_changes() AS n').get()!.n;
  const before = changes();
  assert.equal((await ask('What is my role?')).role, 'Administrator');
  assert.match((await ask('How many members do we have?')).answer, /\b2\b/);
  const manager = await ask(invite);
  assert.equal(manager.id, 'invite');
  const matches = await ask(find);
  assert.ok(matches.links.some((link: any) => link.page === 'Resources' && link.resourceId === id));
  assert.doesNotMatch(JSON.stringify(matches), /Body stays private|Alpine valley/);
  assert.equal(changes(), before);
  const target = { org, user: member.id };
  await a.post('role', { ...target, role: 'Viewer' });
  const restricted = await ask(invite, manager.id);
  assert.equal(restricted.role, 'Viewer');
  assert.equal(restricted.id, 'invite-help');
  assert.notEqual((await ask('repeat that', manager.id)).id, manager.id);
  assert.doesNotMatch(JSON.stringify(await ask(find)), /Alpine plan/);
  await a.post('share', { ...target, id });
  assert.ok((await ask(find)).links.some((link: any) => link.resourceId === id));
  await a.post('revoke', { ...target, id });
  const revoked = await ask(find);
  assert.ok(!revoked.links.some((link: any) => link.resourceId === id));
  assert.doesNotMatch(JSON.stringify(revoked), /Alpine plan/);
  await a.post('remove', target);
  await b.post('guide', { org, question: find }, 403);
  assert.doesNotMatch(JSON.stringify(db.prepare('SELECT * FROM audit_events').all()), /Find resource: Alpine/);
});
