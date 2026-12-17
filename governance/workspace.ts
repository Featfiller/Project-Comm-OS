import type { DatabaseSync } from 'node:sqlite';

export function initWorkspace(db: DatabaseSync) {
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS orgs (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 100)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS members (
      org INTEGER NOT NULL REFERENCES orgs(id),
      user INTEGER NOT NULL REFERENCES users(id),
      role TEXT NOT NULL CHECK(role IN ('Owner','Administrator','Editor','Viewer')),
      PRIMARY KEY(org,user)
    ) STRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS single_owner ON members(org) WHERE role='Owner';
    CREATE TABLE IF NOT EXISTS invites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org INTEGER NOT NULL,
      sender INTEGER NOT NULL,
      recipient INTEGER NOT NULL REFERENCES users(id),
      role TEXT NOT NULL CHECK(role IN ('Administrator','Editor','Viewer')),
      FOREIGN KEY(org,sender) REFERENCES members(org,user) ON DELETE CASCADE,
      UNIQUE(org,recipient)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS resources (
      id INTEGER PRIMARY KEY,
      org INTEGER NOT NULL,
      owner INTEGER NOT NULL,
      title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 150),
      content TEXT NOT NULL CHECK(length(content) <= 20000),
      FOREIGN KEY(org,owner) REFERENCES members(org,user),
      UNIQUE(org,id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS shares (
      org INTEGER NOT NULL,
      resource INTEGER NOT NULL,
      user INTEGER NOT NULL,
      PRIMARY KEY(org,resource,user),
      FOREIGN KEY(org,resource) REFERENCES resources(org,id) ON DELETE CASCADE,
      FOREIGN KEY(org,user) REFERENCES members(org,user) ON DELETE CASCADE
    ) STRICT;
  `);
}

function fail(status: number, message: string): never {
  throw Object.assign(new Error(message), {status});
}

function id(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1)
    fail(400, 'Expected a positive integer ID.');
  return value;
}

function label(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.includes('\0') || value.trim().length > max)
    fail(400, `Enter a value of 1 to ${max} characters.`);
  return value.trim();
}

function documentFields(b: any): [string, string] {
  if (typeof b.content !== 'string' || b.content.includes('\0') || b.content.length > 20000)
    fail(400, 'Content must be text of at most 20,000 characters.');
  return [label(b.title, 150), b.content];
}

export function roleOf(db: DatabaseSync, org: number, userId: number) {
  return db.prepare('SELECT role FROM members WHERE org=? AND user=?')
    .get(id(org), id(userId))?.role as string | undefined;
}

function assignable(actor: string, value: unknown): string {
  if (value !== 'Administrator' && value !== 'Editor' && value !== 'Viewer')
    fail(400, 'Select Administrator, Editor or Viewer.');
  if (value === 'Administrator' && actor !== 'Owner')
    fail(403, 'Only the owner can appoint administrators.');
  return value;
}

// The server wraps each operation and its audit event in one transaction.
export function workspace(db: DatabaseSync, userId: number, action: string, b: any) {
  const actor = id(userId);
  if (action === 'home') {
    return {
      orgs: db.prepare(`SELECT o.id,o.name,m.role FROM orgs o JOIN members m ON o.id=m.org
                         WHERE m.user=? ORDER BY o.id`).all(actor),
      invites: db.prepare(`SELECT i.id,o.name,i.role FROM invites i JOIN orgs o ON o.id=i.org
                            WHERE i.recipient=? ORDER BY i.id`).all(actor)
    };
  }
  if (action === 'createOrg') {
    const org = Number(db.prepare('INSERT INTO orgs(name) VALUES (?)').run(label(b.name, 100)).lastInsertRowid);
    db.prepare("INSERT INTO members(org,user,role) VALUES (?,?,'Owner')").run(org, actor);
    return {id: org, org};
  }
  if (action === 'respond') {
    if (typeof b.accept !== 'boolean') fail(400, 'Choose accept or decline.');
    const invite = db.prepare('SELECT org,role FROM invites WHERE id=? AND recipient=?').get(id(b.invite), actor);
    if (!invite) fail(403, 'No pending invitation for this account.');
    if (b.accept)
      db.prepare('INSERT INTO members(org,user,role) VALUES (?,?,?)').run(invite.org, actor, invite.role);
    db.prepare('DELETE FROM invites WHERE id=?').run(b.invite);
    return {id: b.invite, org: Number(invite.org), accepted: b.accept};
  }

  const org = id(b.org);
  const role = roleOf(db, org, actor);
  if (!role) fail(403, 'Organisation membership required.');
  const admin = role === 'Owner' || role === 'Administrator';
  const writer = admin || role === 'Editor';

  if (action === 'invite') {
    if (!admin) fail(403, 'Only administrators and owners may invite members.');
    const next = assignable(role, b.role);
    const recipient = db.prepare('SELECT id FROM users WHERE email=?').get(label(b.email, 254).toLowerCase());
    if (!recipient) fail(404, 'Ask this person to register first.');
    if (roleOf(db, org, Number(recipient.id))) fail(409, 'This account is already a member.');
    const added = db.prepare(`INSERT INTO invites(org,sender,recipient,role) VALUES (?,?,?,?)
                             ON CONFLICT(org,recipient) DO NOTHING`).run(org, actor, recipient.id, next);
    if (!added.changes) fail(409, 'An invitation is already pending.');
    return {id: Number(added.lastInsertRowid), org};
  }

  if (action === 'role' || action === 'remove') {
    if (!admin) fail(403, 'Administrator privileges required.');
    const target = id(b.user);
    const current = roleOf(db, org, target);
    if (!current) fail(404, 'Member not found.');
    if (current === 'Owner' || (current === 'Administrator' && role !== 'Owner'))
      fail(403, 'Owners cannot be changed. Only the owner may manage administrators.');
    if (action === 'role') {
      const next = assignable(role, b.role);
      if (current === 'Administrator' && next !== current)
        db.prepare('DELETE FROM invites WHERE org=? AND sender=?').run(org, target);
      db.prepare('UPDATE members SET role=? WHERE org=? AND user=?').run(next, org, target);
    } else {
      db.prepare(`UPDATE resources SET owner=(SELECT user FROM members WHERE org=? AND role='Owner')
                  WHERE org=? AND owner=?`).run(org, org, target);
      db.prepare('DELETE FROM members WHERE org=? AND user=?').run(org, target);
    }
    return {id: target, org};
  }

  if (action === 'createResource') {
    if (!writer) fail(403, 'Viewers cannot create resources.');
    const added = db.prepare('INSERT INTO resources(org,owner,title,content) VALUES (?,?,?,?)')
      .run(org, actor, ...documentFields(b));
    return {id: Number(added.lastInsertRowid), org};
  }

  // Listing and opening documents use the same visibility filter.
  const visible = `FROM resources r WHERE r.org=? AND (?=1 OR r.owner=? OR EXISTS
    (SELECT 1 FROM shares s WHERE s.org=r.org AND s.resource=r.id AND s.user=?))`;
  const params = [org, Number(admin), actor, actor];
  if (action === 'overview') {
    return {
      members: db.prepare(`SELECT u.id,u.name,m.role FROM users u JOIN members m ON m.user=u.id
                           WHERE m.org=? ORDER BY u.id`).all(org),
      resources: db.prepare(`SELECT r.id,r.title,r.owner ${visible} ORDER BY r.id DESC`).all(...params)
    };
  }
  if (!['read','edit','share','revoke'].includes(action)) fail(404, 'Unknown operation.');
  const resource = id(b.id);
  const doc = db.prepare(`SELECT r.id,r.title,r.content,r.owner ${visible} AND r.id=?`).get(...params, resource);
  if (!doc) fail(403, 'Resource not available to this account.');
  if (action === 'read') {
    const shares = db.prepare('SELECT user FROM shares WHERE org=? AND resource=? ORDER BY user')
      .all(org, resource).map(row => Number(row.user));
    return {...doc, shares};
  }
  if (action === 'edit') {
    if (!writer) fail(403, 'Viewers cannot edit resources.');
    db.prepare('UPDATE resources SET title=?,content=? WHERE org=? AND id=?')
      .run(...documentFields(b), org, resource);
  } else {
    if (!admin && !(role === 'Editor' && doc.owner === actor))
      fail(403, 'Only the document owner with edit rights or an administrator can manage access.');
    const target = id(b.user);
    const recipientRole = roleOf(db, org, target);
    if (!recipientRole) fail(404, 'Member not found.');
    if (target === doc.owner || recipientRole === 'Owner' || recipientRole === 'Administrator')
      fail(409, 'This member already has access through ownership or administration.');
    if (action === 'share') {
      const added = db.prepare('INSERT INTO shares(org,resource,user) VALUES (?,?,?) ON CONFLICT DO NOTHING')
        .run(org, resource, target);
      if (!added.changes) fail(409, 'Resource already shared.');
    } else {
      const removed = db.prepare('DELETE FROM shares WHERE org=? AND resource=? AND user=?').run(org, resource, target);
      if (!removed.changes) fail(404, 'No share found.');
    }
  }
  return {id: resource, org};
}
