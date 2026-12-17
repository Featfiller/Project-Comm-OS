import { createHash } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

type Scope = number | null;
type Outcome = 'success' | 'denied';
interface Event {
  scope: number;
  seq: number;
  time: string;
  actor: number | null;
  action: string;
  target: string;
  outcome: Outcome;
  previous: string;
}
interface Entry extends Event { hash: string }
interface Head { seq: number; hash: string }

const genesis: Head = { seq: 0, hash: '0'.repeat(64) };

// Scope 0 holds identity events. Organisation IDs are positive.
export function initAudit(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS audit_heads (
      scope INTEGER PRIMARY KEY CHECK(scope >= 0),
      seq INTEGER NOT NULL CHECK(seq > 0),
      hash TEXT NOT NULL CHECK(length(hash) = 64)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS audit_events (
      scope INTEGER NOT NULL CHECK(scope >= 0),
      seq INTEGER NOT NULL CHECK(seq > 0),
      time TEXT NOT NULL,
      actor INTEGER,
      action TEXT NOT NULL,
      target TEXT NOT NULL,
      outcome TEXT NOT NULL CHECK(outcome IN ('success','denied')),
      previous TEXT NOT NULL CHECK(length(previous) = 64),
      hash TEXT NOT NULL CHECK(length(hash) = 64),
      PRIMARY KEY (scope, seq)
    ) STRICT;
    CREATE TRIGGER IF NOT EXISTS audit_no_update BEFORE UPDATE ON audit_events
      BEGIN SELECT RAISE(ABORT, 'Append-only audit'); END;
    CREATE TRIGGER IF NOT EXISTS audit_no_delete BEFORE DELETE ON audit_events
      BEGIN SELECT RAISE(ABORT, 'Append-only audit'); END;
    CREATE TRIGGER IF NOT EXISTS audit_append BEFORE INSERT ON audit_events
      WHEN NEW.seq != COALESCE((SELECT MAX(seq) FROM audit_events WHERE scope = NEW.scope), 0) + 1
      BEGIN SELECT RAISE(ABORT, 'Invalid audit sequence'); END;
  `);
}

function digest(e: Event) {
  // Fixed field order and types, independent of database column order.
  return createHash('sha256').update(JSON.stringify([
    'community-os/audit/v1', e.scope, e.seq, e.time, e.actor,
    e.action, e.target, e.outcome, e.previous,
  ])).digest('hex');
}

function verify(scope: number, entries: Entry[], head: Head) {
  let previous = genesis.hash;
  for (const [index, e] of entries.entries()) {
    if (e.scope !== scope || e.seq !== index + 1 || e.previous !== previous || digest(e) !== e.hash) {
      return false;
    }
    previous = e.hash;
  }
  return entries.length === head.seq && previous === head.hash;
}

function inspect(db: DatabaseSync, org: Scope) {
  if (org !== null && (!Number.isSafeInteger(org) || org <= 0)) throw new Error('Invalid audit scope');
  const scope = org ?? 0;
  const entries = db.prepare('SELECT * FROM audit_events WHERE scope = ? ORDER BY seq').all(scope) as unknown as Entry[];
  const head = (db.prepare('SELECT seq, hash FROM audit_heads WHERE scope = ?').get(scope) as unknown as Head | undefined) ?? genesis;
  return { scope, entries, head, valid: verify(scope, entries, head) };
}

// Call inside the same transaction as the authorised change. Use only
// server-defined action labels and opaque identifiers for targets.
export function record(db: DatabaseSync, org: Scope, actor: number | null, action: string, target: string, outcome: Outcome) {
  const { scope, head, valid } = inspect(db, org);
  if (!valid) throw Object.assign(new Error('Audit integrity check failed'), { status: 503 });
  const seq = head.seq + 1;
  const time = new Date().toISOString();
  const hash = digest({ scope, seq, time, actor, action, target, outcome, previous: head.hash });
  db.prepare(`INSERT INTO audit_events(scope, seq, time, actor, action, target, outcome, previous, hash)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(scope, seq, time, actor, action, target, outcome, head.hash, hash);
  db.prepare(`INSERT INTO audit_heads(scope, seq, hash) VALUES (?, ?, ?)
              ON CONFLICT(scope) DO UPDATE SET seq=excluded.seq, hash=excluded.hash`)
    .run(scope, seq, hash);
}

export function report(db: DatabaseSync, org: Scope) {
  const { scope, entries, head, valid } = inspect(db, org);
  const checks = [{ name: 'Stored history matches its checkpoint', passed: valid }];
  const first = entries[0];
  if (valid && first) {
    // Controlled verification tests on copies only. Never alter persisted history.
    checks.push(
      { name: 'Modified event detected', passed: !verify(scope, [{ ...first, action: first.action + '!' }, ...entries.slice(1)], head) },
      { name: 'Missing last event detected', passed: !verify(scope, entries.slice(0, -1), head) },
    );
    if (entries.length > 1) {
      checks.push({ name: 'Reordered events detected', passed: !verify(scope, entries.slice().reverse(), head) });
    }
  }
  const events = entries.slice(-100).reverse().map(({ seq, time, actor, action, target, outcome }) =>
    ({ seq, time, actor, action, target, outcome }));
  return { valid, count: entries.length, events, checks };
}
