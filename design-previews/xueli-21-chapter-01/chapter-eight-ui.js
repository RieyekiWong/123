import {chapterEightStarted,finishChapterEightLetter,finishChapterEightMessages,finishChapterEightCut,returnChapterEightIdentity,CHAPTER_EIGHT_LETTER} from './chapter-eight-model.js';
import {returnChapterSevenInvitation} from './chapter-seven-model.js';
export const TRUE_ENDING_HOLD_MS=2000;

export function createChapterEightUI({getState,setState,persist,render,rememberScroll=()=>{},music,workspace,now=()=>Date.now()}){
 const screen=document.createElement('section');screen.className='chapter-ending-screen';screen.hidden=true;screen.setAttribute('role','dialog');screen.setAttribute('aria-modal','true');document.body.append(screen);
 let controlled=false,previous=[],stamp='',syncing=false,letterCue=false,endingPausedMusic=false,trueEndingReadyAt=null;
 const t=(zh,en)=>getState().lang==='en'?en:zh;
 function commit(next){if(next===getState())return false;setState(next);persist();return true;}
 function control(active){
  if(controlled===active)return;
  if(active){previous=['#root','#wechat-host','#workspace-tabs','.investigation-guide','.guide-launcher'].map(s=>document.querySelector(s)).filter(Boolean).map(el=>[el,el.inert]);for(const[el]of previous)el.inert=true;}
  else{for(const[el,inert]of previous)el.inert=inert;previous=[];}
  controlled=active;
 }
 function markLetter(){
  const state=getState(),pane=document.querySelector('#root .window-content'),reader=pane?.querySelector(`[data-document="${CHAPTER_EIGHT_LETTER}"]`),last=reader?.querySelector('.article-body')?.lastElementChild;
  const visible=!document.hidden&&state.workspace==='computer'&&document.body.dataset.site==='xueli'&&!!reader?.getClientRects().length;
  const bounds=pane?.getBoundingClientRect(),tail=last?.getBoundingClientRect();
  const atEnd=!!bounds&&!!tail&&tail.bottom<=bounds.bottom+2&&tail.bottom>bounds.top;
  if(visible&&atEnd)rememberScroll();
  if(commit(finishChapterEightLetter(getState(),{visible,atEnd})))render();
 }
 function syncMusic(){
  const state=getState(),reading=chapterEightStarted(state)&&state.workspace==='computer'&&['browser','files'].includes(state.app)&&state.doc===CHAPTER_EIGHT_LETTER&&!state.chapterEight.decision;
  if(reading&&!letterCue){letterCue=true;music.playTrack('tired');}
  else if(!reading&&letterCue){letterCue=false;music.resumeRandom();}
 }
 function sync(){
  if(syncing)return;syncing=true;
  try{
   syncMusic();
   const state=getState(),scene=state.chapterEight;
   if(scene?.decision!=='true')trueEndingReadyAt=null;
   if(scene?.decision&&scene.endingPhase==='messages'){
    const batch=scene.decision==='true'?'xueli.chapter-08-true':'xueli.chapter-08-bad2';
    if(workspace()?.storyDelivered(batch)){
     if(scene.decision!=='true')commit(finishChapterEightMessages(state,now()));
     else if(document.hidden)trueEndingReadyAt=null;
     else{
      if(trueEndingReadyAt===null)trueEndingReadyAt=now();
      if(now()-trueEndingReadyAt>=TRUE_ENDING_HOLD_MS)commit(finishChapterEightMessages(state,now()));
     }
    }
   }
   if(getState().chapterEight?.endingPhase==='cut'){
    workspace()?.chapterEightDisconnected();commit(finishChapterEightCut(getState(),now()));
   }
   const current=getState(),bad1=current.chapterSeven.resolution==='bad',bad2=current.chapterEight?.decision==='bad2'&&current.chapterEight.endingPhase==='done';
   const trueEnding=current.chapterEight?.decision==='true'&&current.chapterEight.endingPhase==='done';
   const ending=bad1?'bad1':bad2?'bad2':trueEnding?'true':null;
   screen.hidden=!ending;screen.classList.toggle('true-ending-screen',trueEnding);control(!!ending);document.body.dataset.ending=ending||'';
   if((bad1||bad2)&&!endingPausedMusic){endingPausedMusic=true;music.pauseRandom();}
   else if(!bad1&&!bad2&&endingPausedMusic){endingPausedMusic=false;music.resumeRandom();}
   if(ending){
    const next=current.lang+':'+ending;
    if(stamp!==next){
     stamp=next;
     if(trueEnding){const copy=globalThis.SnowleyChapterEightCopy.trueEndingScreen;screen.innerHTML=`<div class="chapter-ending-copy"><h1>${t(copy.title.zh,copy.title.en)}</h1><h2>${t(copy.message.zh,copy.message.en)}</h2></div>`;}
     else screen.innerHTML=`<div class="chapter-ending-copy"><h1>BAD END ${bad1?'1':'2'}</h1><h2>${bad1?t('新生计划','New Life Program'):t('被遗忘的人','The Forgotten')}</h2><button type="button" data-return-ending>${t('返回上一步','Go back')}</button></div>`;
    }
   }
   const s=getState();if(s.chapterEight?.decision&&s.chapterEight.endingPhase==='done'&&!s.chapterEight.endingNotified){
    commit({...s,chapterEight:{...s.chapterEight,endingNotified:true}});
    window.dispatchEvent(new CustomEvent(s.chapterEight.decision==='true'?'snowley:true-ending':'snowley:bad-ending',{detail:{chapter:8,ending:s.chapterEight.decision}}));
   }
  }finally{syncing=false;}
 }
 screen.addEventListener('click',event=>{
  if(!event.target.closest('[data-return-ending]'))return;
  const current=getState(),next=current.chapterSeven.resolution==='bad'?returnChapterSevenInvitation(current,now()):returnChapterEightIdentity(current);
  if(next===current)return;
  screen.hidden=true;control(false);stamp='';
  if(current.chapterEight?.decision==='bad2')workspace()?.rewindChapterEightEnding();
  commit(next);render();sync();
 });
 document.addEventListener('scroll',markLetter,true);document.addEventListener('visibilitychange',()=>{markLetter();sync();});
 window.addEventListener('snowley:bad-ending',sync);
 const timer=setInterval(sync,200);
 window.addEventListener('pagehide',()=>{persist();clearInterval(timer);control(false);},{once:true});
 return {sync(){sync();requestAnimationFrame(markLetter);}};
}
