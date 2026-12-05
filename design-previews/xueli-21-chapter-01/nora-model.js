import { chapter2Started } from './chapter-access.js';
import { annieComplete, annieNameOptions } from './annie-model.js';
import { CHOICE_OPTIONS } from './notebook-choices.js';

const text=(zh,en)=>({zh,en});
const norm=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
export const NORA_QUESTIONS=[
  {id:1,fields:['employeeSurname','employeeGiven'],prompt:text('2006年静水旅馆五楼事件中，负责开门的员工是谁？','Who opened the room in the 2006 fifth-floor incident at Stillwater Hotel?')},
  {id:2,fields:['position'],prompt:text('诺拉在静水旅馆担任什么职位？','What was Nora’s position at Stillwater Hotel?')},
  {id:3,fields:['observation'],prompt:text('诺拉一开始发现了旅馆有什么奇怪的地方？','What did Nora initially find strange about the hotel?')},
  {id:4,fields:['authorSurname','authorGiven'],prompt:text('谁是《隔壁老王》博客的真正作者？','Who is the real author of the blog The Wang Next Door?')},
  // No later questions or answers have been authored for this playtest.
  ...[5,6,7,8,9].map(id=>({id,fields:[],futureChapter:true})),
  ...[10,11].map(id=>({id,fields:[],requiresPrerequisites:54})),
];
const fields=NORA_QUESTIONS.flatMap(q=>q.fields);
export const noraStarted=state=>chapter2Started(state)&&annieComplete(state);
export const freshNora=()=>({draft:Object.fromEntries(fields.map(f=>[f,''])),reviews:{},blogAnswers:null});
export const sanitizeNoraDraft=raw=>Object.fromEntries(fields.map(f=>[f,typeof raw?.[f]==='string'?raw[f].slice(0,500):'']));
export const visibleNoraQuestions=state=>noraStarted(state)?NORA_QUESTIONS.filter(q=>q.id<=4):[];
function answerMatches(id,draft) {
  if(!draft||typeof draft!=='object')return false;
  const d=Object.fromEntries(fields.map(f=>[f,norm(draft[f])]));
  if(id===1)return ['bell','贝尔'].includes(d.employeeSurname)&&['nora','诺拉'].includes(d.employeeGiven);
  if(id===2)return ['nightreceptionist','nightfrontdesk','夜班前台'].includes(d.position);
  if(id===3)return ['clearedearly','房间被提前清空','b','b房间被提前清空','broomswereclearedearly'].includes(d.observation);
  if(id===4)return ['parker','帕克'].includes(d.authorSurname)&&['noel','诺尔'].includes(d.authorGiven);
  return false;
}
function matches(state,id,draft) {return noraStarted(state)&&answerMatches(id,draft);}
export const noraQuestionVerified=(state,id)=>matches(state,id,state.nora?.reviews?.[id]);
export const noraOpeningVerified=state=>noraStarted(state)&&[1,2,3].every(id=>answerMatches(id,state.nora?.reviews?.[id]));
export const noraComplete=state=>noraStarted(state)&&[1,2,3,4].every(id=>answerMatches(id,state.nora?.reviews?.[id]));
const openingMatches=(state,draft)=>noraStarted(state)&&[1,2,3].every(id=>answerMatches(id,draft));
// The blog is a once-earned discovery, separate from formal notebook reviews.
export const noraBlogAvailable=state=>noraStarted(state)&&(noraOpeningVerified(state)||openingMatches(state,state.nora?.blogAnswers)||openingMatches(state,state.nora?.draft));
export function restoreNora(raw,state) {
  const out={draft:sanitizeNoraDraft(raw?.draft),reviews:{},blogAnswers:null};
  const reviewed={...state,nora:out};
  for(const id of [1,2,3,4])if(matches(reviewed,id,raw?.reviews?.[id]))out.reviews[id]=sanitizeNoraDraft(raw.reviews[id]);
  const earned=[raw?.blogAnswers,out.draft].find(draft=>openingMatches(reviewed,draft));
  if(earned)out.blogAnswers=Object.fromEntries(NORA_QUESTIONS.filter(q=>q.id<=3).flatMap(q=>q.fields).map(field=>[field,sanitizeNoraDraft(earned)[field]]));
  return out;
}
export function submitNora(state) {
  if(!noraStarted(state))return {state,ok:false,errors:[1,2,3,4],milestones:[]};
  const nora=restoreNora(state.nora,state),next={...state,nora},errors=[];
  for(const q of visibleNoraQuestions(next)) {
    if(matches(next,q.id,nora.draft))nora.reviews[q.id]=Object.fromEntries(q.fields.map(f=>[f,nora.draft[f]]));
    else errors.push(q.id);
  }
  const milestones=!noraBlogAvailable(state)&&noraBlogAvailable(next)?[{id:'nora-blog',verified:true}]:[];
  return {state:next,ok:noraComplete(next),errors,milestones};
}

const names=[
  ['hill','希尔','Hill','margaret','玛格丽特','Margaret',['hotel-open-day']],
  [null,null,null,'ruth','露丝','Ruth',['hotel-open-day']],
  ['porter','波特','Porter','james','詹姆斯','James',['hotel-open-day']],
  ['bell','贝尔','Bell','nora','诺拉','Nora',['hotel-open-day','hotel-fifth-floor','hotel-cleared-room']],
  ['brooks','布鲁克斯','Brooks','daniel','丹尼尔','Daniel',['hotel-open-day']],
  ['parker','帕克','Parker','noel','诺尔','Noel',['NEWS-016']],
  ['long','龙','Long','vin-diesel','范迪塞尔','Vin Diesel',['NEWS-016','baking-dragon-profile']],
];
// Reuse the shared pools and include every candidate from this chapter immediately.
// English labels define a stable alphabetic order in both interface languages.
export function noraNameOptions(state,field) {
  if(!noraStarted(state))return [];
  const surname=field.endsWith('Surname'),pool=surname?'surname':'given';
  const options=new Map([...CHOICE_OPTIONS[pool],...annieNameOptions(state,pool)].map(o=>[o.id,o]));
  for(const [sid,sz,se,gid,gz,ge] of names) {
    const id=surname?sid:gid,label=surname?text(sz,se):text(gz,ge);
    if(id)options.set(id,{id,label,aliases:[label.zh,label.en]});
  }
  return [...options.values()].sort((a,b)=>a.label.en.localeCompare(b.label.en,'en',{sensitivity:'base'}));
}
const option=(id,zh,en,aliases=[])=>({id,label:text(zh,en),aliases:[zh,en,...aliases]});
const positions=[
  option('night-receptionist','夜班前台','Night receptionist',['night front desk']),
  option('day-receptionist','日班前台','Day receptionist'),
  option('housekeeper','客房清洁员','Housekeeper'),
  option('manager','值班经理','Duty manager'),
  option('maintenance','设施维护人员','Maintenance worker'),
  option('restaurant','餐厅领班','Restaurant supervisor'),
  option('security','保安','Security guard'),
  option('concierge','礼宾员','Concierge'),
];
const observations=[
  option('locked-rooms','A. 客房经常被锁','A. Guest rooms were often locked'),
  option('cleared-early','B. 房间被提前清空','B. Rooms were cleared early',['B','房间被提前清空']),
  option('changed-register','C. 入住名单被修改','C. The guest register was altered'),
  option('moved-guests','D. 游客被随意换房','D. Guests were moved to different rooms at random'),
];
export function noraAnswerOptions(state,field) {
  if(!visibleNoraQuestions(state).some(q=>q.fields.includes(field)))return [];
  if(/(?:Surname|Given)$/.test(field))return noraNameOptions(state,field);
  return field==='position'?positions:field==='observation'?observations:[];
}
export function noraChoiceId(state,field,raw=state.nora?.draft?.[field]) {
  return norm(raw)?noraAnswerOptions(state,field).find(o=>[o.id,...o.aliases].some(alias=>norm(alias)===norm(raw)))?.id||'':'';
}
