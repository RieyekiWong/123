import {chapterSixQuestionVerified} from './chapter-six-model.js';
import {CHAPTER_SEVEN_DOCUMENTS} from './chapter-seven-data.js';

export const CHAPTER_SEVEN_DURATION=30*60*1000;
export const CHAPTER_SEVEN_IDLE_HINT=45000;
export const SECOND_CURSOR_FILE='desktop-icons/serenity/arrow.png';
const compact=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
const stamp=value=>Number.isFinite(value)&&value>0?value:null;
export const chapterSevenEligible=state=>chapterSixQuestionVerified(state,6);
export const freshChapterSeven=()=>({enteredAt:null,startedAt:null,deadlineAt:null,openingPresented:false,openingNotified:false,urgentOpened:false,ggAnnounced:false,ggPresentedAt:null,lastProgressAt:null,phase:'idle',phaseStartedAt:null,automaticChoices:[],biographyOpened:false,expiryHookFired:false,voiceTriggered:false,draft:{impactPlace:'',buyer:'',ritual:''},reviews:{}});
export const chapterSevenEntered=state=>chapterSevenEligible(state)&&stamp(state.chapterSeven?.enteredAt)!==null;
export const chapterSevenAppAllowed=(state,app)=>!chapterSevenEntered(state)||['desktop','files','browser','casebook','notebook'].includes(app);
export const chapterSevenSourceAllowed=(state,doc)=>!chapterSevenEntered(state)||doc?.sourceType==='public_web'||doc?.id==='CH7-URGENT';
export const chapterSevenCountdownStarted=state=>chapterSevenEntered(state)&&stamp(state.chapterSeven?.startedAt)!==null;
export const chapterSevenDisconnected=(state,now=Date.now())=>chapterSevenCountdownStarted(state)&&now<state.chapterSeven.startedAt+12000;
export function restoreChapterSeven(raw,state){
 const out=freshChapterSeven();if(!chapterSevenEligible(state)||!stamp(raw?.enteredAt))return out;
 out.enteredAt=raw.enteredAt;
 for(const key of ['openingPresented','openingNotified','urgentOpened','ggAnnounced','biographyOpened','expiryHookFired','voiceTriggered'])out[key]=raw[key]===true;
 if(stamp(raw.startedAt)&&raw.startedAt>=out.enteredAt){out.startedAt=raw.startedAt;out.deadlineAt=raw.startedAt+CHAPTER_SEVEN_DURATION;}
 if(out.voiceTriggered&&typeof raw.voicePending==='string')out.voicePending=raw.voicePending.slice(0,120);
 out.ggPresentedAt=out.startedAt?stamp(raw.ggPresentedAt):null;
 out.lastProgressAt=Math.max(out.startedAt||out.enteredAt,stamp(raw.lastProgressAt)||0);
 // A reload resumes the saved automatic selections; it never re-runs them.
 const choices=Array.isArray(raw.automaticChoices)?raw.automaticChoices:[];
 if(out.startedAt&&choices[0]?.question===1&&choices[0]?.index===2){
  out.automaticChoices=[{question:1,index:2}];
  for(let index=0;index<3;index++)if(choices[index+1]?.question===2&&choices[index+1]?.index===index)out.automaticChoices.push({question:2,index});else break;
 }
 out.phase=out.automaticChoices.length===4?'complete':out.automaticChoices.length?'question-2':raw.phase==='question-1'&&out.startedAt?'question-1':'idle';
 out.phaseStartedAt=out.phase==='idle'?null:stamp(raw.phaseStartedAt)||out.startedAt;
 if(out.phase!=='complete')out.biographyOpened=false;
 for(const field of ['impactPlace','buyer','ritual'])out.draft[field]=typeof raw?.draft?.[field]==='string'?raw.draft[field].slice(0,500):'';
 for(const q of CHAPTER_SEVEN_QUESTIONS)if(correctChapterSevenAnswer(raw?.reviews?.[q.id],q))out.reviews[q.id]={[q.field]:raw.reviews[q.id][q.field]};
 return out;
}
export function enterChapterSeven(state,now=Date.now()){
 if(!chapterSevenEligible(state)||chapterSevenEntered(state))return state;
 return {...state,casebookChapter:7,chapterSeven:{...freshChapterSeven(),enteredAt:now,lastProgressAt:now}};
}
export function startChapterSevenCountdown(state,now=Date.now()){
 if(!chapterSevenEntered(state)||chapterSevenCountdownStarted(state))return state;
 return {...state,chapterSeven:{...state.chapterSeven,startedAt:now,deadlineAt:now+CHAPTER_SEVEN_DURATION,lastProgressAt:now}};
}
export function chapterSevenRemaining(state,now=Date.now()){
 if(!chapterSevenCountdownStarted(state))return null;
 return Math.max(0,Math.min(CHAPTER_SEVEN_DURATION,state.chapterSeven.startedAt+CHAPTER_SEVEN_DURATION-now));
}
export function chapterSevenClock(state,now=Date.now()){
 const remaining=chapterSevenRemaining(state,now);if(remaining===null)return '';
 const seconds=Math.ceil(remaining/1000);return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
}
export function chapterSevenSourceAvailable(state,doc){
 if(!chapterSevenEntered(state))return false;
 if(doc.id==='CH7-URGENT')return true;
 if(!chapterSevenCountdownStarted(state))return false;
 if(doc.id==='CH7-NEWS-METEORITE')return true;
 if(doc.id==='CH7-NEWS-FARM')return state.read.includes('CH7-NEWS-METEORITE');
 if(doc.id==='CH7-NEWS-NORTH-RIDGE')return state.read.includes('CH7-NEWS-FARM');
 if(doc.id==='CH7-DYLAN-BIOGRAPHY')return state.chapterSeven.phase==='complete';
 if(['CH7-NEWS-ASCENSION','CH7-ASCENSION-BOOKLET'].includes(doc.id))return state.read.includes('CH7-DYLAN-BIOGRAPHY');
 if(doc.id==='CH7-NEWS-MATTHEW-ARREST')return state.read.includes('CH7-ASCENSION-BOOKLET');
 return doc.id==='CH7-NEWS-FARM-SECRETS'&&state.read.includes('CH7-NEWS-MATTHEW-ARREST');
}
export const isChapterSevenDylanQuery=query=>['斯蒂芬迪伦','stephendylan','dylanstephen','迪伦','dylan'].some(alias=>compact(query)===alias);
export function chapterSevenQueryScore(doc,raw){
 const key=compact(raw);if(!key||doc.sourceType!=='public_web')return 0;
 if([doc.title.zh,doc.title.en].some(t=>compact(t)===key))return 8;
 if(doc.id==='CH7-NEWS-METEORITE')return key.includes('陨石')||key.includes('meteorite')?5:0;
 if(doc.id==='CH7-NEWS-FARM')return key.includes('黑松农场')||key.includes('blackpinefarm')?5:0;
 if(doc.id==='CH7-NEWS-NORTH-RIDGE')return key.includes('北岭')&&key.includes('土地')||key.includes('northridge')&&key.includes('land')?5:0;
 if(doc.id==='CH7-DYLAN-BIOGRAPHY')return isChapterSevenDylanQuery(raw)?5:0;
 const fullName=aliases=>aliases.some(alias=>key.includes(compact(alias)));
 const ascension=key.includes('升位')||key.includes('ascension');
 if(doc.id==='CH7-NEWS-ASCENSION')return ascension?5:0;
 if(doc.id==='CH7-ASCENSION-BOOKLET')return ascension||fullName(['诺拉贝尔','Nora Bell','Bell Nora'])?5:0;
 if(doc.id==='CH7-NEWS-MATTHEW-ARREST')return fullName(['诺拉贝尔','Nora Bell','Bell Nora','马修里德','Matthew Reed','Reed Matthew','维拉陈','Vera Chen','Chen Vera'])?5:0;
 if(doc.id==='CH7-NEWS-FARM-SECRETS')return fullName(['马修里德','Matthew Reed','Reed Matthew','维拉陈','Vera Chen','Chen Vera'])||isChapterSevenVitieQuery(raw)?5:0;
 return 0;
}
export function touchChapterSevenSource(state,id,now=Date.now()){
 if(!chapterSevenEntered(state)||!CHAPTER_SEVEN_DOCUMENTS.some(d=>d.id===id))return state;
 return {...state,chapterSeven:{...state.chapterSeven,lastProgressAt:now}};
}
export function beginChapterSevenEncounter(state,query,now=Date.now()){
 if(!chapterSevenCountdownStarted(state)||state.chapterSeven.phase!=='idle'||!isChapterSevenDylanQuery(query)||!['CH7-NEWS-METEORITE','CH7-NEWS-FARM','CH7-NEWS-NORTH-RIDGE'].every(id=>state.read.includes(id)))return state;
 return {...state,chapterSeven:{...state.chapterSeven,phase:'question-1',phaseStartedAt:now,lastProgressAt:now}};
}
export function automaticChapterSevenChoice(state,index,{automatic=false,now=Date.now()}={}){
 if(!automatic||!chapterSevenCountdownStarted(state))return state;
 const scene=state.chapterSeven;
 if(scene.phase==='question-1'&&index===2)return {...state,chapterSeven:{...scene,phase:'question-2',phaseStartedAt:now,automaticChoices:[{question:1,index:2}]}};
 const expected=scene.automaticChoices.length-1;
 if(scene.phase!=='question-2'||index!==expected||expected>2)return state;
 return {...state,chapterSeven:{...scene,phase:index===2?'complete':'question-2',automaticChoices:[...scene.automaticChoices,{question:2,index}],lastProgressAt:now}};
}
export const chapterSevenEyeBlink=(state,now=Date.now())=>chapterSevenCountdownStarted(state)&&!['question-1','question-2'].includes(state.chapterSeven.phase)&&!!chapterSevenHint(state)&&now-state.chapterSeven.lastProgressAt>=CHAPTER_SEVEN_IDLE_HINT;
export function chapterSevenHint(state,lang='zh'){
 if(!chapterSevenCountdownStarted(state))return null;
 const chain=[['CH7-NEWS-METEORITE','雪梨镇陨石','Snowley meteorite'],['CH7-NEWS-FARM','黑松农场','Black Pine Farm'],['CH7-NEWS-NORTH-RIDGE','北岭土地管理公司','North Ridge Land Management Company'],['CH7-DYLAN-BIOGRAPHY','斯蒂芬·迪伦','Stephen Dylan'],['CH7-NEWS-ASCENSION','升位','Ascension'],['CH7-ASCENSION-BOOKLET','升位','Ascension'],['CH7-NEWS-MATTHEW-ARREST','诺拉·贝尔','Nora Bell'],['CH7-NEWS-FARM-SECRETS','黑松农场地下设施的秘密','The Secrets of the Underground Facility at Black Pine Farm']];
 const index=chain.findIndex(([id])=>!state.read.includes(id));if(index<0){if(state.chapterSeven.voiceTriggered)return null;const source=CHAPTER_SEVEN_DOCUMENTS.find(d=>d.id==='CH7-NEWS-FARM-SECRETS');return {id:'chapter-seven-vitie',keyword:lang==='en'?'Vitie':'位铁',quote:source.paragraphs[lang].find(p=>compact(p).includes(lang==='en'?'vitie':'位铁'))};}
 const previous=index?CHAPTER_SEVEN_DOCUMENTS.find(d=>d.id===chain[index-1][0]):CHAPTER_SEVEN_DOCUMENTS.find(d=>d.id==='CH7-URGENT');
 const keyword=chain[index][lang==='en'?2:1],paragraphs=previous.paragraphs[lang];
 // Reuse only approved source text, rather than inventing a new speaker.
 return {id:chain[index][0],keyword,quote:index?paragraphs.find(p=>compact(p).includes(compact(keyword)))||paragraphs[0]:previous.text[lang]};
}

// Seven reserved ordinary slots; only these three questions have author-approved copy.
const label=(zh,en)=>({zh,en});
export const CHAPTER_SEVEN_TOTAL_QUESTIONS=7;
export const CHAPTER_SEVEN_RESERVED_QUESTIONS=[3,5,6,7];
export const CHAPTER_SEVEN_QUESTIONS=[
 {id:1,field:'impactPlace',answer:'black-pine-farm',prompt:label('1979年，陨石坠落在雪梨镇的什么地方？','Where in Snowley did the meteorite land in 1979?')},
 {id:2,field:'buyer',answer:'north-ridge',prompt:label('陨石事件后，哪家公司低价收购了农场？','Which company bought the farm at a low price after the meteorite incident?')},
 {id:4,field:'ritual',answer:'ascension',prompt:label('斯蒂芬·迪伦宣布自己完成了什么仪式？','Which ritual did Stephen Dylan announce he had completed?')},
];
export const CHAPTER_SEVEN_OPTIONS={
 impactPlace:[['black-pine-farm','黑松农场','Black Pine Farm'],['hotel','静水旅馆','Stillwater Hotel'],['old-lake','旧湖区','Old Lake District'],['riverbend','河湾社区中心',"Riverbend Community Center"]],
 buyer:[['north-ridge','北岭土地管理公司','North Ridge Land Management Company'],['black-pine-information','黑松信息服务公司','Black Pine Information Services'],['lake-district-facilities','湖区设施管理公司','Lake District Facilities Management Company'],['grey-crow','灰鸦调查事务所','Grey Crow Investigations']],
 ritual:[['ascension','升位','Ascension'],['first-acquaintance','初识礼',"The First Meeting Rite"],['confession','坦言礼',"The Confession Rite"],['technological-baptism','科技洗礼','Technological Baptism'],['memory-sunday','记忆星期日','Memory Sunday']],
};
const correctChapterSevenAnswer=(answer,q)=>CHAPTER_SEVEN_OPTIONS[q.field].some(([id,zh,en])=>id===q.answer&&[id,zh,en].some(value=>compact(value)===compact(answer?.[q.field])));
export const chapterSevenQuestionVerified=(state,id)=>chapterSevenEntered(state)&&CHAPTER_SEVEN_QUESTIONS.some(q=>q.id===id&&correctChapterSevenAnswer(state.chapterSeven.reviews?.[id],q));
export function submitChapterSeven(state){
 if(!chapterSevenEntered(state))return {state,ok:false,errors:CHAPTER_SEVEN_QUESTIONS.map(q=>q.id)};
 const chapterSeven={...state.chapterSeven,reviews:{...state.chapterSeven.reviews}},errors=[];
 for(const q of CHAPTER_SEVEN_QUESTIONS){if(correctChapterSevenAnswer(chapterSeven.draft,q))chapterSeven.reviews[q.id]={[q.field]:chapterSeven.draft[q.field]};else errors.push(q.id);}
 // Reviewed known questions do not imply completion of the four unwritten questions.
 return {state:{...state,chapterSeven},ok:errors.length===0,errors};
}
export const CHAPTER_SEVEN_VOICE_FILE='audio/voice/stephen_vitie_voice.mp3';
export const isChapterSevenVitieQuery=query=>['位铁','vitie'].includes(compact(query));
export function claimChapterSevenVoice(state,query){
 if(!chapterSevenCountdownStarted(state)||state.chapterSeven.voiceTriggered||!state.read.includes('CH7-NEWS-FARM-SECRETS')||!isChapterSevenVitieQuery(query))return state;
 return {...state,chapterSeven:{...state.chapterSeven,voiceTriggered:true}};
}
