import {globalPersonNameOptions} from './person-name-options.js';
import {vietyComplete} from './viety-model.js';
import {POLICE_RECORDS,POLICE_DOCUMENTS} from './chapter-five-data.js';
import {CHAPTER_SIX_POLICE} from './chapter-six-data.js';
import {legacyPoliceInstalled,policeDownloadComplete} from './police-installer.js';

export const MATTHEW_REQUIRED_IDS=[1,2,3,4,5,6];
const text=(zh,en)=>({zh,en});
const option=(id,zh,en)=>({id,label:text(zh,en),aliases:[zh,en]});
const norm=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
export const MATTHEW_EVIDENCE_OPTIONS=[option('black-wallet','黑色钱包','Black wallet'),option('car-keys','汽车钥匙','Car keys'),option('gas-station-tape','加油站监控录像带','Gas station surveillance videotape'),option('silver-recorder','银色袖珍录音机','Silver pocket recorder')];
export const MATTHEW_QUESTIONS=[
 {id:1,year:2007,fields:['month','day'],prompt:text('保罗·米勒的录音机，最后一次有明确记录的日期是哪一天？','What is the last date with a clear record for Paul Miller’s recorder?')},
 {id:2,fields:['missingEvidence'],prompt:text('除了保罗·米勒的录音机，还有哪件证物丢失了？','Apart from Paul Miller’s recorder, which other piece of evidence is missing?')},
 {id:3,fields:['recipientSurname','recipientGiven'],prompt:text('保罗·米勒命案中的加油站监控录像带，最后被送给了谁？','Who was the gas station surveillance videotape in Paul Miller’s homicide case last delivered to?')},
 {id:4,fields:['withdrawalSurname','withdrawalGiven'],prompt:text('是谁将加油站的投诉登记为「主动撤回」？','Who registered the gas station’s complaint as “voluntarily withdrawn”?')},
 {id:5,fields:['busOwner'],prompt:text('0711事件中，白色巴士登记在谁的名下？','Who was the white bus in incident 0711 registered to?')},
 {id:6,fields:['assistedRite'],prompt:text('0711事件发生前，警局安排协助位体教的哪场宗教活动？','Before incident 0711, which Viety Church religious activity had the police arranged to assist?')},
];
const fieldNames=MATTHEW_QUESTIONS.flatMap(q=>q.fields);
export const matthewStarted=state=>vietyComplete(state);
export const caseFolderAvailable=state=>matthewStarted(state)&&state.read.includes('CH5-01');
// The author now requests automatic download after chapter four. Filing remains independent.
export const policeAttachmentAvailable=state=>matthewStarted(state);
export const policeInstalled=state=>matthewStarted(state)&&state.matthew?.terminalInstalled===true&&(policeDownloadComplete(state)||legacyPoliceInstalled(state));
// This controls the mystery contact's help/attachment delivery only. The notice
// itself is searchable and readable as soon as the terminal is installed.
export const policeWorkNoticeAvailable=state=>policeInstalled(state)&&state.read.includes('CH5-MAIL-0711')&&state.matthew.mail0711Read===true;
const freshLookup=()=>({query:'',searchShown:false});
export const freshMatthew=()=>({draft:Object.fromEntries(fieldNames.map(f=>[f,''])),reviews:{},filedSources:[],terminalInstalled:false,section:'cases',query:'',searchShown:false,sectionQueries:{cases:freshLookup(),evidence:freshLookup(),mail:freshLookup()},mail0711Read:false});
const pick=(value,max)=>{const n=Number(value);return typeof value==='string'&&/^\d{1,2}$/.test(value)&&n>=1&&n<=max?String(n):'';};
const draft=raw=>Object.fromEntries(fieldNames.map(field=>[field,field==='month'?pick(raw?.[field],12):field==='day'?pick(raw?.[field],31):typeof raw?.[field]==='string'?raw[field].slice(0,500):'']));
export const matthewNameOptions=(state,field)=>matthewStarted(state)?globalPersonNameOptions(field):[];
const organisations=[option('lake-facilities','湖区设施管理公司','Lake District Facilities Management Company'),option('lake-employment-foundation','湖区就业援助基金会','Lake District Employment Assistance Foundation'),option('viety-church','位体教','Viety Church'),option('bluebird-photo','青鸟照相馆','Bluebird Photo')];
const rites=[option('first-meeting','初识礼',"The First Meeting Rite"),option('confession','坦言礼',"The Confession Rite"),option('memory-sunday','记忆星期日','Memory Sunday'),option('technological-baptism','科技洗礼','Technological Baptism')];
export function matthewAnswerOptions(state,field){
 if(!matthewStarted(state))return [];
 if(/(?:Surname|Given)$/.test(field))return matthewNameOptions(state,field);
 return field==='missingEvidence'?MATTHEW_EVIDENCE_OPTIONS:field==='busOwner'?organisations:field==='assistedRite'?rites:[];
}
export const matthewChoiceId=(state,field,raw=state.matthew?.draft?.[field])=>matthewAnswerOptions(state,field).find(o=>[o.id,...o.aliases].some(v=>norm(v)===norm(raw)))?.id||'';
const correctAnswers={
 2:{missingEvidence:['gas-station-tape','加油站监控录像带','Gas station surveillance videotape']},
 3:{recipientSurname:['price','普莱斯'],recipientGiven:['alan','艾伦']},
 4:{withdrawalSurname:['cole','科尔'],withdrawalGiven:['brian','布莱恩']},
 5:{busOwner:['lake-facilities','湖区设施管理公司','Lake District Facilities Management Company']},
 6:{assistedRite:['technological-baptism','科技洗礼','Technological Baptism']},
};
const correctKeys=Object.fromEntries(Object.entries(correctAnswers).map(([id,fields])=>[id,Object.fromEntries(Object.entries(fields).map(([f,aliases])=>[f,new Set(aliases.map(norm))]))]));
function answerCorrect(state,answer,id){
 if(id===1)return answer?.month==='6'&&answer?.day==='2';
 const correct=correctKeys[id];return !!correct&&Object.entries(correct).every(([f,keys])=>keys.has(norm(answer?.[f])));
}
export const matthewQuestionVerified=(state,id)=>matthewStarted(state)&&answerCorrect(state,state.matthew?.reviews?.[id],id);
export const matthewComplete=state=>matthewStarted(state)&&MATTHEW_REQUIRED_IDS.every(id=>answerCorrect(state,state.matthew?.reviews?.[id],id));
export function restoreMatthew(raw,state){
 const out={...freshMatthew(),draft:draft(raw?.draft)};
 if(!matthewStarted(state))return out;
 for(const q of MATTHEW_QUESTIONS){const reviewed=draft(raw?.reviews?.[q.id]);if(answerCorrect(state,reviewed,q.id))out.reviews[q.id]=Object.fromEntries(q.fields.map(field=>[field,reviewed[field]]));}
 out.filedSources=Array.isArray(raw?.filedSources)&&raw.filedSources.includes('CH5-01')&&state.read.includes('CH5-01')?['CH5-01']:[];
 out.terminalInstalled=policeDownloadComplete(state)||legacyPoliceInstalled(state,raw);
 out.section=['cases','evidence','mail'].includes(raw?.section)?raw.section:'cases';
 const lookup=value=>({query:typeof value?.query==='string'?value.query.slice(0,120):'',searchShown:value?.searchShown===true});
 for(const section of ['cases','evidence','mail'])out.sectionQueries[section]=lookup(raw?.sectionQueries?.[section]);
 Object.assign(out,lookup(raw));out.sectionQueries[out.section]=lookup(out);
 out.mail0711Read=out.terminalInstalled&&state.read.includes('CH5-MAIL-0711')&&raw?.mail0711Read===true;
 return out;
}
export function submitMatthew(state){
 if(!matthewStarted(state))return {state,ok:false,errors:MATTHEW_REQUIRED_IDS};
 const matthew=restoreMatthew(state.matthew,state),next={...state,matthew},errors=[];
 for(const q of MATTHEW_QUESTIONS){if(answerCorrect(next,matthew.draft,q.id))matthew.reviews[q.id]=Object.fromEntries(q.fields.map(field=>[field,matthew.draft[field]]));else errors.push(q.id);}
 return {state:next,ok:matthewComplete(next),errors};
}
export function fileChapterFiveNews(state,id,folder){
 if(!matthewStarted(state)||id!=='CH5-01'||folder!=='unresolved-cases'||!state.read.includes(id)||state.matthew.filedSources.includes(id))return state;
 return {...state,matthew:{...state.matthew,filedSources:[...state.matthew.filedSources,id]}};
}
export function installPoliceTerminal(state){
 if(!policeDownloadComplete(state)||policeInstalled(state))return state;
 return {...state,matthew:{...state.matthew,terminalInstalled:true,section:'cases'}};
}
export function switchPoliceSection(state,section){
 if(!policeInstalled(state)||!['cases','evidence','mail'].includes(section))return state;
 const m=state.matthew,queries={...m.sectionQueries,[m.section]:{query:m.query,searchShown:m.searchShown}};
 return {...state,app:'police',doc:null,matthew:{...m,section,sectionQueries:queries,...(queries[section]||freshLookup())}};
}
export function finishPoliceMail(state){
 if(!policeInstalled(state)||state.doc!=='CH5-MAIL-0711'||!state.read.includes(state.doc)||state.matthew.mail0711Read)return state;
 return {...state,matthew:{...state.matthew,mail0711Read:true}};
}
export function searchPoliceEvidence(state,query){
 if(!policeInstalled(state))return [];
 const q=String(query??'').normalize('NFKC').trim().toLowerCase();if(!norm(q))return [];
 return [...POLICE_RECORDS,...CHAPTER_SIX_POLICE.filter(d=>d.policeSection==='evidence'&&matthewComplete(state))].filter(record=>/^ev(?:[-\s]?\d)*(?:[-\s]\d*)?$/i.test(q)?norm(record.evidenceCode).startsWith(norm(q)):[record.title.zh,record.title.en,record.owner?.zh||'',record.owner?.en||''].some(term=>norm(term).includes(norm(q))));
}
export function searchPoliceDocuments(state,section,query){
 if(!policeInstalled(state))return [];
 if(section==='evidence')return searchPoliceEvidence(state,query);
 const key=norm(query);if(!key||!['cases','mail'].includes(section))return [];
 return [...POLICE_DOCUMENTS,...CHAPTER_SIX_POLICE].filter(d=>{
  if(d.policeSection!==section||d.chapter===6&&(!matthewComplete(state)||section==='mail'&&state.chapterSix?.entered!==true)||d.unlockRule==='police-notice-available'&&!policeWorkNoticeAvailable(state))return false;
  if(d.searchTerms.some(term=>norm(term)===key))return true;
  // Full-text matching is confined to the newly unlocked records in the SAME private mailbox.
  // Chapter-five indices and the public browser never use this collection or fallback.
  if(d.chapter!==6||section!=='mail')return false;
  const haystack=norm([d.title.zh,d.title.en,d.mail.from.zh,d.mail.from.en,d.mail.to.zh,d.mail.to.en,...d.paragraphs.zh,...d.paragraphs.en].join(' '));
  return String(query).normalize('NFKC').trim().split(/\s+/u).map(norm).filter(Boolean).every(term=>haystack.includes(term));
 });
}
