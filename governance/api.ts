import { answerGuide } from './guide/answer.ts';
import { initPlans, plans } from './plans.ts';
import express from 'express';
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { initWorkspace, workspace, roleOf } from './workspace.ts';
import { initAudit, record, report } from './audit.ts';

const digest = (value:string) => createHash('sha256').update(value).digest('hex');
const token = () => randomBytes(32).toString('hex');
const derive = (password:string,salt:string) => new Promise<Buffer>((resolve,reject) =>
  scrypt(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024},
    (err,key)=>err ? reject(err) : resolve(key)));
const cookie = {httpOnly:true,sameSite:'strict' as const,path:'/'};
const duration = 8*3600000;
const operations = new Set('guide journal writeNote deleteNote register login logout me profile home createOrg respond invite role remove overview createResource read edit share revoke audit stats addGoal progress publishReview conversation sendMessage pending cancelInvite'.split(' '));
const scoped = new Set('invite role remove overview createResource read edit share revoke audit stats addGoal progress publishReview conversation sendMessage pending cancelInvite'.split(' '));
function fail(status:number,message:string):never { throw Object.assign(new Error(message),{status}); }
function nameOf(name:unknown) {
  if(typeof name !== 'string' || !name.trim() || name.includes('\0') || name.trim().length>80)
    fail(400,'Enter a name of 1 to 80 characters.');
  return name.trim();
}
const positive = (n:unknown):n is number => typeof n==='number' && Number.isSafeInteger(n) && n>0;

export function createApp(db:DatabaseSync) {
  db.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS users(
      id INTEGER PRIMARY KEY, name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 80),
      email TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, hash TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions(
      digest TEXT PRIMARY KEY, user INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
    ) STRICT;`);
  initWorkspace(db);
  initAudit(db);
  initPlans(db);
  const app=express();
  app.disable('x-powered-by');
  app.use((req,res,next)=>{
    res.set({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"});
    if(req.hostname!=='localhost' && req.hostname!=='127.0.0.1') return res.status(403).end();
    if(req.headers.origin && req.headers.origin!=='http://'+req.headers.host)
      return res.status(403).json({error:'Use the local app origin.'});
    next();
  });
  let busy=0;
  let attempts:number[]=[];
  app.post('/api/:action',express.json({limit:'160kb'}),async(req,res,next)=>{
    const action=req.params.action;
    if(!operations.has(action)) return res.status(404).json({error:'Unknown operation.'});
    const b=req.body;
    if(!req.is('application/json') || !b || Array.isArray(b)) return res.status(400).json({error:'Send a JSON object.'});
    const session=digest(req.headers.cookie?.match(/(?:^|; *)comm=([a-f0-9]{64})(?:;|$)/)?.[1] || '');
    const auth=action==='register'||action==='login';
    const email=typeof b.email==='string'?b.email.trim().toLowerCase():'';
    let salt=token(), key:Buffer|undefined, user:any;
    let actor:number|null=null, org:number|null=null;
    let target='account', issued='';
    try {
      if(auth) {
        attempts=attempts.filter(t=>t>Date.now()-60000);
        if(busy>=3 || attempts.length>=40) return res.status(429).json({error:'Please retry in a minute.'});
        attempts.push(Date.now());
        if(action==='login') user=db.prepare('SELECT * FROM users WHERE email=?').get(email);
        salt=user?.salt ?? salt;
        if(typeof b.password==='string' && b.password.length>=12 && b.password.length<=128) {
          busy++;
          try { key=await derive(b.password,salt); } finally { busy--; }
        }
      }
      // No await within the transaction. Roll back business changes before logging a denial.
      db.exec('BEGIN IMMEDIATE');
      try {
        let result:any;
        if(auth) {
          if(action==='register') {
            if(!key || email.length>254 || !/^[^\s@\0]+@[^\s@\0]+\.[^\s@\0]+$/.test(email))
              fail(400,'Provide an email and a password of 12 to 128 characters.');
            const name=nameOf(b.name);
            const row=db.prepare('INSERT INTO users(name,email,salt,hash) VALUES (?,?,?,?) ON CONFLICT(email) DO NOTHING')
              .run(name,email,salt,key.toString('hex'));
            if(!row.changes) fail(409,'Account unavailable. Try signing in.');
            user={id:Number(row.lastInsertRowid),name,email};
          } else if(!user || !key || !timingSafeEqual(key,Buffer.from(user.hash,'hex'))) fail(401,'Invalid email or password.');
          actor=Number(user.id);

          issued=token();
          db.prepare('DELETE FROM sessions WHERE digest=? OR expires<=?').run(session,Date.now());
          db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(digest(issued),actor,Date.now()+duration);
          result={id:actor,email,name:user.name};
        } else {
          user=db.prepare('SELECT u.id,u.email,u.name FROM sessions s JOIN users u ON s.user=u.id WHERE s.digest=? AND s.expires>?').get(session,Date.now());
          if(!user) fail(401,'Sign in to continue.');
          actor=Number(user.id);
          if(b.expectedUser!==undefined&&b.expectedUser!==actor) fail(401,'Account changed. Refresh this tab.');
          if(scoped.has(action)) {
            if(!positive(b.org)) fail(400,'Select an organisation.');
            if(db.prepare('SELECT id FROM orgs WHERE id=?').get(b.org)) org=b.org;
            target='org:'+b.org;
            if(['read','edit','share','revoke'].includes(action) && positive(b.id)) target='resource:'+b.id;
            if(['role','remove','share','revoke'].includes(action) && positive(b.user)) target+=' member:'+b.user;
          }
          switch(action) {
            case 'stats': case 'addGoal': case 'progress': case 'publishReview': case 'conversation': case 'sendMessage': case 'pending': case 'cancelInvite': case 'journal': case 'writeNote': case 'deleteNote':
              result=plans(db,actor,action,b);
              if(action==='sendMessage'||action==='conversation'||(['addGoal','progress'].includes(action)&&b.personal===true)){
                org=null; target='private';
              }
              if(action==='publishReview') target='period:'+b.period;
              break;
            case 'guide': result=answerGuide(db,actor,b); break;
            case 'me': result=user; break;
            case 'profile':
              user.name=nameOf(b.name);
              db.prepare('UPDATE users SET name=? WHERE id=?').run(user.name,actor);
              result=user; break;
            case 'logout':
              db.prepare('DELETE FROM sessions WHERE digest=?').run(session);
              result={ok:true}; break;
            case 'audit':
              if(!['Owner','Administrator'].includes(roleOf(db,b.org,actor) || '')) fail(403,'Administrator privileges required.');
              result=report(db,org); break;
            default:
              result=workspace(db,actor,action,b);
              if(action==='createOrg') {org=result.org;target='org:'+org;}
              if(action==='createResource') target='resource:'+result.id;
              if(action==='invite'||action==='respond') {org=result.org;target='invite:'+result.id;}
              if(action==='role'||action==='invite') target+=' '+b.role;
              if(action==='respond') target+=b.accept?' accepted':' declined';
          }
        }
        if(!['guide','me','home','overview','stats','journal','conversation','pending'].includes(action) && !(action==='audit' && !result.valid))
          record(db,org,actor,action,target,'success');
        db.exec('COMMIT');
        if(issued) res.cookie('comm',issued,{...cookie,maxAge:duration});
        if(action==='logout') res.clearCookie('comm',cookie);
        return res.json(result);
      } catch(e:any) {
        db.exec('ROLLBACK');
        if(![400,401,403,404,409].includes(e.status)) throw e;
        db.exec('BEGIN IMMEDIATE');
        try { record(db,org,actor,action,target,'denied'); db.exec('COMMIT'); }
        catch(error) { db.exec('ROLLBACK'); throw error; }
        return res.status(e.status).json({error:e.message});
      }
    } catch(e) { next(e); }
  });
  app.use('/api',(_req,res)=>res.status(404).json({error:'Unknown operation.'}));
  const errors:express.ErrorRequestHandler=(e,_req,res,_next)=>{
    const status=[400,413,503].includes(e.status)?e.status:500;
    res.status(status).json({error:status===503?'Audit verification failed. Changes paused.':status===500?'Operation failed.':'Invalid request.'});
  };
  app.use(errors);
  return app;
}
