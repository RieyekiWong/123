export const rules={
 first:15, check:[120,240], cooldown:90, pause:300, streak:3, idle:120, stuck:360,
 searchWindow:60, searches:5, misses:3, repeats:3, notes:6, quick:90, quiet:5,
 line:3.6, linger:7, invite:20, tick:250,
 ordinary:['a','b','c','d','e','f'], calm:['d','c4','c5','c6','late','c8','together','here'],
 // Manual observations require both documents, not just a search or a chapter unlock.
 observations:[
  [2,['NEWS-007','NEWS-018'],'dates'],
  [3,['hotel-fifth-floor','hotel-cleared-room'],'pair'],
  [4,['CH4-16'],'evidence'],
  [5,['CH5-CASE-0711','CH5-MAIL-0711'],'mail']
 ]
};
export const interval=()=>rules.check[0]+Math.random()*(rules.check[1]-rules.check[0]);
// Mail IDs describe the incoming message, not necessarily the case just reviewed.
export const resultChapters={'chapter-01':1,'chapter-02':2,'chapter-03':3,'chapter-05':4,'chapter-06-opening':5};
export function resultCopy(m,results,chapter,delivered){
 const script=results[chapter];
 if(!script||!m.enabled||!m.ads||m.off.length===5)return null;
 if(chapter===7&&m.off.length)return {headline:results.partial,lines:script.lines.slice(-2)};
 if(script.lines.some(line=>m.off.includes(+line[0])))return {lines:['5'+script.solo]};
 if(script.waiting&&!delivered)return {...script,lines:[...script.lines.slice(0,-1),script.waiting]};
 return script;
}
export function initial(){return {enabled:true,ads:true,seen:[],off:[],seconds:0,next:rules.first,hold:0,
  closed:0,opens:0,visits:{},lastProgress:0,stage:0,since:0,met:false,declined:false};}
export function noteClose(m){
 m.closed++;
 m.hold=m.seconds+(m.closed>=rules.streak?rules.pause:rules.cooldown);
 if(m.closed>=rules.streak)m.pending='record';
 else if(m.closed===2)m.pending='fastClose';
 m.reopen=true;
}
export function observe(m,action,value,transitions=false){
 if(!m.enabled||m.stage>=7)return;
 if(action==='read'){
  m.visits[value]=(m.visits[value]||0)+1;
  if(m.visits[value]===1)m.lastProgress=m.seconds;
  if(m.visits[value]===rules.repeats)m.pending='again';
 }
 if(action==='search'){
  m.recent=[...(m.recent||[]),m.seconds].filter(x=>m.seconds-x<=rules.searchWindow).slice(-rules.searches);
  m.misses=value?0:(m.misses||0)+1;
  if(m.misses>=rules.misses)m.pending='miss';
  else if(m.recent.length>=rules.searches)m.pending='frequent';
 }
 if(action==='notes'&&value>=rules.notes)m.pending='notes';
 if(action==='answer'){
  if(value){m.lastProgress=m.seconds;m.pending=transitions?null:m.seconds-m.since<rules.quick?'quick':'right';}
  else m.pending='wrong';
 }
 if(action==='personMismatch')m.pending='guess';
}
export function observation(m,read){
 return rules.observations.find(([stage,ids,key])=>stage===m.stage&&!m.seen.includes(key)&&ids.every(id=>read.includes(id)))?.[2];
}
export function choose(m,manual,idle){
 const n=m.stage,unused=k=>k&&!m.seen.includes(k);
 if(!m.enabled||n===7||!n)return;
 if(n===8)return unused('c8')?'c8':manual?'here':undefined;
 if(n>=5||!m.ads){
  const k='c'+n;
  if(rules.calm.includes(k)&&unused(k))return k;
  if(n===6&&unused('late'))return 'late';
  return manual?'together':undefined;
 }
 if(!m.met)return 'invite';
 if(m.declined&&unused('back'))return 'back';
 if(manual&&m.reopen&&unused('reopen'))return 'reopen';
 if(manual&&m.opens<=2&&unused(m.opens===1?'first':'second'))return m.opens===1?'first':'second';
 if(unused(m.pending))return m.pending;
 if(m.finished&&unused('solved'))return 'solved';
 if(idle>=rules.idle&&unused('idle'))return 'idle';
 if(m.seconds-m.lastProgress>=rules.stuck&&unused('stuck'))return 'stuck';
 if(unused('c'+n))return 'c'+n;
 const pool=rules.ordinary.filter(unused);
 return pool[Math.floor(Math.random()*pool.length)]||(manual?'together':undefined);
}
