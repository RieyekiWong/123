import {vietyComplete} from './viety-model.js';
import {POLICE_RECORDS} from './chapter-five-data.js';

export const MATTHEW_REQUIRED_IDS=[1,2,3,4,5,6];
export const MATTHEW_EVIDENCE_OPTIONS=[
  {id:'black-wallet',label:{zh:'黑色钱包',en:'Black wallet'}},
  {id:'car-keys',label:{zh:'汽车钥匙',en:'Car keys'}},
  {id:'gas-station-tape',label:{zh:'加油站监控录像带',en:'Gas station surveillance videotape'}},
  {id:'silver-recorder',label:{zh:'银色袖珍录音机',en:'Silver pocket recorder'}},
];
export const MATTHEW_QUESTIONS=[
  {id:1,year:2007,fields:['month','day'],prompt:{zh:'保罗·米勒的录音机，最后一次有明确记录的日期是哪一天？',en:'What is the last date with a clear record for Paul Miller’s recorder?'}},
  {id:2,fields:['missingEvidence'],prompt:{zh:'除了保罗·米勒的录音机，还有哪件证物丢失了？',en:'Apart from Paul Miller’s recorder, which other piece of evidence is missing?'}},
];
export const matthewStarted=state=>vietyComplete(state);
export const caseFolderAvailable=state=>matthewStarted(state)&&state.read.includes('CH5-01');
export const policeAttachmentAvailable=state=>matthewStarted(state)&&state.read.includes('CH5-03');
export const policeInstalled=state=>policeAttachmentAvailable(state)&&state.matthew?.terminalInstalled===true;
export const freshMatthew=()=>({draft:{month:'',day:'',missingEvidence:''},reviews:{},filedSources:[],terminalInstalled:false,section:'cases',query:'',searchShown:false});
const pick=(value,max)=>{const n=Number(value);return typeof value==='string'&&/^\d{1,2}$/.test(value)&&n>=1&&n<=max?String(n):'';};
const draft=raw=>({month:pick(raw?.month,12),day:pick(raw?.day,31),missingEvidence:MATTHEW_EVIDENCE_OPTIONS.some(o=>o.id===raw?.missingEvidence)?raw.missingEvidence:''});
const answerCorrect=(answer,id)=>id===1?answer?.month==='6'&&answer?.day==='2':id===2&&answer?.missingEvidence==='gas-station-tape';
export const matthewQuestionVerified=(state,id)=>matthewStarted(state)&&answerCorrect(state.matthew?.reviews?.[id],id);
// Unauthored question IDs can never count as a completed review.
export const matthewComplete=state=>MATTHEW_REQUIRED_IDS.every(id=>matthewQuestionVerified(state,id));
export function restoreMatthew(raw,state){
  const out={...freshMatthew(),draft:draft(raw?.draft)};
  if(!matthewStarted(state))return out;
  for(const q of MATTHEW_QUESTIONS){const reviewed=draft(raw?.reviews?.[q.id]);if(answerCorrect(reviewed,q.id))out.reviews[q.id]=Object.fromEntries(q.fields.map(field=>[field,reviewed[field]]));}
  out.filedSources=Array.isArray(raw?.filedSources)&&raw.filedSources.includes('CH5-01')&&state.read.includes('CH5-01')?['CH5-01']:[];
  out.terminalInstalled=policeAttachmentAvailable(state)&&raw?.terminalInstalled===true;
  out.section=['cases','evidence','mail'].includes(raw?.section)?raw.section:'cases';
  out.query=typeof raw?.query==='string'?raw.query.slice(0,120):'';out.searchShown=raw?.searchShown===true;
  return out;
}
export function submitMatthew(state){
  if(!matthewStarted(state))return {state,ok:false,errors:MATTHEW_QUESTIONS.map(q=>q.id)};
  const matthew=restoreMatthew(state.matthew,state),next={...state,matthew};
  const errors=[];
  for(const q of MATTHEW_QUESTIONS){
    if(answerCorrect(matthew.draft,q.id))matthew.reviews[q.id]=Object.fromEntries(q.fields.map(field=>[field,matthew.draft[field]]));
    else errors.push(q.id);
  }
  return {state:next,ok:matthewComplete(next),errors};
}
export function fileChapterFiveNews(state,id,folder){
  if(!matthewStarted(state)||id!=='CH5-01'||folder!=='unresolved-cases'||!state.read.includes(id)||state.matthew.filedSources.includes(id))return state;
  return {...state,matthew:{...state.matthew,filedSources:[...state.matthew.filedSources,id]}};
}
export function installPoliceTerminal(state){
  if(!policeAttachmentAvailable(state)||policeInstalled(state))return state;
  return {...state,matthew:{...state.matthew,terminalInstalled:true,section:'cases'}};
}
export function searchPoliceEvidence(state,query){
  if(!policeInstalled(state))return [];
  const q=String(query??'').normalize('NFKC').trim().toLowerCase();if(!q)return [];
  const compact=s=>String(s).toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
  if(!compact(q))return [];
  return POLICE_RECORDS.filter(record=>{
    const prefix=q.match(/^ev(?:[-\s]?(\d{0,4}))?$/i);
    if(prefix)return compact(record.evidenceCode).startsWith(compact(q));
    return [record.title.zh,record.title.en,record.owner?.zh||'',record.owner?.en||''].some(term=>compact(term).includes(compact(q)));
  });
}
