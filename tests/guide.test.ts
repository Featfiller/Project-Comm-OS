import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { initAudit } from '../governance/audit.ts';
import { initWorkspace, workspace } from '../governance/workspace.ts';
import { initPlans, plans } from '../governance/plans.ts';
import { answerGuide } from '../governance/guide/answer.ts';
import { topics, topicsFor } from '../governance/guide/topics.ts';
import { roles, pages } from '../governance/guide/schema.ts';

test('Every screen has guidance and every approved example resolves for its audience', () => {
  assert.equal(new Set(topics.map(t => t.id)).size, topics.length);
  assert.deepEqual(new Set(topics.map(t => t.page)), new Set(pages));
  for (const role of [...roles, null]) {
    const {list, match} = topicsFor(role);
    for (const topic of list) {
      if (!role) assert.ok(['Organisations','Account','Comm Guide'].includes(topic.page));
      else assert.ok(!topic.roles || topic.roles.includes(role));
      assert.ok(topic.questions.length);
      for (const q of topic.questions) {
        assert.equal(match(q).topic?.id, topic.id, role + ' / ' + q);
      }
      const result = match(topic.questions[0]);
      for (const suggestion of result.suggestions) {
        assert.ok(list.some(t => t.questions.includes(suggestion)));
      }
    }
    for (const page of new Set(list.map(t => t.page))) {
      assert.equal(match('What can I do here?', undefined, page).topic?.page, page);
    }
  }
});

test('Natural questions, follow-ups and ambiguous terms preserve role boundaries', () => {
  const {match} = topicsFor('Owner');
  for (const [q, id] of [
    ['I want to start a club', 'create-org'], ['How do I invite a new user?', 'invite'],
    ['How can I share a file?', 'share'], ['Send a private message', 'direct-message'],
    ['Can I change the owner of this group?', 'ownership'], ['How do I check denied access?', 'audit-filter'],
    ['Who opened my file?', 'audit-filter'], ['Can I make a voice call?', 'limits'],
    ['What does Acti Roll do?', 'acti-roll'], ['Where is the settings menu?', 'profile'],
    ['Can I delete a message?', 'message-limits'], ['How do I upload a file?', 'resource-limits'],
    ['How do I see my groups?', 'switch'], ['Can I delete my account?', 'close-account']
  ]) assert.equal(match(q).topic?.id, id, q);
  assert.equal(match('What next?', 'invite').topic?.id, 'pending');
  assert.equal(match('Then what?', 'personal-goal').topic?.id, 'progress');
  assert.equal(match('What happens next?', 'acti-roll').topic?.id, 'analytics');
  assert.equal(match('How do I share?').suggestions.length, 2);
  assert.equal(match('Where can I see the weather in Nairobi?').topic, undefined);
  const viewer = topicsFor('Viewer');
  assert.equal(viewer.match('How do I invite a new user?').topic?.id, 'invite-help');
  assert.equal(viewer.match('How can I share a file?').topic?.id, 'share-help');
  assert.equal(viewer.match('Who opened my file?').topic?.id, 'vault-help');
  assert.notEqual(viewer.match('repeat that', 'vault').topic?.id, 'vault');
  assert.equal(topicsFor(null).match('Where should I start?').topic?.id, 'start');
});

function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE users(id INTEGER PRIMARY KEY, name TEXT, email TEXT); INSERT INTO users VALUES (1,'A','a@example.org'),(2,'B','b@example.org')");
  initWorkspace(db);
  initPlans(db);
  initAudit(db);
  workspace(db,1,'createOrg',{name:'First'});
  workspace(db,1,'createOrg',{name:'Second'});
  db.exec("INSERT INTO members VALUES (1,2,'Viewer')");
  return db;
}

test('Live answers recheck membership, sharing and visible titles without sending bodies', t => {
  const db = setup();
  t.after(() => db.close());
  const ask = (question: string) => answerGuide(db,2,{org:1,question});
  assert.throws(() => answerGuide(db,2,{org:2,question:'Where should I start?'}), {status:403});
  assert.throws(() => answerGuide(db,2,{org:1,role:'Owner',question:'What is my role?'}), {status:400});
  assert.match(ask('What is my role?').answer, /Viewer/);
  assert.match(ask('How many members do we have?').answer, /\b2\b/);
  assert.equal(ask('Show private messages').status, 'unknown');
  assert.equal(ask('My password is example').status, 'unknown');
  for (const org of [1,2]) workspace(db,1,'createResource',{org,title:'Manual '+org,content:'Hidden content'});
  const request = 'Find resource: MANUAL';
  assert.doesNotMatch(JSON.stringify(ask(request)),/Manual [12]/);
  const share = {org:1, user:2, id:1};
  workspace(db,1,'share',share);
  const result = ask(request);
  assert.equal(result.links[0].resourceId,1);
  assert.equal(result.links[0].label,'Manual 1');
  assert.doesNotMatch(JSON.stringify(result),/Manual 2|Hidden content/);
  workspace(db,1,'revoke',share);
  assert.doesNotMatch(JSON.stringify(ask(request)),/Manual 1/);
  workspace(db,1,'remove',{org:1,user:2});
  assert.throws(() => ask(request), {status:403});
});

test('Progress respects personal scope, review visibility and withdrawal after a change', t => {
  const db = setup();
  t.after(() => db.close());
  const due = new Date().toISOString().slice(0,10);
  const group = {org:1, period:due.slice(0,7), personal:false};
  const goal = {...group, title:'Private target', due, cadence:'Monthly', target:2};
  plans(db,1,'addGoal',goal);
  plans(db,1,'addGoal',{...goal, personal:true});
  const ask = (user:number, question = 'Show our progress this month') => answerGuide(db,user,{org:1,question}).answer;
  assert.match(ask(1),/0 of 1 reached/);
  assert.match(ask(2),/0 completed/);
  assert.doesNotMatch(ask(2),/of 1|Private target/);
  assert.match(ask(2,'Show my progress this year'),/0 of 0 reached/);
  plans(db,1,'publishReview',{...group, versions:[[1,1]]});
  assert.match(ask(2),/0 of 1 reached/);
  plans(db,1,'progress',{...group, id:1, actual:2, version:1});
  assert.match(ask(2),/1 completed/);
  assert.match(ask(1,'Show my progress this month'),/0 of 1 reached/);
});
