import { noraComplete, noraNameOptions } from './nora-model.js';
import { unlockedChapter as priorChapter } from './annie-model.js';

const text=(zh,en)=>({zh,en});
const norm=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
export const vietyStarted=state=>noraComplete(state)&&state.vietyInstall?.started===true&&state.vietyInstall.progress===100;
export const availableChapter=state=>vietyComplete(state)?5:vietyStarted(state)?4:priorChapter(state);
export const VIETY_QUESTIONS=[
  {id:1,fields:['initiation'],prompt:text('位体教新成员正式入教的仪式叫什么？','What is the ceremony for formally joining the Viety Church called?')},
  {id:2,fields:['recording'],prompt:text('位体教将教徒在坦言礼中留下的录音称为什么？','What does the Viety Church call the recordings members leave during the Confession Rite?')},
  {id:3,fields:['archive'],prompt:text('2000年记忆星期日结束后，未能确认归属的录像带转交到了哪里？','Where were the videotapes of unconfirmed ownership transferred after Memory Sunday in 2000?')},
  {id:4,fields:['programme'],prompt:text('丹尼尔·默瑟资助的长期就业援助项目叫什么？',"What is the long-term employment assistance program funded by Daniel Mercer called?")},
  {id:5,fields:['officerSurname','officerGiven'],prompt:text('谁负责调查保罗·米勒的命案？','Who is investigating Paul Miller’s homicide?')},
];
const fields=VIETY_QUESTIONS.flatMap(q=>q.fields);
export const VIETY_GUIDE_DELAY=5*60*1000;
export const freshViety=()=>({draft:Object.fromEntries(fields.map(field=>[field,''])),reviews:{},launchSeen:false,endPromptShown:false,enteredAt:null,guideReady:false,homicideGuideReady:false});
const sanitize=raw=>Object.fromEntries(fields.map(field=>[field,typeof raw?.[field]==='string'?raw[field].slice(0,500):'']));
function answerMatches(id,draft){
  if(!draft||typeof draft!=='object')return false;
  const d=sanitize(draft);
  if(id===1)return ['初识礼','firstmeetingrite'].includes(norm(d.initiation));
  if(id===2)return ['见证录音','testimonyrecording','testimonyrecordings'].includes(norm(d.recording));
  if(id===3)return ['湖区资料保存中心','lakedistrictrecordspreservationcentre','lakedistrictrecordspreservationcenter'].includes(norm(d.archive));
  if(id===4)return ['新生计划','newlifeprogramme','newlifeprogram'].includes(norm(d.programme));
  if(id===5)return ['里德','reed'].includes(norm(d.officerSurname))&&['马修','matthew'].includes(norm(d.officerGiven));
  return false;
}
function matches(state,id,draft){return vietyStarted(state)&&answerMatches(id,draft);}
export const vietyQuestionVerified=(state,id)=>matches(state,id,state.viety?.reviews?.[id]);
export const visibleVietyQuestions=state=>vietyStarted(state)?VIETY_QUESTIONS.filter(q=>q.id<5||state.read.includes('CH4-13')||vietyQuestionVerified(state,5)):[];
export const vietyComplete=state=>vietyStarted(state)&&VIETY_QUESTIONS.every(q=>answerMatches(q.id,state.viety?.reviews?.[q.id]));
export const vietyGuideReady=state=>vietyStarted(state)&&state.viety?.guideReady===true;
export const vietyHomicideGuideReady=state=>vietyStarted(state)&&state.viety?.homicideGuideReady===true&&[1,2,3,4].every(id=>vietyQuestionVerified(state,id));
export function advanceVietyGuideClock(state,now=Date.now()){
  if(!vietyStarted(state)||!state.viety?.launchSeen||!Number.isFinite(now)||now<0)return false;
  let changed=false;
  if(!Number.isFinite(state.viety.enteredAt)){state.viety.enteredAt=now;changed=true;}
  if(!state.viety.guideReady&&now-state.viety.enteredAt>=VIETY_GUIDE_DELAY){state.viety.guideReady=true;changed=true;}
  return changed;
}
export function restoreViety(raw,state){
  const out={...freshViety(),draft:sanitize(raw?.draft)};
  if(!vietyStarted(state))return out;
  for(const q of VIETY_QUESTIONS)if(matches(state,q.id,raw?.reviews?.[q.id]))out.reviews[q.id]=sanitize(raw.reviews[q.id]);
  out.launchSeen=raw?.launchSeen===true;
  out.enteredAt=Number.isFinite(raw?.enteredAt)&&raw.enteredAt>=0?raw.enteredAt:null;
  out.guideReady=out.launchSeen&&out.enteredAt!==null&&raw?.guideReady===true;
  const reviewed={...state,viety:out};
  out.homicideGuideReady=[1,2,3,4].every(id=>vietyQuestionVerified(reviewed,id))&&(raw?.homicideGuideReady===true||!vietyQuestionVerified(reviewed,5));
  out.endPromptShown=raw?.endPromptShown===true&&VIETY_QUESTIONS.every(q=>matches(state,q.id,out.reviews[q.id]));
  return out;
}
export function submitViety(state){
  if(!vietyStarted(state))return {state,ok:false,errors:VIETY_QUESTIONS.map(q=>q.id),milestones:[]};
  const viety=restoreViety(state.viety,state),next={...state,viety},errors=[],milestones=[];
  for(const q of visibleVietyQuestions(next)){
    if(matches(next,q.id,viety.draft)){
      if(!vietyQuestionVerified(state,q.id))milestones.push({id:'viety-'+String(q.id).padStart(2,'0'),verified:true});
      viety.reviews[q.id]=Object.fromEntries(q.fields.map(field=>[field,viety.draft[field]]));
    }else errors.push(q.id);
  }
  if([1,2,3,4].every(id=>vietyQuestionVerified(next,id))&&!vietyQuestionVerified(next,5))viety.homicideGuideReady=true;
  return {state:next,ok:vietyComplete(next),errors,milestones};
}
const option=(id,zh,en,aliases=[])=>({id,label:text(zh,en),aliases:[zh,en,...aliases]});
const choices={
  initiation:[option('初识礼','初识礼',"The First Meeting Rite",['First Meeting Rite']),option('坦言礼','坦言礼',"The Confession Rite",['Confession Rite']),option('记忆星期日','记忆星期日','Memory Sunday')],
  recording:[option('见证录音','见证录音','Testimony Recording',['Testimony Recordings']),option('采访录音','采访录音','Interview recording'),option('课程录音','课程录音','Lesson recording'),option('旧录像','旧录像','Old videotape')],
  archive:[option('湖区资料保存中心','湖区资料保存中心',"Lake District Records Preservation Center",['Lake District Records Preservation Center','Lake District Records Preservation Centre']),option('河湾社区中心','河湾社区中心',"Riverbend Community Center",['Riverbend Community Centre']),option('青鸟照相馆','青鸟照相馆','Bluebird Photo'),option('雪梨镇图书馆','雪梨镇图书馆','Snowley Town Library')],
  programme:[option('新生计划','新生计划',"New Life Program",['New Life Program','New Life Programme']),option('记忆星期日','记忆星期日','Memory Sunday'),option('记忆修复服务','记忆修复服务','Memory restoration service'),option('免费心理教育项目','免费心理教育项目',"Free psychological education program",['Free psychological education programme'])],
};
export function vietyAnswerOptions(state,field){
  if(!visibleVietyQuestions(state).some(q=>q.fields.includes(field)))return [];
  if(!['officerSurname','officerGiven'].includes(field))return choices[field]||[];
  const surname=field==='officerSurname',pool=new Map(noraNameOptions(state,surname?'authorSurname':'authorGiven').map(o=>[o.id,o]));
  for(const [sid,sz,se,gid,gz,ge] of [['reed','里德','Reed','matthew','马修','Matthew'],['hudson','哈德森','Hudson','thomas','托马斯','Thomas'],['mercer','默瑟','Mercer','daniel','丹尼尔','Daniel'],['miller','米勒','Miller','paul','保罗','Paul']]){
    const id=surname?sid:gid;pool.set(id,option(id,surname?sz:gz,surname?se:ge));
  }
  return [...pool.values()].sort((a,b)=>a.label.en.localeCompare(b.label.en,'en',{sensitivity:'base'}));
}
export const vietyChoiceId=(state,field,raw=state.viety?.draft?.[field])=>vietyAnswerOptions(state,field).find(o=>[o.id,...o.aliases].some(v=>norm(v)===norm(raw)))?.id||'';
