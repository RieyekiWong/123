import {chapterSevenControlRestored} from './chapter-seven-model.js';
import {CHAPTER_EIGHT_DOCUMENTS} from './chapter-eight-data.js';

export const CHAPTER_EIGHT_LETTER='CH8-SYS-1022';
export const CHAPTER_EIGHT_IDENTITIES=[
 {id:'annie',label:{zh:'安妮·沃克',en:'Annie Walker'}},
 {id:'nora',label:{zh:'诺拉·贝尔',en:'Nora Bell'}},
 {id:'vera',label:{zh:'维拉·陈',en:'Vera Chen'}},
 {id:'matthew',label:{zh:'马修·里德',en:'Matthew Reed'}},
 {id:'churen',label:{zh:'王楚人',en:'Wang Churen'}},
];
const identityIds=CHAPTER_EIGHT_IDENTITIES.map(person=>person.id);
const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
const cleanSelection=value=>identityIds.filter(id=>Array.isArray(value)&&value.includes(id));
const stamp=value=>Number.isFinite(value)&&value>0?value:null;
const documents=new Map(CHAPTER_EIGHT_DOCUMENTS.map(doc=>[doc.id,doc]));
export const chapterEightStarted=state=>chapterSevenControlRestored(state);
export const freshChapterEight=()=>({enteredAt:null,discovered:[],searchCount:0,broadSearchAttempted:false,guidance:'pending',letterRead:false,selection:[],decision:null,decidedAt:null,endingPhase:'none',cutAt:null,endingNotified:false,attempts:0});
export function chapterEightCanDiscover(state,doc){
 return chapterEightStarted(state)&&doc?.chapter===8&&documents.has(doc.id)&&doc.requires.every(id=>state.read.includes(id));
}
export const chapterEightSourceAvailable=(state,doc)=>chapterEightCanDiscover(state,doc)&&state.chapterEight?.discovered.includes(doc.id);
export function restoreChapterEight(raw,state){
 const out=freshChapterEight();if(!chapterEightStarted(state))return out;
 out.enteredAt=stamp(raw?.enteredAt);
 out.discovered=CHAPTER_EIGHT_DOCUMENTS.filter(doc=>Array.isArray(raw?.discovered)&&raw.discovered.includes(doc.id)&&chapterEightCanDiscover(state,doc)).map(doc=>doc.id);
 out.searchCount=Math.max(0,Math.min(100000,Math.trunc(Number(raw?.searchCount)||0)));
 out.broadSearchAttempted=raw?.broadSearchAttempted===true;
 out.guidance=out.searchCount&&['tutorial','praise'].includes(raw?.guidance)?raw.guidance:'pending';
 // Later broad searches must not revoke praise already earned on the first
 // search, or a refresh would enqueue the ordinary tutorial after it.
 if(out.guidance==='praise'&&!out.discovered.includes('CH8-VT-107'))out.guidance='tutorial';
 out.letterRead=raw?.letterRead===true&&out.discovered.includes(CHAPTER_EIGHT_LETTER)&&state.read.includes(CHAPTER_EIGHT_LETTER);
 out.selection=out.letterRead?cleanSelection(raw?.selection):[];
 out.attempts=Math.max(0,Math.min(10000,Math.trunc(Number(raw?.attempts)||0)));
 if(out.letterRead&&stamp(raw?.decidedAt)&&out.selection.length){
  const decision=out.selection.length===identityIds.length?'true':'bad2';
  if(raw.decision===decision){
   out.decision=decision;out.decidedAt=raw.decidedAt;
   out.endingPhase=['messages','cut','done'].includes(raw.endingPhase)?raw.endingPhase:'messages';
   if(decision==='true'&&out.endingPhase==='cut')out.endingPhase='messages';
   out.cutAt=out.endingPhase==='cut'?stamp(raw.cutAt)||out.decidedAt:null;
   out.endingNotified=out.endingPhase==='done'&&raw.endingNotified===true;
  }
 }
 return out;
}
export function enterChapterEight(state,now=Date.now()){
 if(!chapterEightStarted(state)||state.chapterEight?.enteredAt)return state;
 return {...state,app:'desktop',doc:null,appViews:{...state.appViews,browser:{...state.appViews.browser,doc:null},files:{...state.appViews.files,doc:null}},casebookChapter:8,notebookOpen:false,clippingsOpen:false,folder:'',query:'',searchShown:false,chapterEight:{...freshChapterEight(),...state.chapterEight,enteredAt:now}};
}
function codeMatch(query,code){
 const pattern=code.split('-').map(part=>part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s_\\-–—]*');
 return new RegExp(pattern,'i').exec(query);
}
export function chapterEightQueryMatches(doc,raw){
 const query=String(raw??'').normalize('NFKC').trim();if(!query||query.length>160)return false;
 for(const code of doc.searchCodes){
  const match=codeMatch(query,code);if(!match)continue;
  const subject=(query.slice(0,match.index)+query.slice(match.index+match[0].length)).trim();
  // An exact subject is required in addition to a complete file number. The
  // four identically numbered interrogation files never share a result page.
  if(!subject)return false;
  if(doc.subjectAliases.some(alias=>normalize(alias)?normalize(alias)===normalize(subject):/^[?？]{3}$/.test(subject)&&/^[?？]{3}$/.test(alias)))return true;
 }
 return false;
}
export function searchChapterEight(state,query){
 if(!chapterEightStarted(state))return [];
 return CHAPTER_EIGHT_DOCUMENTS.filter(doc=>chapterEightCanDiscover(state,doc)&&chapterEightQueryMatches(doc,query));
}
export function recordChapterEightSearch(state,raw){
 if(!chapterEightStarted(state)||!String(raw??'').trim())return state;
 const query=String(raw).trim().slice(0,160),results=searchChapterEight(state,query),current=state.chapterEight||freshChapterEight();
 const hasCode=/\b(?:VT|SH|NW|AW|VC|MR|PD|SYS)[\s_\-]*\d/i.test(query);
 const canonical=/vt[\s_\-]*107/i.test(query)&&['王楚人','wangchuren','churenwang'].some(name=>normalize(query).includes(name));
 const firstDirect=current.searchCount===0&&!current.broadSearchAttempted&&canonical&&results.some(doc=>doc.id==='CH8-VT-107');
 return {...state,chapterEight:{...current,searchCount:current.searchCount+1,broadSearchAttempted:current.broadSearchAttempted||!hasCode,guidance:current.guidance==='pending'?(firstDirect?'praise':'tutorial'):current.guidance,discovered:[...new Set([...current.discovered,...results.map(doc=>doc.id)])]}};
}
export const chapterEightIdentityAvailable=state=>chapterEightStarted(state)&&state.chapterEight?.letterRead===true;
export function finishChapterEightLetter(state,{visible=false,atEnd=false}={}){
 if(!chapterEightStarted(state)||state.chapterEight.letterRead||!visible||!atEnd||state.workspace!=='computer'||state.app!=='browser'||state.doc!==CHAPTER_EIGHT_LETTER||!state.read.includes(CHAPTER_EIGHT_LETTER)||!chapterEightSourceAvailable(state,documents.get(CHAPTER_EIGHT_LETTER)))return state;
 return {...state,casebookChapter:8,notebookOpen:true,notebookScroll:0,clippingsOpen:false,chapterEight:{...state.chapterEight,letterRead:true}};
}
export function toggleChapterEightIdentity(state,id){
 if(!chapterEightIdentityAvailable(state)||state.chapterEight.decision||!identityIds.includes(id))return state;
 const old=state.chapterEight.selection,selected=old.includes(id)?old.filter(value=>value!==id):[...old,id];
 return {...state,chapterEight:{...state.chapterEight,selection:cleanSelection(selected)}};
}
export function confirmChapterEightIdentity(state,now=Date.now()){
 if(!chapterEightIdentityAvailable(state)||state.chapterEight.decision||!state.chapterEight.selection.length)return state;
 const decision=state.chapterEight.selection.length===identityIds.length?'true':'bad2';
 return {...state,workspace:'chat',directory:false,notebookOpen:false,clippingsOpen:false,chapterEight:{...state.chapterEight,decision,decidedAt:now,endingPhase:'messages',cutAt:null,endingNotified:false}};
}
export function finishChapterEightMessages(state,now=Date.now()){
 const scene=state.chapterEight;if(!scene?.decision||scene.endingPhase!=='messages')return state;
 return {...state,chapterEight:{...scene,endingPhase:scene.decision==='bad2'?'cut':'done',cutAt:scene.decision==='bad2'?now:null}};
}
export function finishChapterEightCut(state,now=Date.now()){
 if(state.chapterEight?.decision!=='bad2'||state.chapterEight.endingPhase!=='cut'||now-state.chapterEight.cutAt<800)return state;
 return {...state,chapterEight:{...state.chapterEight,endingPhase:'done'}};
}
export function returnChapterEightIdentity(state){
 if(state.chapterEight?.decision!=='bad2'||state.chapterEight.endingPhase!=='done')return state;
 const chapterMail={...state.chapterMail};delete chapterMail['chapter-08-bad2'];
 return {...state,workspace:'computer',app:'browser',doc:CHAPTER_EIGHT_LETTER,casebookChapter:8,notebookOpen:true,notebookScroll:0,clippingsOpen:false,chapterMail,chapterEight:{...state.chapterEight,decision:null,decidedAt:null,endingPhase:'none',cutAt:null,endingNotified:false,attempts:state.chapterEight.attempts+1}};
}
