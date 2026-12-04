import {CHAPTER_SEVEN_VOICE_FILE} from './chapter-seven-model.js';
// A dialogue clip, separate from the existing single background-music manager.
export function createChapterSevenVoice({makeAudio=src=>new Audio(src),schedule=setTimeout,cancel=clearTimeout}={}){
 let audio=null,pending=null;
 return {play(){
  if(pending)return pending;
  let done=false,timer;
  pending=new Promise(resolve=>{
   const finish=()=>{if(done)return;done=true;cancel(timer);audio?.pause();pending=null;resolve();};
   try{
    audio=makeAudio(globalThis.XueliAssets?.[CHAPTER_SEVEN_VOICE_FILE]||CHAPTER_SEVEN_VOICE_FILE);
    audio.playbackRate=1;audio.preload='auto';
    audio.addEventListener('ended',finish,{once:true});audio.addEventListener('error',finish,{once:true});
    timer=schedule(finish,20000);
    // Start within the actual Search gesture. Failure always returns to normal results.
    Promise.resolve(audio.play()).catch(finish);
   }catch{finish();}
  });
  return pending;
 }};
}
