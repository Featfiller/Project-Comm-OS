import {useState,useEffect} from 'react';

const palette={tone:'System',accent:'#a6192e',font:'System',size:'15',avatar:'#832c3d'};
export function useLook(id?:number){
  const key='community-look-'+id;
  const [revision,setRevision]=useState(0);
  let prefs={...palette};
  try{prefs={...prefs,...JSON.parse(localStorage.getItem(key)||'{}')};}catch{}
  function set(field:string,value:string){
    localStorage.setItem(key,JSON.stringify({...prefs,[field]:value}));
    setRevision(revision+1);
  }
  const style={'--paint':prefs.accent,'--avatar':prefs.avatar,'--type':prefs.font==='System'?'system-ui':prefs.font,'--size':prefs.size+'px'} as React.CSSProperties;
  const panel=<section><h2>Appearance</h2><p>Saved for this account in this browser.</p>
    <div className="choices">
      <label>Lighting<select value={prefs.tone} onChange={e=>set('tone',e.target.value)}>{['System','Light','Dark'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Typeface<select value={prefs.font} onChange={e=>set('font',e.target.value)}>{['System','Georgia','Trebuchet MS','Verdana','Arial'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Reading size<select value={prefs.size} onChange={e=>set('size',e.target.value)}>{[15,17,19,21].map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Accent · {prefs.accent}<input type="color" value={prefs.accent} onChange={e=>set('accent',e.target.value)}/></label>
      <label>Avatar · {prefs.avatar}<input type="color" value={prefs.avatar} onChange={e=>set('avatar',e.target.value)}/></label>
    </div></section>;
  return {panel,style,tone:prefs.tone};
}

export function Editor({initial}:{initial?:string}){
  const [value,set]=useState(initial||'');
  const [preview,show]=useState(false);
  const templates={
    'Meeting notes':'Purpose\n\nDecisions\n\nActions · Owner · Deadline\n\nNext meeting',
    'Fellowship brief':'Who can apply\n\nBenefits\n\nSelection criteria\n\nDeadline and contact',
    'Community project':'Community need\n\nPeople affected\n\nProposed response\n\nBudget\n\nHow we measure impact',
    'Weekly update':'Highlights\n\nProgress against goals\n\nBlockers\n\nNext week',
    'Story outline':'Opening scene\n\nThe challenge\n\nWhat changed\n\nEvidence\n\nCall to action'
  };
  return <><label>Start from a template<select value="" onChange={e=>{
    if(e.target.value&&(!value||confirm('Replace your draft text?')))set(e.target.value);
  }}><option value="">Choose a template</option>{Object.entries(templates).map(([name,v])=><option key={name} value={v}>{name}</option>)}</select></label>
    <label>Content<textarea name="content" rows={9} value={value} onChange={e=>set(e.target.value)} maxLength={20000}/></label>
    <div className="row between"><span>{value.trim()?value.trim().split(/\s+/).length:0} words · {value.length}/20000</span>
      <button type="button" onClick={()=>show(!preview)}>{preview?'Close preview':'Preview text'}</button></div>
    {preview&&<div className="content">{value}</div>}</>;
}

export function Pending({api,org,cancel}:{api:Function;org:number;cancel:(id:number)=>void}){
  const [rows,set]=useState<{name:string;id:number;role:string}[]>([]);
  const [error,fail]=useState(false);
  useEffect(()=>{let live=true;api('pending',{org}).then((v:typeof rows)=>{if(live)set(v);}).catch(()=>{if(live)fail(true);});return ()=>{live=false;};},[org]);
  if(error)return <p>Could not retrieve invitations.</p>;
  return <>{rows.map(i=><div key={i.id} className="line row"><strong>{i.name} · {i.role} · Pending</strong>
    <button onClick={()=>confirm('Withdraw invitation for '+i.name+'?')&&cancel(i.id)}>Withdraw</button></div>)}</>;
}

export function Guide(){
  const topics=[
    ['How do I invite someone?','Ask them to register first. Open Members, enter the registered email and choose a role. They accept under Organisations.'],
    ['How do I share a note?','Open Resources, choose the note and save edits. In Resource access, choose Share beside an editor or viewer. Owners and administrators already have access.'],
    ['How do I track a goal?','Open Goals and choose My activity. Pick a date in the selected period, add a target and update the achieved quantity. Owners can also plan for the organisation.'],
    ['How do I review our month?','In Acti-Roll, choose a period and play the story. On the last slide choose Explore analytics. The owner can release the full report.'],
    ['Who can see my messages?','Everyone in the organisation can read the room. Direct threads are limited to the participants in the app. Database operators can read stored content.'],
    ['How do I check history?','Owners and administrators can open Security Vault, verify the audit chain and filter the recent events.']
  ];
  const [q,ask]=useState('');
  return <section><h2>Comm Guide</h2><p>Local help · Search the walkthroughs</p>
    <input aria-label="Find help" placeholder="Try “goals” or “share”" value={q} onChange={e=>ask(e.target.value)}/>
    {topics.filter(t=>t.join(' ').toLowerCase().includes(q.toLowerCase().trim())).map(([title,body])=><details key={title} className="line"><summary>{title}</summary><p>{body}</p></details>)}
  </section>;
}
