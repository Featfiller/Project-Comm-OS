import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { initAudit, record, report } from '../governance/audit.ts';

function fixture() {
  const db = new DatabaseSync(':memory:');
  initAudit(db);
  record(db, null, null, 'login', 'identity', 'denied');
  record(db, 1, 3, 'createOrg', '1', 'success');
  record(db, 1, 3, 'createResource', '11', 'success');
  record(db, 1, 4, 'edit', '11', 'denied');
  return db;
}

test('audit scopes, sequence, append protection and live checks', () => {
  using db = fixture();
  assert.equal(report(db, null).count, 1);
  assert.equal(report(db, 2).count, 0);
  assert.throws(() => report(db, 0));
  assert.throws(() => db.exec("UPDATE audit_events SET action='changed'"), /Append-only/);
  assert.throws(() => db.exec('DELETE FROM audit_events'), /Append-only/);
  assert.throws(() => db.exec('INSERT OR REPLACE INTO audit_events SELECT * FROM audit_events'), /Invalid audit sequence/);
  const result = report(db, 1);
  assert.equal(result.valid, true);
  assert.deepEqual(result.events.map(e => e.seq), [3, 2, 1]);
  assert.equal(result.events[0].outcome, 'denied');
  assert.deepEqual(result.checks.map(c => c.passed), [true, true, true, true]);
});

test('transaction rollback restores both entries and head', () => {
  using db = fixture();
  const before = report(db, 1);
  db.exec('BEGIN');
  record(db, 1, 4, 'edit', '11', 'success');
  db.exec('ROLLBACK');
  assert.deepEqual(report(db, 1), before);
});

for (const [label, sql] of Object.entries({
  modified: "UPDATE audit_events SET outcome='success' WHERE scope=1 AND seq=3",
  reordered: 'UPDATE audit_events SET seq=4 WHERE scope=1 AND seq=1; UPDATE audit_events SET seq=1 WHERE scope=1 AND seq=2; UPDATE audit_events SET seq=2 WHERE scope=1 AND seq=4',
  missing: 'DELETE FROM audit_events WHERE scope=1 AND seq=2',
  truncated: 'DELETE FROM audit_events WHERE scope=1 AND seq=3',
  erased: 'DELETE FROM audit_events WHERE scope=1',
  checkpoint: 'DELETE FROM audit_heads WHERE scope=1',
})) {
  test('detects ' + label + ' audit data and refuses to extend damaged history', () => {
    using db = fixture();
    db.exec('DROP TRIGGER audit_no_update; DROP TRIGGER audit_no_delete;');
    db.exec(sql);
    assert.equal(report(db, 1).valid, false);
    assert.throws(() => record(db, 1, 3, 'read', '11', 'success'), /integrity/);
    assert.equal(report(db, null).valid, true);
  });
}
