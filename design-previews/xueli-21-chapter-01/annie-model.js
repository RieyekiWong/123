// Chapter two reviews are separate from Churen's appointment deductions.
const text = (zh,en) => ({zh,en});
const norm = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
export const ANNIE_QUESTIONS = [
  {id:1,fields:['surname','given'],prompt:text('安妮一直寻找的妹妹叫什么名字？','What is the full name of the sister Annie has been looking for?')},
  {id:2,fields:['company'],prompt:text('1996年和2007年的招聘活动涉及哪家相同企业？','Which company was involved in the recruitment in both 1996 and 2007?')},
  {id:3,fields:['tenure'],prompt:text('露西失联前在这家公司工作了多久？','Approximately how long did Lucy work for the company before contact was lost?')},
  {id:4,fields:['occupation'],prompt:text('安妮的职业是什么？','What is Annie’s occupation?')},
  {id:5,fields:['dormitory'],prompt:text('员工宿舍的准确地点在哪里？','What is the exact location of the staff dormitory?')},
  {id:6,fields:['controller'],prompt:text('招聘公司的实际控制方是谁？','Who actually controls the recruitment company?')},
  {id:7,fields:['destination'],prompt:text('招聘巴士最终停在哪里？','Where does the recruitment bus finally stop?')},
  {id:8,fields:['officer'],prompt:text('当年处理招聘现场的警员是谁？','Which police officer dealt with the recruitment incident?')},
  {id:9,fields:['records'],prompt:text('安妮在2019年调查什么记录而受到关注？','What records was Annie investigating in 2019 that drew attention?')},
  // Reserved design slots only. No unapproved final questions or answers ship.
  {id:10,fields:[],requiresPrerequisites:54},
  {id:11,fields:[],requiresPrerequisites:54},
];
const fields = ANNIE_QUESTIONS.flatMap(q=>q.fields);
export function freshAnnie() { return {draft:Object.fromEntries(fields.map(f=>[f,''])),reviews:{}}; }
export function sanitizeAnnieDraft(raw) {
  return Object.fromEntries(fields.map(f=>[f,typeof raw?.[f]==='string'?raw[f].slice(0,500):'']));
}
export function visibleAnnieQuestions(state) { return state.completed ? ANNIE_QUESTIONS.filter(q=>q.id<=9) : []; }
const has = (s,...sources) => s.completed === true && sources.every(id=>s.read.includes(id));
function matches(state,id,draft) {
  if(!draft || typeof draft!=='object')return false;
  const d=Object.fromEntries(fields.map(f=>[f,norm(draft[f])]));
  if(id===1)return has(state,'NEWS-018') && ['walker','沃克'].includes(d.surname) && ['lucy','露西'].includes(d.given);
  if(id===2)return has(state,'NEWS-007','NEWS-017') && ['湖区设施管理公司','lakedistrictfacilitiesmanagementcompany'].includes(d.company);
  if(id===3)return has(state,'NEWS-018') && ['约半年','半年','约六个月','六个月','约6个月','6个月','halfa year','halfayear','abouthalfayear','sixmonths','aboutsixmonths','6months','about6months'].map(norm).includes(d.tenure);
  if(id===4)return has(state,'NEWS-034','NEWS-024') && ['面包店经营者','面包店店主','经营面包店','沃克面包店经营者','沃克面包店店主','bakeryowner','bakeryoperator','ownerofwalkerbakery'].includes(d.occupation);
  // Later evidence has not been authored. Drafts never become verified answers.
  return false;
}
export function annieQuestionVerified(state,id) { return matches(state,id,state.annie?.reviews?.[id]); }
export function annieComplete(state) { return [1,2,3].every(id=>annieQuestionVerified(state,id)); }
export function unlockedChapter(state) { return !state.completed ? 1 : annieComplete(state) ? 3 : 2; }
export function restoreAnnie(raw,state) {
  const out={draft:sanitizeAnnieDraft(raw?.draft),reviews:{}};
  for(const id of [1,2,3,4])if(matches(state,id,raw?.reviews?.[id]))out.reviews[id]=sanitizeAnnieDraft(raw.reviews[id]);
  return out;
}
export function submitAnnie(state) {
  if(!state.completed)return {state,ok:false,errors:[1,2,3],milestones:[]};
  const annie=restoreAnnie(state.annie,state),errors=[],milestones=[];
  for(const id of [1,2,3,4]) {
    if(matches(state,id,annie.draft)) {
      if(id===1&&!annieQuestionVerified(state,1))milestones.push({id:'annie-01',verified:true,source:'NEWS-018'});
      const keys=ANNIE_QUESTIONS.find(q=>q.id===id).fields;
      annie.reviews[id]=Object.fromEntries(keys.map(f=>[f,annie.draft[f]]));
    } else if(id<=3)errors.push(id);
  }
  const next={...state,annie};
  return {state:next,ok:annieComplete(next),errors,milestones};
}
// Only names already encountered in readable articles enter the selectors.
const discoveredNames=[
  ['walker','沃克','Walker','annie','安妮','Annie',['NEWS-007','NEWS-018','NEWS-024']],
  ['walker','沃克','Walker','lucy','露西','Lucy',['NEWS-007','NEWS-018','NEWS-024']],
  ['miller','米勒','Miller','paul','保罗','Paul',['NEWS-007','NEWS-024']],
  ['cole','科尔','Cole','margaret','玛格丽特','Margaret',['NEWS-004']],
  ['green','格林','Green','martha','玛莎','Martha',['NEWS-034']],
  ['ward','沃德','Ward','june','朱恩','June',['profile','directory','reply']],
  ['reed','里德','Reed','ada','艾达','Ada',['weekly','profile','NEWS-034']],
];
export function annieNameOptions(state,field) {
  if(!state.completed)return [];
  const options=new Map();
  for(const [surname,sz,se,given,gz,ge,sources]of discoveredNames)if(sources.some(id=>state.read.includes(id))){
    const id=field==='surname'?surname:given,label=field==='surname'?text(sz,se):text(gz,ge);
    options.set(id,{id,label});
  }
  return [...options.values()];
}
