import {useState,useEffect,useRef,type FormEvent} from 'react';
import {ArrowRight,Pause,Play,Check,Send,Flower2} from 'lucide-react';

type Props={
  api:<T>(action:string,body?:Record<string,unknown>)=>Promise<T>;
  org:number; owner:boolean; name:string; user:number; community:string;
  people:{id:number;name:string}[]; resources:number; page:string;
  open:(page:'Goals'|'Acti-Roll'|'Resources'|'Diary'|'Messages'|'Members')=>void;
};
type Goal={id:number;title:string;cadence:string;due:string;actual:number;target:number;version:number};
type Bucket={bucket:string;total:number;created:number;edits:number;reads:number};
type Stats={goals:Goal[];activity:Bucket[];released:boolean;detailed:boolean};
type Note={id:number;day:string;note:string};
type Message={id:number;author:number;body:string;sent:string};
const today=()=>new Date().toISOString().slice(0,10);
const dateLabel=(s:string)=>new Date(s+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
function data(e:FormEvent<HTMLFormElement>){
  e.preventDefault();return Object.fromEntries(new FormData(e.currentTarget));
}

export function Hub(p:Props){
  const {org,api,page,owner}=p;
  const chat=page==='Messages',diary=page==='Diary',home=page==='Home',roll=page==='Acti-Roll';
  const [peer,setPeer]=useState(0);
  const [personal,setPersonal]=useState(false);
  const [period,setPeriod]=useState(today().slice(0,7));
  const [stats,setStats]=useState<Stats>();
  const [messages,setMessages]=useState<Message[]>([]);
  const [notes,setNotes]=useState<Note[]>([]);
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  const [version,setVersion]=useState(0);
  const [synced,setSynced]=useState('');
  const [analysis,setAnalysis]=useState(0);
  const [review,setReview]=useState(false);
  const [index,setIndex]=useState(0);
  const [playing,setPlaying]=useState(false);
  const end=useRef<HTMLDivElement>(null);
  const params={org,personal,period,peer:peer||null};
  const editable=owner||personal;
  const valid=/^\d{4}(-(?:0[1-9]|1[0-2]))?$/.test(period);
  useEffect(()=>{
    let live=true,waiting=false;
    async function sync(){
      if(waiting||!valid)return;
      waiting=true;
      try{
        const response=await api<any>(chat?'conversation':diary?'journal':'stats',params);
        if(!live)return;
        if(chat)setMessages(response);
        else if(diary)setNotes(response);
        else setStats(response);
        setSynced(new Date().toLocaleTimeString());
      }catch(e){
        if(live){setStats(undefined);setMessages([]);setNotes([]);setStatus(String(e));}
      }finally{waiting=false;}
    }
    void sync();
    const timer=chat||home?window.setInterval(()=>{if(!document.hidden)void sync();},chat?4000:20000):undefined;
    return ()=>{live=false;clearInterval(timer);};
  },[org,personal,period,peer,version,page]);
  useEffect(()=>{if(end.current)end.current.scrollTop=end.current.scrollHeight;},[messages.at(-1)?.id]);
  useEffect(()=>{
    if(!playing)return;
    const timer=setTimeout(()=>{if(index===3)setPlaying(false);else setIndex(index+1);},4800);
    return ()=>clearTimeout(timer);
  },[playing,index]);
  function reset(){
    setStats(undefined);setIndex(0);setPlaying(false);setReview(false);setAnalysis(0);setStatus('');setSynced('');
  }
  async function save(action:string,body:Record<string,unknown>,notice:string,form?:HTMLFormElement){
    setBusy(true);setStatus('');
    try{
      await api(action,{...params,...body});
      form?.reset();setStatus(notice);setVersion(v=>v+1);
    }catch(e){setStatus(String(e));}finally{setBusy(false);}
  }
  const notice=<div className="status" role="status">{busy?'Saving…':status}</div>;
  if(diary)return <fieldset disabled={busy}>{notice}
    <section><small>For your account · Across all organisations</small><h2>What do you want to remember?</h2>
      <p>Only you can open these entries through the app. Local database files are unencrypted. Use sample notes only.</p>
      <form onSubmit={e=>save('writeNote',data(e),'Entry saved.',e.currentTarget)}>
        <label>Entry date<input required type="date" name="day" defaultValue={today()}/></label>
        <label>Reflection<textarea name="note" required maxLength={4000} rows={4} placeholder="A small win, a question, a next step…"/></label>
        <button className="primary">Save entry</button>
      </form>
    </section>
    {notes.map(n=><section key={n.id}><div className="row between"><small>{dateLabel(n.day)}</small>
      <button onClick={()=>confirm('Permanently delete this entry?')&&save('deleteNote',{id:n.id},'Entry deleted.')}>Delete entry</button></div>
      <p style={{whiteSpace:'pre-wrap'}}>{n.note}</p></section>)}
  </fieldset>;
  if(chat)return <fieldset disabled={busy}>{notice}<section>
    <label>Conversation<select aria-label="Conversation" value={peer} onChange={e=>{setPeer(+e.target.value);setMessages([]);setSynced('');setStatus('');}}>
      <option value={0}>Everyone in {p.community}</option>
      {p.people.filter(m=>m.id!==p.user).map(m=><option key={m.id} value={m.id}>Direct · {m.name} #{m.id}</option>)}
    </select></label>
    <p>{peer?'Only the two participants can read this thread in the app.':'All current and future members can read this room.'} Local storage · No end-to-end encryption · Last 80 messages</p>
    <div className="thread" ref={end} role="log">
      {!messages.length&&synced&&<p>Start the conversation.</p>}
      {messages.map(m=><article key={m.id} className={m.author===p.user?'mine':''}>
        <strong>{p.people.find(x=>x.id===m.author)?.name||'Former member'} #{m.author}</strong> <time>{new Date(m.sent).toLocaleString()}</time>
        <div style={{whiteSpace:'pre-wrap'}}>{m.body}</div></article>)}
    </div>
    <form key={peer} onSubmit={e=>save('sendMessage',data(e),'Sent.',e.currentTarget)}>
      <label>{peer?'Direct message':'Room message'}<textarea required name="body" maxLength={2000} rows={2}/></label>
      <button className="primary"><Send/>Send message</button>
    </form><p>Checks every 4 seconds while visible · {synced}</p>
  </section></fieldset>;
  const goals=stats?.goals||[],done=goals.filter(g=>g.actual>=g.target);
  const missed=goals.filter(g=>g.due<today()&&g.actual<g.target);
  const activity=stats?.activity||[];
  const sum=(key:'total'|'created'|'edits'|'reads')=>activity.reduce((n,b)=>n+b[key],0);
  const peak=Math.max(1,...activity.map(a=>a.total));
  const year=period.length===4;
  const title=year?period:new Date(period+'-01T00:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
  const graph=<div className="chart">{goals.map(g=><div key={g.id} className="line">
    <div className="row between"><strong>{g.title}</strong>{g.actual} achieved / {g.target} planned</div>
    <progress aria-label={g.title} max={g.target} value={Math.min(g.target,g.actual)}/>
    <time>{g.cadence} · Due {dateLabel(g.due)}</time>
  </div>)}</div>;
  const activityGraph=<div className="bars" aria-label="Recorded actions over time">
    {Array.from({length:year?12:new Date(Date.UTC(+period.slice(0,4),+period.slice(5),0)).getUTCDate()},(_,i)=>{
      const key=period+'-'+String(i+1).padStart(2,'0');
      const n=activity.find(a=>a.bucket===key)?.total||0;
      return <div key={key} role="img" title={key+' · '+n} aria-label={key+' · '+n+' actions'} style={{height:n?100*n/peak+'%':'2px'}}/>;
    })}
  </div>;
  const slides=[
    [personal?p.name:p.community,'Your Acti-Roll for '+title+' · '+p.community],
    [sum('total')+' actions',sum('created')+' resources created · '+sum('edits')+' edits · '+sum('reads')+' reads. Other actions include invitations and sharing.'],
    [done.length+' goals reached',done.length?'A moment to recognise the work behind these numbers.':'Every plan starts with a first step.'],
    ['Carry it forward','Which small action would make the next period easier?']
  ];
  return <fieldset disabled={busy}>{notice}
    {!home&&<div className="choices">
      <label>Perspective<select value={personal?'personal':'org'} onChange={e=>{reset();setPersonal(e.target.value==='personal');}}>
        <option value="org">Organisation</option><option value="personal">My activity</option>
      </select></label>
      <label>Period<select value={year?'year':'month'} onChange={e=>{reset();setPeriod(e.target.value==='year'?period.slice(0,4)||today().slice(0,4):(period.slice(0,4)||today().slice(0,4))+today().slice(4,7));}}>
        <option value="month">Monthly</option><option value="year">Annual</option></select></label>
      {year?<label>Year<select value={period} onChange={e=>{reset();setPeriod(e.target.value);}}>
        {Array.from({length:21},(_,i)=>new Date().getUTCFullYear()+5-i).map(y=><option key={y}>{y}</option>)}
      </select></label>:<label>Month<input type="month" value={period} onChange={e=>{reset();setPeriod(e.target.value);}}/></label>}
    </div>}
    {home&&<>
      <section className="sunrise"><small>{p.community} · {title}</small><h2>Welcome back,<br/>{p.name}.</h2>
        <div className="row"><button onClick={()=>p.open('Goals')}>Plan a goal <ArrowRight/></button><button onClick={()=>p.open('Diary')}>Write a reflection</button></div>
      </section>
      <div className="tiles">{([['Members',p.people.length],['Resources',p.resources],['Goals',done.length],['Acti-Roll',stats?sum('total'):'…']] as const).map(([dest,n],i)=>
        <button key={dest} onClick={()=>p.open(dest)}><small>{['Members','Accessible resources','Goals reached','Recorded actions'][i]}</small><em>{n}</em>{dest} →</button>)}</div>
      <section><h2>Activity this month</h2><p>Successful resource, invitation and organisation actions · UTC · Updated {synced||'on connection'}</p>
        {activityGraph}<div className="row between"><time>Day 1</time><time>Peak · {peak*(activity.length?1:0)} actions</time><time>Month end</time></div>
        <p>{sum('created')} created · {sum('edits')} edits · {sum('reads')} reads. Activity refreshes every 20 seconds. Refresh the page for membership and resource counts.</p>
      </section>
    </>}
    {page==='Goals'&&<>
      {editable&&<section><small>{personal?'Personal · In this organisation':'Owner planning'}</small><h2>Set a measurable goal</h2>
        <form key={period+String(personal)} onSubmit={e=>{
          const body=data(e);
          if(!String(body.due).startsWith(period)){setStatus('Choose a due date in '+title+' or switch the period.');return;}
          save('addGoal',{...body,target:Number(body.target)},'Goal added.',e.currentTarget);
        }}>
          <label>Goal name<input name="title" required maxLength={150} placeholder="Mentor 12 new members"/></label>
          <div className="choices"><label>Planning cycle<select name="cadence"><option>Weekly</option><option>Monthly</option><option>Annual</option></select></label>
          <label>Target quantity<input required name="target" type="number" min={1} max={1000000000} defaultValue={1}/></label>
          <label>Due date<input required name="due" type="date" defaultValue={today().startsWith(period)?today():period+(year?'-12-31':'-01')}/></label></div>
          <button className="primary">Add goal</button>
        </form></section>}
      <section><h2>{stats?.detailed?'Plan and progress':'Completed goals'} · {title}</h2>
        <p>Grouped by due date. Progress shows the latest recorded value. {personal?'Only you can see your personal goals.':owner?'Changes withdraw previously shared reports for affected periods.':'The owner reviews shortfalls before releasing a report.'}</p>
        {stats&&!goals.length&&<p>No goals to display for this period.</p>}
        {graph}
        {editable&&goals.map(g=><form key={g.id+'-'+g.version} className="row" onSubmit={e=>save('progress',{id:g.id,version:g.version,actual:Number(data(e).actual)},'Progress saved.')}>
          <label>Achieved · {g.title}<input type="number" name="actual" min={0} max={1000000000} required defaultValue={g.actual}/></label>
          <button><Check/>Update progress</button></form>)}
      </section>
    </>}
    {roll&&stats&&<>
      <section className={'sunrise story '+(playing?'playing':'')}>
        <small>Acti-Roll · {title} · 0{index+1} / 04</small>
        <article key={index} aria-live="polite"><Flower2/><h2>{slides[index][0]}</h2><p>{slides[index][1]}</p>
          {index===1&&activity.length>0&&activityGraph}
          {index===2&&done.slice(0,3).map(g=><div key={g.id} className="win">{g.title} · {g.actual} / {g.target}<progress value={g.target} max={g.target} aria-label={g.title}/></div>)}
        </article>
        <div className="row"><button disabled={!index} onClick={()=>{setPlaying(false);setIndex(index-1);}}>Back</button>
          <button onClick={()=>{if(index===3&&!playing)setIndex(0);setPlaying(!playing);}}>{playing?<Pause/>:<Play/>}{playing?'Pause':'Play story'}</button>
          {index<3?<button onClick={()=>setIndex(index+1)}>Next</button>:<button onClick={()=>{setPlaying(false);setReview(true);setAnalysis(0);}}>Explore analytics</button>}</div>
      </section>
      <p>UTC activity · Goals due in this period · Diary and message contents excluded</p>
      {review&&<section><small>Optional review · {analysis+1} / 3</small>
        <div className="row reviewNav">{['Targets','Activity','Next steps'].map((name,i)=><button key={i} aria-pressed={analysis===i} onClick={()=>setAnalysis(i)}>{name}</button>)}
        <button onClick={()=>setReview(false)}>Close review</button></div>
        {analysis===0&&<><h2>From plan to performance</h2>
        {!stats.detailed&&<p>Only completed goals are visible until the owner shares the review.</p>}
        {graph}
        {stats.detailed&&<>
          <p>{done.length} of {goals.length} reached · {missed.length} overdue · {goals.length-done.length-missed.length} still open</p>
        </>}</>}
        {analysis===1&&<><h2>{sum('total')} recorded actions</h2>{activityGraph}
          <p>{year?'January to December':'First to last day'} · {sum('created')} resources created · {sum('reads')} reads · {sum('edits')} edits</p>
          {activity.map(a=><div className="row between line" key={a.bucket}><time>{a.bucket}</time><strong>{a.total} actions</strong></div>)}</>}
        {analysis===2&&<><h2>Next period</h2>
          {!stats.detailed&&<p>Ask the owner for the reviewed plan before evaluating shortfalls.</p>}
          {stats.detailed&&<>
          {missed.map(g=><p key={g.id}><strong>{g.title}</strong> · {g.target-g.actual} remaining. Plan a weekly checkpoint and review barriers before carrying the remaining work forward.</p>)}
          {!missed.length&&<p>{goals.length?'Record what helped and choose the next milestone.':'Set a measurable goal to see a comparison here.'}</p>}
          {missed.length>0&&<p>Suggested starting point · {Math.ceil((missed[0].target-missed[0].actual)/(year?12:4))} units per {year?'month':'week'} for “{missed[0].title}” if you carry it forward for one {year?'year':'month'}.</p>}
          </>}<button onClick={()=>p.open('Goals')}>Open planner</button></>}
          {owner&&!personal&&goals.length>0&&<><p>Owner review · {stats.released?'Shared with members.':'Only you can see incomplete goals. Sharing includes all titles, quantities and deadlines in this period.'}</p>
            {!stats.released&&<button onClick={()=>confirm('Share this period’s complete goal report with all organisation members?')&&save('publishReview',{versions:goals.map(g=>[g.id,g.version])},'Report shared.')}>Share reviewed report</button>}</>}
      </section>}
    </>}
  </fieldset>;
}
