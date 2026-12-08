import {chapterSixQuestionVerified} from './chapter-six-model.js';
import {CHAPTER_SEVEN_DOCUMENTS,CHAPTER_SEVEN_EYE_OPENING} from './chapter-seven-data.js';

export const CHAPTER_SEVEN_DURATION=20*60*1000;
export const CHAPTER_SEVEN_IDLE_HINT=45000;
export const SECOND_CURSOR_FILE='desktop-icons/serenity/arrow.png';
const compact=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
const stamp=value=>Number.isFinite(value)&&value>0?value:null;
export const chapterSevenEligible=state=>chapterSixQuestionVerified(state,6);
export const freshChapterSeven=()=>({enteredAt:null,startedAt:null,deadlineAt:null,openingPresented:false,openingNotified:false,desktopPresented:false,appsRevealed:false,urgentOpened:false,ggAnnounced:false,ggPresentedAt:null,lastProgressAt:null,phase:'idle',phaseStartedAt:null,automaticChoices:[],dropdownOpened:false,promptCharacters:0,typedCharacters:0,typingFocused:false,typingComplete:false,typingUpdatedAt:null,biographyOpened:false,expiryHookFired:false,voiceTriggered:false,vitie:freshChapterSevenVitie(),resolution:'controlled',invitation:freshChapterSevenInvitation(),draft:{impactPlace:'',buyer:'',ritual:''},reviews:{}});
export const chapterSevenEntered=state=>chapterSevenEligible(state)&&stamp(state.chapterSeven?.enteredAt)!==null;
export const chapterSevenControlRestored=state=>chapterSevenEntered(state)&&state.chapterSeven.resolution==='recovered';
export const chapterEightReconnectPending=(state,delivered=[])=>chapterSevenControlRestored(state)&&!delivered.includes('xueli.chapter-08-reconnect');
export const chapterSevenControlLocked=state=>chapterSevenEntered(state)&&!chapterSevenControlRestored(state);
export const chapterSevenEventActive=state=>chapterSevenEntered(state)&&state.chapterSeven.resolution==='controlled';
export const chapterSevenAppsRevealed=state=>chapterSevenEntered(state)&&state.chapterSeven.appsRevealed===true;
export const chapterSevenAppAllowed=(state,app)=>!chapterSevenControlLocked(state)||app==='desktop'||chapterSevenAppsRevealed(state)&&['files','browser','casebook','notebook'].includes(app);
export const chapterSevenSourceAllowed=(state,doc)=>!chapterSevenControlLocked(state)||chapterSevenAppsRevealed(state)&&(doc?.sourceType==='public_web'||doc?.id==='CH7-URGENT'||doc?.id===CHAPTER_SEVEN_VITIE_ARCHIVE&&state.chapterSeven.vitie.archiveUnlocked);
export const chapterSevenCountdownStarted=state=>chapterSevenEntered(state)&&stamp(state.chapterSeven?.startedAt)!==null;
export const chapterSevenDisconnected=(state,now=Date.now())=>chapterSevenEventActive(state)&&chapterSevenCountdownStarted(state)&&now<state.chapterSeven.startedAt+12000;
export function restoreChapterSeven(raw,state){
 const out=freshChapterSeven();if(!chapterSevenEligible(state)||!stamp(raw?.enteredAt))return out;
 out.enteredAt=raw.enteredAt;
 for(const key of ['openingPresented','openingNotified','urgentOpened','ggAnnounced','biographyOpened','expiryHookFired','voiceTriggered'])out[key]=raw[key]===true;
 out.desktopPresented=raw.desktopPresented===true||out.urgentOpened;
 if(stamp(raw.startedAt)&&raw.startedAt>=out.enteredAt){out.startedAt=raw.startedAt;out.deadlineAt=raw.startedAt+CHAPTER_SEVEN_DURATION;}
 if(out.voiceTriggered&&typeof raw.voicePending==='string')out.voicePending=raw.voicePending.slice(0,120);
 out.vitie=restoreChapterSevenVitie(raw.vitie,{firstClaimed:out.voiceTriggered,firstPending:!!out.voicePending});
 out.invitation=restoreChapterSevenInvitation(raw.invitation,out.vitie);
 if(raw.resolution==='bad'&&out.invitation.acceptedAt)out.resolution='bad';
 else if(raw.resolution==='recovered'&&out.startedAt&&out.invitation.recoveredAt)out.resolution='recovered';
 out.ggPresentedAt=out.startedAt?stamp(raw.ggPresentedAt):null;
 out.lastProgressAt=Math.max(out.startedAt||out.enteredAt,stamp(raw.lastProgressAt)||0);
 // A reload resumes the saved automatic selections; it never re-runs them.
 const choices=Array.isArray(raw.automaticChoices)?raw.automaticChoices:[];
 if(out.startedAt&&choices[0]?.question===1&&choices[0]?.index===2){
  out.automaticChoices=[{question:1,index:2}];
  for(let index=0;index<3;index++)if(choices[index+1]?.question===2&&choices[index+1]?.index===index)out.automaticChoices.push({question:2,index});else break;
 }
 const special=chapterSevenSpecialText(state.lang);
 out.promptCharacters=Math.max(0,Math.min(special.prompt.length,Math.trunc(Number(raw.promptCharacters)||0)));
 out.typedCharacters=Math.max(0,Math.min(special.answer.length,Math.trunc(Number(raw.typedCharacters)||0)));
 out.typingFocused=raw.typingFocused===true;out.typingComplete=raw.typingComplete===true&&out.typedCharacters===special.answer.length;out.typingUpdatedAt=stamp(raw.typingUpdatedAt);
 // A finished authored scene stays finished when the interface language changes.
 // Its stored character counts belong to the language in which it was typed.
 const completedOtherLanguage=raw.phase==='complete'&&raw.typingComplete===true&&out.automaticChoices.length>0&&['zh','en'].some(lang=>{const text=chapterSevenSpecialText(lang);return raw.promptCharacters===text.prompt.length&&raw.typedCharacters===text.answer.length;});
 if(completedOtherLanguage){out.promptCharacters=special.prompt.length;out.typedCharacters=special.answer.length;out.typingComplete=true;}
 out.dropdownOpened=raw.dropdownOpened===true;
 out.appsRevealed=raw.appsRevealed===true||out.urgentOpened||state.read.some(id=>CHAPTER_SEVEN_DOCUMENTS.some(d=>d.id===id))||out.automaticChoices.length>0;
 out.phase=out.automaticChoices.length===4||raw.phase==='complete'&&out.typingComplete?'complete':out.automaticChoices.length?'question-2':raw.phase==='question-1'&&out.startedAt?'question-1':'idle';
 out.phaseStartedAt=out.phase==='idle'?null:stamp(raw.phaseStartedAt)||out.startedAt;
 if(out.phase!=='complete')out.biographyOpened=false;
 for(const field of ['impactPlace','buyer','ritual'])out.draft[field]=typeof raw?.draft?.[field]==='string'?raw.draft[field].slice(0,500):'';
 for(const q of CHAPTER_SEVEN_QUESTIONS)if(correctChapterSevenAnswer(raw?.reviews?.[q.id],q))out.reviews[q.id]={[q.field]:raw.reviews[q.id][q.field]};
 return out;
}
export function enterChapterSeven(state,now=Date.now()){
 if(!chapterSevenEligible(state)||chapterSevenEntered(state))return state;
 return {...state,casebookChapter:7,notebookOpen:false,clippingsOpen:false,chapterSeven:{...freshChapterSeven(),enteredAt:now,lastProgressAt:now}};
}
export function startChapterSevenCountdown(state,now=Date.now()){
 if(!chapterSevenEntered(state)||chapterSevenCountdownStarted(state))return state;
 return {...state,chapterSeven:{...state.chapterSeven,startedAt:now,deadlineAt:now+CHAPTER_SEVEN_DURATION,lastProgressAt:now}};
}
export function chapterSevenRemaining(state,now=Date.now()){
 if(!chapterSevenCountdownStarted(state))return null;
 if(chapterSevenControlRestored(state))return 0;
 const at=state.chapterSeven.resolution==='bad'?state.chapterSeven.invitation.acceptedAt:now;
 return Math.max(0,Math.min(CHAPTER_SEVEN_DURATION,state.chapterSeven.startedAt+CHAPTER_SEVEN_DURATION-at));
}
export function chapterSevenClock(state,now=Date.now()){
 const remaining=chapterSevenRemaining(state,now);if(remaining===null)return '';
 const seconds=Math.ceil(remaining/1000);return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
}
export function chapterSevenSourceAvailable(state,doc){
 if(!chapterSevenEntered(state))return false;
 if(doc.id==='CH7-URGENT')return true;
 if(!chapterSevenCountdownStarted(state))return false;
 if(doc.id===CHAPTER_SEVEN_VITIE_ARCHIVE)return state.chapterSeven.vitie.archiveUnlocked;
 if(doc.id===CHAPTER_SEVEN_METAL_NEWS)return state.read.includes('CH7-NEWS-FARM-SECRETS')&&state.chapterSeven.vitie.firstVoiceFinished;
 if(doc.id==='CH7-NEWS-METEORITE')return true;
 if(doc.id==='CH7-NEWS-FARM')return state.read.includes('CH7-NEWS-METEORITE');
 if(doc.id==='CH7-NEWS-NORTH-RIDGE')return state.read.includes('CH7-NEWS-FARM');
 if(doc.id==='CH7-DYLAN-BIOGRAPHY')return state.chapterSeven.phase==='complete';
 if(doc.id==='CH7-NEWS-ASCENSION')return state.read.includes('CH7-DYLAN-BIOGRAPHY');
 if(doc.id==='CH7-ASCENSION-BOOKLET')return state.read.includes('CH7-NEWS-ASCENSION');
 if(doc.id==='CH7-NEWS-MATTHEW-ARREST')return state.read.includes('CH7-ASCENSION-BOOKLET');
 return doc.id==='CH7-NEWS-FARM-SECRETS'&&state.read.includes('CH7-NEWS-MATTHEW-ARREST');
}
export const isChapterSevenDylanQuery=query=>['斯蒂芬迪伦','stephendylan','dylanstephen','迪伦','dylan'].some(alias=>compact(query)===alias);
export function chapterSevenQueryScore(doc,raw){
 const key=compact(raw);if(!key||doc.sourceType!=='public_web')return 0;
 if([doc.title.zh,doc.title.en].some(t=>compact(t)===key))return 8;
 if(doc.id===CHAPTER_SEVEN_METAL_NEWS)return isChapterSevenVitieQuery(raw)||key.includes('金属工艺展')||key.includes('metalcraft')?5:0;
 if(doc.id==='CH7-NEWS-METEORITE')return key.includes('陨石')||key.includes('meteorite')?5:0;
 if(doc.id==='CH7-NEWS-FARM')return ['黑松','blackpine'].includes(key)||key.includes('黑松农场')||key.includes('blackpinefarm')?5:0;
 if(doc.id==='CH7-NEWS-NORTH-RIDGE')return key.includes('北岭')&&key.includes('土地')||key.includes('northridge')&&key.includes('land')?5:0;
 if(doc.id==='CH7-DYLAN-BIOGRAPHY')return isChapterSevenDylanQuery(raw)?5:0;
 const fullName=aliases=>aliases.some(alias=>key.includes(compact(alias)));
 const ascension=key.includes('升位')||key.includes('ascension');
 if(doc.id==='CH7-NEWS-ASCENSION'){
  const dylan=fullName(['斯蒂芬迪伦','Stephen Dylan','Dylan Stephen','迪伦','Dylan']);
  const lastAppearance=fullName(['最后一次露面','最后一次出现在公众面前','最后公开露面','last public appearance','last appearance','last appeared in public','last seen in public']);
  return ascension||['2007','2007年'].includes(key)||dylan&&(/(?:^|\D)2007(?:\D|$)/.test(key)||lastAppearance)?5:0;
 }
 if(doc.id==='CH7-ASCENSION-BOOKLET')return ascension||fullName(['诺拉贝尔','Nora Bell','Bell Nora'])?5:0;
 if(doc.id==='CH7-NEWS-MATTHEW-ARREST')return fullName(['诺拉贝尔','Nora Bell','Bell Nora','马修里德','Matthew Reed','Reed Matthew','维拉陈','Vera Chen','Chen Vera'])?5:0;
 if(doc.id==='CH7-NEWS-FARM-SECRETS')return fullName(['马修里德','Matthew Reed','Reed Matthew','维拉陈','Vera Chen','Chen Vera'])||isChapterSevenVitieQuery(raw)?5:0;
 return 0;
}
export function touchChapterSevenSource(state,id,now=Date.now()){
 if(!chapterSevenEntered(state)||!CHAPTER_SEVEN_DOCUMENTS.some(d=>d.id===id))return state;
 return {...state,chapterSeven:{...state.chapterSeven,lastProgressAt:now,...(id==='CH7-URGENT'?{urgentOpened:true}:{}),vitie:{...state.chapterSeven.vitie,...(id===CHAPTER_SEVEN_METAL_NEWS?{metalOpened:true}:{}),...(id===CHAPTER_SEVEN_VITIE_ARCHIVE?{archiveRead:true}:{})}}};
}
export function beginChapterSevenEncounter(state,query,now=Date.now()){
 if(!chapterSevenEventActive(state)||!chapterSevenCountdownStarted(state)||state.chapterSeven.phase!=='idle'||!isChapterSevenDylanQuery(query)||!['CH7-NEWS-METEORITE','CH7-NEWS-FARM','CH7-NEWS-NORTH-RIDGE'].every(id=>state.read.includes(id)))return state;
 return {...state,notebookOpen:false,clippingsOpen:false,chapterSeven:{...state.chapterSeven,phase:'question-1',phaseStartedAt:now,lastProgressAt:now}};
}
export const chapterSevenSpecialText=(lang='zh')=>({prompt:lang==='en'?'Who is Stephen Dylan!':'谁是斯蒂芬迪伦！',answer:lang==='en'?'I am Stephen Dylan!':'我就是斯蒂芬迪伦！'});
export function revealChapterSevenApps(state,now=Date.now()){
 if(!chapterSevenCountdownStarted(state)||chapterSevenAppsRevealed(state))return state;
 return {...state,chapterSeven:{...state.chapterSeven,appsRevealed:true,lastProgressAt:now}};
}
export function openChapterSevenDropdown(state,{automatic=false}={}){
 if(!automatic||state.chapterSeven.phase!=='question-1'||state.chapterSeven.dropdownOpened)return state;
 return {...state,chapterSeven:{...state.chapterSeven,dropdownOpened:true}};
}
export function automaticChapterSevenChoice(state,index,{automatic=false,now=Date.now()}={}){
 if(!automatic||!chapterSevenCountdownStarted(state)||state.chapterSeven.phase!=='question-1'||!state.chapterSeven.dropdownOpened||index!==2)return state;
 return {...state,chapterSeven:{...state.chapterSeven,phase:'question-2',phaseStartedAt:now,automaticChoices:[{question:1,index:2}],typingUpdatedAt:now,promptCharacters:0,typedCharacters:0,typingFocused:false,typingComplete:false,lastProgressAt:now}};
}
export function focusChapterSevenTyping(state,{automatic=false,now=Date.now()}={}){
 if(!automatic||state.chapterSeven.phase!=='question-2'||state.chapterSeven.promptCharacters<chapterSevenSpecialText(state.lang).prompt.length||state.chapterSeven.typingFocused)return state;
 return {...state,chapterSeven:{...state.chapterSeven,typingFocused:true,typingUpdatedAt:now}};
}
export function advanceChapterSevenTyping(state,{automatic=false,now=Date.now()}={}){
 if(!automatic||state.chapterSeven.phase!=='question-2')return state;
 const scene=state.chapterSeven,text=chapterSevenSpecialText(state.lang);
 if(scene.promptCharacters<text.prompt.length)return {...state,chapterSeven:{...scene,promptCharacters:scene.promptCharacters+1,typingUpdatedAt:now}};
 if(!scene.typingFocused)return state;
 if(scene.typedCharacters>=text.answer.length)return scene.typingComplete?state:{...state,chapterSeven:{...scene,typedCharacters:text.answer.length,typingComplete:true,typingUpdatedAt:now,lastProgressAt:now}};
 const typedCharacters=scene.typedCharacters+1;
 return {...state,chapterSeven:{...scene,typedCharacters,typingComplete:typedCharacters===text.answer.length,typingUpdatedAt:now,lastProgressAt:now}};
}
export function finishChapterSevenTyping(state,{automatic=false}={}){
 if(!automatic||state.chapterSeven.phase!=='question-2'||!state.chapterSeven.typingComplete)return state;
 return {...state,chapterSeven:{...state.chapterSeven,phase:'complete'}};
}
export const chapterSevenEyeBlink=(state,now=Date.now())=>chapterSevenEventActive(state)&&chapterSevenCountdownStarted(state)&&!['question-1','question-2'].includes(state.chapterSeven.phase)&&(!chapterSevenAppsRevealed(state)||!!chapterSevenHint(state)&&now-state.chapterSeven.lastProgressAt>=CHAPTER_SEVEN_IDLE_HINT);
const chapterSevenHintChain=[['CH7-NEWS-METEORITE','雪梨镇陨石','Snowley meteorite'],['CH7-NEWS-FARM','黑松农场','Black Pine Farm'],['CH7-NEWS-NORTH-RIDGE','北岭土地管理公司','North Ridge Land Management Company'],['CH7-DYLAN-BIOGRAPHY','斯蒂芬·迪伦','Stephen Dylan'],['CH7-NEWS-ASCENSION','升位','Ascension'],['CH7-ASCENSION-BOOKLET','升位','Ascension'],['CH7-NEWS-MATTHEW-ARREST','诺拉·贝尔','Nora Bell'],['CH7-NEWS-FARM-SECRETS','黑松农场地下设施的秘密','The Secrets of the Underground Facility at Black Pine Farm']];
export const CHAPTER_SEVEN_HINT_IDS=['chapter-seven-eye-opening',...chapterSevenHintChain.slice(1).map(([id])=>id),'chapter-seven-vitie'];
export function chapterSevenHintCopy(id,lang='zh'){
 if(id==='chapter-seven-eye-opening'||id==='CH7-NEWS-METEORITE'){const lines=CHAPTER_SEVEN_EYE_OPENING.lines[lang];return {id:'chapter-seven-eye-opening',keyword:lang==='en'?'Snowley meteorite':'雪梨镇陨石',quote:lines.join('\n\n'),lines};}
 if(id==='chapter-seven-vitie'){const source=CHAPTER_SEVEN_DOCUMENTS.find(d=>d.id==='CH7-NEWS-FARM-SECRETS');return {id,keyword:lang==='en'?'Vitie':'位铁',quote:source.paragraphs[lang].find(p=>compact(p).includes(lang==='en'?'vitie':'位铁'))};}
 const index=chapterSevenHintChain.findIndex(([source])=>source===id);if(index<0)return null;
 const previous=CHAPTER_SEVEN_DOCUMENTS.find(d=>d.id===(index?chapterSevenHintChain[index-1][0]:'CH7-URGENT'));
 const keyword=chapterSevenHintChain[index][lang==='en'?2:1],paragraphs=previous.paragraphs[lang];
 return {id,keyword,quote:index?paragraphs.find(p=>compact(p).includes(compact(keyword)))||paragraphs[0]:previous.text[lang]};
}
export function chapterSevenHint(state,lang='zh'){
 if(!chapterSevenCountdownStarted(state))return null;
 const next=chapterSevenHintChain.find(([id])=>!state.read.includes(id));
 return next?chapterSevenHintCopy(next[0],lang):state.chapterSeven.voiceTriggered?null:chapterSevenHintCopy('chapter-seven-vitie',lang);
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
 if(!chapterSevenEventActive(state)||!chapterSevenCountdownStarted(state)||state.chapterSeven.voiceTriggered||!state.read.includes('CH7-NEWS-FARM-SECRETS')||!isChapterSevenVitieQuery(query))return state;
 return {...state,chapterSeven:{...state.chapterSeven,voiceTriggered:true}};
}


export const CHAPTER_SEVEN_METAL_NEWS='CH7-NEWS-METAL-EXHIBITION';
export const CHAPTER_SEVEN_VITIE_ARCHIVE='CH7-VT-017';
export const CHAPTER_SEVEN_VITIE_QUERY='VT_0x7F//R3D_A1#%9@!!_00██';
export const CHAPTER_SEVEN_METAL_READING_MS=15000;
export const CHAPTER_SEVEN_SECOND_VOICE_FILE='audio/voice/stephen_vitie_second.mp3';
export function freshChapterSevenVitie(){return {firstVoiceFinished:false,metalOpened:false,readingMs:0,secondVoiceTriggered:false,secondVoiceFinished:false,inputStarted:false,inputIndex:0,inputComplete:false,archiveUnlocked:false,archiveRead:false,archiveFinished:false};}
export function restoreChapterSevenVitie(raw,{firstClaimed=false,firstPending=false}={}){
 const out=freshChapterSevenVitie();out.firstVoiceFinished=raw?.firstVoiceFinished===true||firstPending||(!raw&&firstClaimed);
 out.metalOpened=raw?.metalOpened===true;out.readingMs=Math.max(0,Math.min(CHAPTER_SEVEN_METAL_READING_MS,Number(raw?.readingMs)||0));
 out.secondVoiceTriggered=out.firstVoiceFinished&&out.metalOpened&&out.readingMs>=CHAPTER_SEVEN_METAL_READING_MS&&raw?.secondVoiceTriggered===true;
 // A reload never replays an already claimed voice. Resume its remaining event instead.
 out.secondVoiceFinished=out.secondVoiceTriggered;
 out.inputStarted=out.secondVoiceFinished&&raw?.inputStarted===true;out.inputIndex=out.inputStarted?Math.max(0,Math.min(CHAPTER_SEVEN_VITIE_QUERY.length,Math.trunc(Number(raw?.inputIndex)||0))):0;
 out.inputComplete=out.secondVoiceFinished&&out.inputIndex===CHAPTER_SEVEN_VITIE_QUERY.length&&raw?.inputComplete===true;out.archiveUnlocked=out.inputComplete&&raw?.archiveUnlocked===true;out.archiveRead=out.archiveUnlocked&&raw?.archiveRead===true;out.archiveFinished=out.archiveRead&&raw?.archiveFinished===true;return out;
}
function patchVitie(state,changes){return {...state,chapterSeven:{...state.chapterSeven,vitie:{...state.chapterSeven.vitie,...changes}}};}
export function finishChapterSevenFirstVoice(state){if(!state.chapterSeven.voiceTriggered||state.chapterSeven.vitie.firstVoiceFinished)return state;return patchVitie(state,{firstVoiceFinished:true});}
export function chapterSevenMetalReaderActive(state){return chapterSevenEventActive(state)&&chapterSevenCountdownStarted(state)&&state.workspace==='computer'&&state.app==='browser'&&state.doc===CHAPTER_SEVEN_METAL_NEWS&&state.chapterSeven.vitie.metalOpened&&!state.chapterSeven.vitie.secondVoiceTriggered;}
export function addChapterSevenMetalReading(state,milliseconds,{visible=false}={}){
 if(!visible||!chapterSevenMetalReaderActive(state)||!Number.isFinite(milliseconds)||milliseconds<=0)return state;
 const readingMs=Math.min(CHAPTER_SEVEN_METAL_READING_MS,state.chapterSeven.vitie.readingMs+milliseconds);return readingMs===state.chapterSeven.vitie.readingMs?state:patchVitie(state,{readingMs});
}
export function claimChapterSevenSecondVoice(state){const v=state.chapterSeven.vitie;if(!chapterSevenEventActive(state)||!chapterSevenCountdownStarted(state)||!v.firstVoiceFinished||!v.metalOpened||v.readingMs<CHAPTER_SEVEN_METAL_READING_MS||v.secondVoiceTriggered)return state;return patchVitie(state,{secondVoiceTriggered:true});}
export function finishChapterSevenSecondVoice(state){if(!state.chapterSeven.vitie.secondVoiceTriggered||state.chapterSeven.vitie.secondVoiceFinished)return state;return patchVitie(state,{secondVoiceFinished:true});}
export function beginChapterSevenVitieInput(state){const v=state.chapterSeven.vitie;if(!v.secondVoiceFinished||v.inputStarted||v.inputComplete)return state;return {...patchVitie(state,{inputStarted:true,inputIndex:0}),app:'browser',doc:null,query:'',searchShown:false,notebookOpen:false,clippingsOpen:false};}
export function advanceChapterSevenVitieInput(state,{automatic=false}={}){const v=state.chapterSeven.vitie;if(!automatic||!v.inputStarted||v.inputComplete||v.inputIndex>=CHAPTER_SEVEN_VITIE_QUERY.length)return state;const inputIndex=v.inputIndex+1;return {...patchVitie(state,{inputIndex}),query:CHAPTER_SEVEN_VITIE_QUERY.slice(0,inputIndex)};}
export function finishChapterSevenVitieInput(state,{automatic=false}={}){const v=state.chapterSeven.vitie;if(!automatic||!v.inputStarted||v.inputIndex!==CHAPTER_SEVEN_VITIE_QUERY.length||v.inputComplete)return state;return {...patchVitie(state,{inputComplete:true,archiveUnlocked:true}),query:CHAPTER_SEVEN_VITIE_QUERY,searchShown:true,searches:[...state.searches.filter(q=>q!==CHAPTER_SEVEN_VITIE_QUERY),CHAPTER_SEVEN_VITIE_QUERY].slice(-20)};}
export const chapterSevenVitieScriptResult=(state,query)=>chapterSevenCountdownStarted(state)&&state.chapterSeven.vitie.archiveUnlocked&&state.chapterSeven.vitie.inputComplete&&String(query).trim()===CHAPTER_SEVEN_VITIE_QUERY?CHAPTER_SEVEN_VITIE_ARCHIVE:null;

export const CHAPTER_SEVEN_INVITATION_VOICE_FILE='audio/voice/stephen_vitie_invitation.mp3';
export const CHAPTER_SEVEN_RECONNECT_LINES={
 get zh(){return globalThis.SnowleyChapterEightCopy?.reconnect.zh||[];},
 get en(){return globalThis.SnowleyChapterEightCopy?.reconnect.en||[];},
};
export function freshChapterSevenInvitation(){return {voiceTriggered:false,voiceFinished:false,acceptedAt:null,recoveredAt:null,badEndingNotified:false,recoveryNotified:false,returnRemaining:null};}
function restoreChapterSevenInvitation(raw,vitie){
 const out=freshChapterSevenInvitation();
 out.voiceTriggered=vitie.archiveFinished&&raw?.voiceTriggered===true;
 // Claimed audio is never replayed after reload; the invitation can still continue.
 out.voiceFinished=out.voiceTriggered;
 out.acceptedAt=out.voiceFinished?stamp(raw?.acceptedAt):null;
 out.recoveredAt=stamp(raw?.recoveredAt);
 out.badEndingNotified=!!out.acceptedAt&&raw?.badEndingNotified===true;
 out.recoveryNotified=!!out.recoveredAt&&raw?.recoveryNotified===true;
 out.returnRemaining=Number.isFinite(raw?.returnRemaining)?Math.max(0,Math.min(CHAPTER_SEVEN_DURATION,raw.returnRemaining)):null;
 return out;
}
export function finishChapterSevenArchive(state,{visible=false,atEnd=false}={}){
 if(!chapterSevenEventActive(state)||!visible||!atEnd||state.app!=='browser'||state.doc!==CHAPTER_SEVEN_VITIE_ARCHIVE||!state.chapterSeven.vitie.archiveRead||state.chapterSeven.vitie.archiveFinished)return state;
 return patchVitie(state,{archiveFinished:true});
}
export function claimChapterSevenInvitationVoice(state){
 if(!chapterSevenEventActive(state)||!state.chapterSeven.vitie.archiveFinished||state.app==='browser'&&state.doc===CHAPTER_SEVEN_VITIE_ARCHIVE||state.chapterSeven.invitation.voiceTriggered)return state;
 return {...state,chapterSeven:{...state.chapterSeven,invitation:{...state.chapterSeven.invitation,voiceTriggered:true}}};
}
export function finishChapterSevenInvitationVoice(state){
 if(!chapterSevenEventActive(state)||!state.chapterSeven.invitation.voiceTriggered||state.chapterSeven.invitation.voiceFinished)return state;
 return {...state,chapterSeven:{...state.chapterSeven,invitation:{...state.chapterSeven.invitation,voiceFinished:true}}};
}
export function recoverChapterSevenControl(state,now=Date.now()){
 if(!chapterSevenEventActive(state)||chapterSevenRemaining(state,now)!==0)return state;
 return {...state,workspace:'computer',app:'desktop',doc:null,notebookOpen:false,clippingsOpen:false,chapterSeven:{...state.chapterSeven,resolution:'recovered',expiryHookFired:true,invitation:{...state.chapterSeven.invitation,recoveredAt:now}}};
}
export function acceptChapterSevenInvitation(state,now=Date.now()){
 // Resolve expiration first, so the two mutually exclusive routes cannot race.
 const expired=recoverChapterSevenControl(state,now);if(expired!==state)return expired;
 if(!chapterSevenEventActive(state)||!state.chapterSeven.invitation.voiceFinished||chapterSevenRemaining(state,now)===null)return state;
 return {...state,chapterSeven:{...state.chapterSeven,resolution:'bad',invitation:{...state.chapterSeven.invitation,acceptedAt:now,returnRemaining:chapterSevenRemaining(state,now)}}};
}
export function returnChapterSevenInvitation(state,now=Date.now()){
 if(!chapterSevenEntered(state)||state.chapterSeven.resolution!=='bad'||!state.chapterSeven.invitation.voiceFinished)return state;
 const previous=state.chapterSeven,remaining=previous.invitation.returnRemaining??Math.max(0,previous.deadlineAt-previous.invitation.acceptedAt);
 // Explicitly restore the pre-choice checkpoint. Keep its remaining time,
 // rather than granting a new twenty minutes or counting time in the ending.
 const startedAt=now-(CHAPTER_SEVEN_DURATION-remaining);
 return {...state,workspace:'computer',app:'browser',notebookOpen:false,clippingsOpen:false,chapterSeven:{...previous,enteredAt:Math.min(previous.enteredAt,startedAt),startedAt,deadlineAt:now+remaining,resolution:'controlled',invitation:{...previous.invitation,acceptedAt:null,badEndingNotified:false,returnRemaining:null}}};
}
