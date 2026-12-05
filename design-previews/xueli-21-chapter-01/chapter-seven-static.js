export const CHAPTER_SEVEN_STATIC_FILE='audio/effects/chapter-seven-static.wav';
export const CHAPTER_SEVEN_STATIC_FIRST_GAP=[3000,7000];
export const CHAPTER_SEVEN_STATIC_GAP=[18000,42000];

// One automatic ambience player for this page, independent of dialogue and BGM.
export function createChapterSevenStatic({active,enabled=()=>true,host=globalThis.document,paused=()=>Boolean(host?.hidden),makeAudio=src=>new Audio(src),now=()=>Date.now(),random=Math.random,schedule=setTimeout,cancel=clearTimeout}={}){
 let audio=null,timer=null,dueAt=null,remaining=0,phase='idle',inChapter=false,disposed=false,serial=0,plays=0;
 const allowed=()=>!disposed&&active()&&enabled()&&!paused();
 const draw=([low,high])=>low+Math.floor(Math.max(0,Math.min(.999999,Number(random())||0))*(high-low+1));
 function clear(){if(timer!==null)cancel(timer);timer=null;dueAt=null;}
 function silence(){try{audio?.pause();if(audio)audio.currentTime=0;}catch{}serial++;}
 function queueGap(first=false){clear();phase='waiting';remaining=draw(first?CHAPTER_SEVEN_STATIC_FIRST_GAP:CHAPTER_SEVEN_STATIC_GAP);sync();}
 function finished(){if(!['starting','playing'].includes(phase))return;silence();queueGap();}
 function fail(error){
  if(!['starting','playing'].includes(phase))return;
  clear();silence();
  if(error?.name==='NotAllowedError'){phase='blocked';remaining=0;}else queueGap();
 }
 function getAudio(){
  if(audio)return audio;
  audio=makeAudio(globalThis.XueliAssets?.[CHAPTER_SEVEN_STATIC_FILE]||CHAPTER_SEVEN_STATIC_FILE);
  audio.preload='auto';audio.loop=false;
  audio.addEventListener('ended',finished);audio.addEventListener('error',()=>fail());return audio;
 }
 function play(){
  clear();if(!allowed()){sync();return;}
  const token=++serial;phase='starting';
  try{
   const clip=getAudio();clip.currentTime=0;clip.volume=.48;clip.playbackRate=draw([88,112])/100;
   // Try automatically. A blocked browser resumes from an ordinary game gesture.
   const pending=clip.play();plays++;
   timer=schedule(finished,4000);dueAt=now()+4000;
   Promise.resolve(pending).then(()=>{
    if(token!==serial){if(!allowed()||!['starting','playing'].includes(phase))clip.pause();return;}
    if(!allowed()){sync();return;}phase='playing';
   }).catch(error=>{if(token===serial)fail(error);});
  }catch(error){if(token===serial)fail(error);}
 }
 function sync(){
  if(disposed)return;
  if(!active()){
   if(inChapter||phase!=='idle'){clear();silence();}inChapter=false;phase='idle';remaining=0;return;
  }
  if(!inChapter){inChapter=true;phase='waiting';remaining=draw(CHAPTER_SEVEN_STATIC_FIRST_GAP);}
  if(!allowed()){
   if(phase==='waiting'&&timer!==null)remaining=Math.max(0,dueAt-now());
   if(['starting','playing'].includes(phase)){silence();phase='waiting';remaining=draw(CHAPTER_SEVEN_STATIC_GAP);}
   clear();return;
  }
  if(phase==='waiting'&&timer===null){dueAt=now()+remaining;timer=schedule(()=>{timer=null;dueAt=null;remaining=0;play();},remaining);}
 }
 function unlock(){if(phase==='blocked'&&allowed())play();else sync();}
 host?.addEventListener('pointerdown',unlock,true);host?.addEventListener('keydown',unlock,true);host?.addEventListener('touchend',unlock,true);host?.addEventListener('visibilitychange',sync);
 return {sync,getState(){return {phase,plays,inChapter,remainingMs:phase==='waiting'&&dueAt!==null?Math.max(0,dueAt-now()):remaining};},dispose(){if(disposed)return;clear();silence();disposed=true;phase='idle';host?.removeEventListener('pointerdown',unlock,true);host?.removeEventListener('keydown',unlock,true);host?.removeEventListener('touchend',unlock,true);host?.removeEventListener('visibilitychange',sync);}};
}
