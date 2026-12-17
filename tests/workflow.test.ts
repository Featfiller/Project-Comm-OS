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
