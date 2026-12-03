import {globalPersonNameOptions} from './person-name-options.js';
import { chapter2Started } from './chapter-access.js';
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
  {id:7,fields:['destination'],prompt:text('2007年的招聘巴士被安排前往哪里？','Where was the recruitment bus scheduled to go in 2007?')},
  {id:8,fields:['officerSurname','officerGiven'],prompt:text('2007年7月11日，负责处理白色巴士拦截事件的警员是谁？','On 11 July 2007, which police officer handled the white bus interception?')},
  {id:9,fields:['records'],prompt:text('安妮在2019年调查什么记录而受到关注？','What records was Annie investigating in 2019 that drew attention?')},
  // Reserved design slots only. No unapproved final questions or answers ship.
  {id:10,fields:[],requiresPrerequisites:54},
  {id:11,fields:[],requiresPrerequisites:54},
];
export const ANNIE_REQUIRED_IDS = [1,2,3,4];
export const ANNIE_BACKFILL_IDS = [5,6,7,8];
const fields = [...ANNIE_QUESTIONS.flatMap(q=>q.fields),'officer'];
export function freshAnnie() { return {draft:Object.fromEntries(fields.map(f=>[f,''])),reviews:{}}; }
export function sanitizeAnnieDraft(raw) {
  return Object.fromEntries(fields.map(f=>[f,typeof raw?.[f]==='string'?raw[f].slice(0,500):'']));
}
export function visibleAnnieQuestions(state) { return chapter2Started(state) ? ANNIE_QUESTIONS.filter(q=>q.id<=(annieComplete(state)?9:ANNIE_REQUIRED_IDS.length)) : []; }
function matches(state,id,draft) {
  if(!chapter2Started(state) || !draft || typeof draft!=='object')return false;
  const d=Object.fromEntries(fields.map(f=>[f,norm(draft[f])]));
  if(id===1)return ['walker','沃克'].includes(d.surname) && ['lucy','露西'].includes(d.given);
  if(id===2)return ['湖区设施管理公司','lakedistrictfacilitiesmanagementcompany'].includes(d.company);
  if(id===3)return ['约半年','半年','约六个月','六个月','约6个月','6个月','halfa year','halfayear','abouthalfayear','sixmonths','aboutsixmonths','6months','about6months'].map(norm).includes(d.tenure);
  if(id===4)return ['面包店经营者','面包店店主','经营面包店','沃克面包店经营者','沃克面包店店主','bakeryowner','bakeryoperator','ownerofwalkerbakery'].includes(d.occupation);
  if(id===5)return ['雪梨镇旧湖区松林路47号','47PinewoodRoadOldLakeDistrictSnowley','47PinewoodRoadSnowleyOldLakeDistrict','SnowleyOldLakeDistrict47PinewoodRoad'].map(norm).includes(d.dormitory);
  if(id===6)return ['位体教','vietychurch'].includes(d.controller);
  if(id===7)return ['旧湖区','oldlakedistrict'].includes(d.destination);
  if(id===8)return ['里德','reed'].includes(d.officerSurname)&&['马修','matthew'].includes(d.officerGiven);
  // Question 9 still has no approved answer.
  return false;
}
export function annieQuestionVerified(state,id) { return matches(state,id,state.annie?.reviews?.[id]); }
export function annieComplete(state) { return ANNIE_REQUIRED_IDS.every(id=>annieQuestionVerified(state,id)); }
export function unlockedChapter(state) { return !chapter2Started(state) ? 1 : annieComplete(state) ? 3 : 2; }
export function restoreAnnie(raw,state) {
  const out={draft:sanitizeAnnieDraft(raw?.draft),reviews:{}};
  for(const id of ANNIE_REQUIRED_IDS)if(matches(state,id,raw?.reviews?.[id]))out.reviews[id]=sanitizeAnnieDraft(raw.reviews[id]);
  if(annieComplete({...state,annie:out}))for(const id of ANNIE_BACKFILL_IDS)if(matches(state,id,raw?.reviews?.[id]))out.reviews[id]=sanitizeAnnieDraft(raw.reviews[id]);
  return out;
}
export function submitAnnie(state) {
  if(!chapter2Started(state))return {state,ok:false,errors:[...ANNIE_REQUIRED_IDS],milestones:[]};
  const annie=restoreAnnie(state.annie,state),errors=[],milestones=[];
  for(const id of ANNIE_REQUIRED_IDS) {
    if(matches(state,id,annie.draft)) {
      if(id===1&&!annieQuestionVerified(state,1))milestones.push({id:'annie-01',verified:true,source:'NEWS-018'});
      const keys=ANNIE_QUESTIONS.find(q=>q.id===id).fields;
      annie.reviews[id]=Object.fromEntries(keys.map(f=>[f,annie.draft[f]]));
    } else errors.push(id);
  }
  const next={...state,annie};
  if(annieComplete(state))for(const id of ANNIE_BACKFILL_IDS){
    const keys=ANNIE_QUESTIONS.find(q=>q.id===id).fields;
    if(!keys.some(f=>annie.draft[f].trim()))continue;
    if(matches(next,id,annie.draft))annie.reviews[id]=Object.fromEntries(keys.map(f=>[f,annie.draft[f]]));
    else errors.push(id);
  }
  return {state:next,ok:annieComplete(next),errors,milestones};
}
// The full candidate pool is available immediately; research determines the answer, not unlocks.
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
  if(!chapter2Started(state))return [];
  const options=new Map();
  for(const [surname,sz,se,given,gz,ge,sources]of discoveredNames){
    const id=field==='surname'?surname:given,label=field==='surname'?text(sz,se):text(gz,ge);
    options.set(id,{id,label,aliases:[label.zh,label.en]});
  }
  return [...options.values()].sort((a,b)=>a.label.en.localeCompare(b.label.en,'en',{sensitivity:'base'}));
}

// Stable answer choices never reveal which sources were read; later unanswered questions remain unverified.
const option = (id,zh,en,seen,aliases=[],all=[]) => ({id,label:text(zh,en),seen,aliases:[zh,en,...aliases],all});
const lakeCompany=option('湖区设施管理公司','湖区设施管理公司','Lake District Facilities Management Company',['NEWS-007','NEWS-017','NEWS-018','NEWS-024']);
const bluebird=option('青鸟照相馆','青鸟照相馆','Bluebird Photo',['profile','directory','reply'],['Bluebird Photo Studio']);
const riverbend=option('河湾社区中心','河湾社区中心','Riverbend Community Centre',['NEWS-007','NEWS-017']);
const oldLake=option('雪梨镇旧湖区','雪梨镇旧湖区','Snowley Old Lake District',['NEWS-017','NEWS-018'],['旧湖区','Old Lake District']);
const viety=option('位体教','位体教','Viety Church',['NEWS-004','NEWS-011','NEWS-012']);
const birch=option('桦树街6号','桦树街6号','6 Birch Street',['directory','reply'],['桦树街 6 号']);
const answerChoices={
  company:[lakeCompany,bluebird,riverbend,viety,
    option('湖区就业援助基金会','湖区就业援助基金会','Lake District Employment Assistance Foundation',[]),
    option('雪梨镇图书馆','雪梨镇图书馆','Snowley Town Library',[]),
    option('沃克面包店','沃克面包店','Walker Bakery',[])],
  tenure:[
    option('约一个月','约一个月','About one month',['NEWS-018'],['一个月','onemonth']),
    option('约半年','约半年','About six months',['NEWS-007','NEWS-018','NEWS-024'],['半年','约六个月','六个月','约6个月','6个月','halfayear','abouthalfayear','sixmonths','aboutsixmonths','6months','about6months']),
    option('约十一年','约十一年','About eleven years',['NEWS-007'],['十一年','elevenyears']),
    option('约十六年','约十六年','About sixteen years',['NEWS-024'],['十六年','sixteenyears']),
    option('约三个月','约三个月','About three months',[]),
    option('约一年','约一年','About one year',[]),
    option('约两年','约两年','About two years',[]),
  ],
  occupation:[
    option('餐馆经营者','餐馆经营者','Restaurant owner',[]),
    option('学校教师','学校教师','School teacher',[]),
    option('医院护士','医院护士','Hospital nurse',[]),
    option('图书馆管理员','图书馆管理员','Librarian',[]),
    option('社区志愿者','社区志愿者','Community volunteer',[]),
    option('旅馆员工','旅馆员工','Hotel employee',[]),
    option('杂货店经营者','杂货店经营者','Grocery shop owner',[]),
    option('面包店经营者','面包店经营者','Bakery owner',['NEWS-034'],['面包店店主','经营面包店','沃克面包店经营者','沃克面包店店主','bakeryowner','bakeryoperator','ownerofwalkerbakery'],['NEWS-024']),
    option('照相馆经营者','照相馆经营者','Photography shop owner',['profile','directory','reply']),
    option('新闻记者','新闻记者','News reporter',['weekly','profile','NEWS-007','NEWS-011','NEWS-012','NEWS-034']),
    option('设施维护助理','设施维护助理','Facilities maintenance assistant',['NEWS-017']),
  ],
  dormitory:[oldLake,birch,riverbend,option('雪梨镇旧湖区松林路47号','雪梨镇旧湖区松林路47号','47 Pinewood Road, Old Lake District, Snowley',['CH4-14'],['47 Pinewood Road, Snowley Old Lake District','Snowley Old Lake District 47 Pinewood Road'])],
  controller:[lakeCompany,viety,riverbend],
  destination:[riverbend,option('旧湖区','旧湖区','Old Lake District',[]),bluebird],
  records:[
    option('招聘广告','招聘广告','Recruitment adverts',['NEWS-017','NEWS-024']),
    option('寻人启事','寻人启事','Missing-person notices',['NEWS-018','NEWS-024']),
    option('失踪者家属来信','失踪者家属来信','Letters from missing people’s families',['NEWS-024']),
    option('录像带','录像带','Videotapes',['NEWS-004']),
  ],
};
export function annieAnswerOptions(state,field) {
  if(!visibleAnnieQuestions(state).some(q=>q.fields.includes(field)))return [];
  if(['officerSurname','officerGiven'].includes(field))return globalPersonNameOptions(field);
  if(['surname','officerSurname'].includes(field))return annieNameOptions(state,'surname');
  if(['given','officerGiven'].includes(field))return annieNameOptions(state,'given');
  return answerChoices[field] || [];
}
export function annieChoiceId(state,field,raw=state.annie?.draft?.[field]) {
  if(!norm(raw))return '';
  return annieAnswerOptions(state,field).find(o=>[o.id,...o.aliases].some(alias=>norm(alias)===norm(raw)))?.id || '';
}
export function unmappedAnnieDraft(state) {
  const visible=visibleAnnieQuestions(state).flatMap(q=>q.id===8?[...q.fields,'officer']:q.fields);
  return Object.entries(state.annie?.draft || {}).filter(([field,value])=>visible.includes(field) && value && !annieChoiceId(state,field,value));
}
