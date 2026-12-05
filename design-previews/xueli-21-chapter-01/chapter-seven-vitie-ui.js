import {chapterSevenEventActive,chapterSevenMetalReaderActive,addChapterSevenMetalReading,claimChapterSevenSecondVoice,finishChapterSevenSecondVoice,beginChapterSevenVitieInput,advanceChapterSevenVitieInput,finishChapterSevenVitieInput,CHAPTER_SEVEN_VITIE_QUERY,CHAPTER_SEVEN_SECOND_VOICE_FILE} from './chapter-seven-model.js';

// Uses the existing browser field and reader. No new window, pointer or focus effects.
export function createChapterSevenVitieUI({getState,setState,persist,renderSearch,openArchive,voice,onAutomaticTyping=()=>{},now=()=>Date.now(),random=Math.random}){
 let lastAt=now(),wasReading=false,lastSaved=lastAt,secondPlaying=false,syncing=false,nextInputAt=null,controlled=false,priorInert=false;
 const visible=()=>!document.hidden&&getState().workspace==='computer'&&document.body.dataset.site==='xueli';
 const reading=()=>visible()&&chapterSevenMetalReaderActive(getState())&&!!document.querySelector('[data-document="CH7-NEWS-METAL-EXHIBITION"]')?.getClientRects().length;
 function commit(next,{save=true}={}){if(next===getState())return false;setState(next);if(save)persist();return true;}
 function control(active){if(active===controlled)return;const root=document.querySelector('#root');if(active){priorInert=root.inert;root.inert=true;}else root.inert=priorInert;controlled=active;}
 function elapsed(){const time=now(),current=reading(),delta=Math.max(0,Math.min(1000,time-lastAt));if(wasReading&&current)commit(addChapterSevenMetalReading(getState(),delta,{visible:true}),{save:time-lastSaved>=500});if(time-lastSaved>=500)lastSaved=time;lastAt=time;wasReading=current;}
 function sync(){
  if(syncing)return;syncing=true;
  try{
   elapsed();if(!chapterSevenEventActive(getState())){control(false);return;}
   if(visible()&&!secondPlaying){const claimed=claimChapterSevenSecondVoice(getState());if(claimed!==getState()){
    commit(claimed);secondPlaying=true;
    Promise.resolve().then(()=>voice.play({file:CHAPTER_SEVEN_SECOND_VOICE_FILE})).catch(()=>{}).finally(()=>{secondPlaying=false;commit(finishChapterSevenSecondVoice(getState()));sync();});
   }}
   let v=getState().chapterSeven.vitie;if(!v.secondVoiceFinished||secondPlaying)return;
   if(!visible()){nextInputAt=null;return;}
   if(!v.inputStarted){commit(beginChapterSevenVitieInput(getState()));renderSearch();v=getState().chapterSeven.vitie;nextInputAt=null;}
   if(!v.inputComplete){
    control(true);const input=document.querySelector('#query');if(!input){renderSearch();return;}
    if(input.value!==getState().query)input.value=getState().query;
    if(nextInputAt===null)nextInputAt=now()+(v.inputIndex===CHAPTER_SEVEN_VITIE_QUERY.length?300:70+Math.floor(Math.max(0,Math.min(.999,random()))*41));
    if(now()<nextInputAt)return;
    if(v.inputIndex<CHAPTER_SEVEN_VITIE_QUERY.length){if(commit(advanceChapterSevenVitieInput(getState(),{automatic:true})))onAutomaticTyping();input.value=getState().query;nextInputAt=null;return;}
    commit(finishChapterSevenVitieInput(getState(),{automatic:true}));control(false);renderSearch();return;
   }
   control(false);if(v.archiveUnlocked&&!v.archiveRead)openArchive();
  }finally{syncing=false;}
 }
 function visibility(){const time=now();if(wasReading)commit(addChapterSevenMetalReading(getState(),Math.max(0,Math.min(1000,time-lastAt)),{visible:true}));lastAt=time;wasReading=reading();nextInputAt=null;persist();sync();}
 const interval=setInterval(sync,20);
 document.addEventListener('visibilitychange',visibility);
 document.addEventListener('click',elapsed,true);
 window.addEventListener('pagehide',()=>{elapsed();persist();clearInterval(interval);control(false);},{once:true});
 return {sync,reset(){lastAt=now();wasReading=false;nextInputAt=null;control(false);}};
}
