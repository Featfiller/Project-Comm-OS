import type { DatabaseSync } from 'node:sqlite';
import { roleOf } from './workspace.ts';

export function initPlans(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS plans(
      id INTEGER PRIMARY KEY, context INTEGER NOT NULL REFERENCES orgs(id), org INTEGER REFERENCES orgs(id), author INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL, cadence TEXT NOT NULL, due TEXT NOT NULL, target INTEGER NOT NULL,
      actual INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 1
    ) STRICT;
    CREATE TABLE IF NOT EXISTS journal(
      id INTEGER PRIMARY KEY, author INTEGER NOT NULL REFERENCES users(id), day TEXT NOT NULL, note TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS messages(
      id INTEGER PRIMARY KEY, org INTEGER NOT NULL REFERENCES orgs(id), author INTEGER NOT NULL REFERENCES users(id),
      recipient INTEGER REFERENCES users(id), body TEXT NOT NULL, sent TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS conversation ON messages(org,recipient,id);
    CREATE TABLE IF NOT EXISTS reviews(
      org INTEGER NOT NULL, period TEXT NOT NULL, snapshot TEXT NOT NULL, PRIMARY KEY(org,period)
    ) STRICT;
  `);
}

function reject(message:string,status=400):never {
  throw Object.assign(new Error(message),{status});
}
function clean(s:unknown,max:number){
  if(typeof s!=='string'||!s.trim()||s.length>max||s.includes('\0')) reject('Check the text length.');
  return s.trim();
}
function day(s:unknown){
  if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s)||!Number.isFinite(Date.parse(s))||
    new Date(s).toISOString().slice(0,10)!==s) reject('Choose a valid date.');
  return s;
}
function count(n:unknown,min=1){
  if(typeof n!=='number'||!Number.isSafeInteger(n)||n<min||n>1000000000) reject('Enter a whole number from '+min+' to 1 billion.');
  return n;
}

export function plans(db:DatabaseSync,user:number,action:string,b:any){
  if(action==='journal') return db.prepare('SELECT id,day,note FROM journal WHERE author=? ORDER BY day DESC,id DESC').all(user);
  if(action==='writeNote'){
    db.prepare('INSERT INTO journal(author,day,note) VALUES(?,?,?)').run(user,day(b.day),clean(b.note,4000));
    return {ok:true};
  }
  if(action==='deleteNote'){
    if(!db.prepare('DELETE FROM journal WHERE author=? AND id=?').run(user,count(b.id)).changes) reject('Entry unavailable.',404);
    return {ok:true};
  }
  const org=count(b.org);
  const role=roleOf(db,org,user);
  if(!role) reject('Membership required.',403);
  const owner=role==='Owner';
  const manager=owner||role==='Administrator';
  if(action==='pending'||action==='cancelInvite'){
    if(!manager) reject('Manager access required.',403);
    if(action==='pending') return db.prepare(`SELECT i.id,u.name,i.role FROM invites i JOIN users u ON i.recipient=u.id
      WHERE i.org=? AND (? OR i.sender=?)`).all(org,Number(owner),user);
    if(!db.prepare('DELETE FROM invites WHERE org=? AND id=? AND (? OR sender=?)').run(org,count(b.id),Number(owner),user).changes)
      reject('Invitation unavailable.',404);
    return {ok:true};
  }
  if(action==='conversation'||action==='sendMessage'){
    const peer=b.peer===null?null:count(b.peer);
    if(peer!==null && (peer===user||!roleOf(db,org,peer))) reject('Select another current member.',403);
    if(action==='sendMessage'){
      db.prepare('INSERT INTO messages(org,author,recipient,body,sent) VALUES(?,?,?,?,?)')
        .run(org,user,peer,clean(b.body,2000),new Date().toISOString());
      return {ok:true};
    }
    return db.prepare(`SELECT id,author,body,sent FROM messages WHERE org=? AND
      ((? IS NULL AND recipient IS NULL) OR (author=? AND recipient=?) OR (author=? AND recipient=?))
      ORDER BY id DESC LIMIT 80`).all(org,peer,user,peer,peer,user).reverse();
  }
  const period=clean(b.period,7);
  if(!/^\d{4}(-(?:0[1-9]|1[0-2]))?$/.test(period)) reject('Choose a month or year.');
  const personal=b.personal===true;
  if(typeof b.personal!=='boolean') reject('Choose a scope.');
  const scope=personal?null:org;
  const review=personal||owner;
  if(action==='addGoal'||action==='progress'){
    if(!review) reject('The owner manages organisational targets.',403);
    let due:string;
    if(action==='addGoal'){
      due=day(b.due);
      if(!['Weekly','Monthly','Annual'].includes(b.cadence)) reject('Choose a cadence.');
      db.prepare('INSERT INTO plans(context,org,author,title,cadence,due,target) VALUES(?,?,?,?,?,?,?)')
        .run(org,scope,user,clean(b.title,150),b.cadence,due,count(b.target));
    } else {
      const row=db.prepare(`UPDATE plans SET actual=?,version=version+1 WHERE id=? AND context=? AND org IS ?
        AND (org IS NOT NULL OR author=?) AND version=? RETURNING due`).get(count(b.actual,0),count(b.id),org,scope,user,count(b.version));
      if(!row) reject('Goal changed or unavailable. Refresh first.',409);
      due=String(row.due);
    }
    if(!personal) db.prepare('DELETE FROM reviews WHERE org=? AND period IN (?,?)').run(org,due.slice(0,4),due.slice(0,7));
    return {ok:true};
  }
  const goals=db.prepare(`SELECT id,title,due,cadence,target,actual,version FROM plans WHERE context=? AND org IS ?
    AND (org IS NOT NULL OR author=?) AND due LIKE ? ORDER BY due,id`).all(org,scope,user,period+'%');
  if(action==='publishReview'){
    if(!owner||personal) reject('Only the owner can release this review.',403);
    if(JSON.stringify(b.versions)!==JSON.stringify(goals.map(g=>[g.id,g.version]))) reject('The plan changed. Refresh before sharing.',409);
    if(!goals.length) reject('No targets in this period.');
    db.prepare('INSERT OR REPLACE INTO reviews VALUES(?,?,?)').run(org,period,JSON.stringify(goals));
    return {ok:true};
  }
  const released=!personal&&db.prepare('SELECT snapshot FROM reviews WHERE org=? AND period=?').get(org,period)?.snapshot===JSON.stringify(goals);
  const activity=db.prepare(`SELECT substr(time,1,?) AS bucket, count(*) AS total,
    sum(action='createResource') AS created,sum(action='edit') AS edits,sum(action='read') AS reads
    FROM audit_events WHERE scope=? AND time LIKE ? AND outcome='success'
    AND action IN ('read','createResource','edit','share','revoke','respond','invite','createOrg')
    AND (?=0 OR actor=?) GROUP BY bucket ORDER BY bucket`).all(period.length===4?7:10,org,period+'%',Number(personal),user);
  return {activity, released, goals:review||released?goals:goals.filter(g=>Number(g.actual)>=Number(g.target)), detailed:review||released};
}
