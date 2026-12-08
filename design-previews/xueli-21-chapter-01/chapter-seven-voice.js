import {CHAPTER_SEVEN_VOICE_FILE} from './chapter-seven-model.js';
import {chapterSevenVoiceFile} from './chapter-seven-voice-assets.js';
// A dialogue clip, separate from the existing single background-music manager.
export function createChapterSevenVoice({getLanguage=()=> 'zh',makeAudio=src=>new Audio(src),schedule=setTimeout,cancel=clearTimeout}={}){
 let audio=null,pending=null,stop=null;
 return {stop(){stop?.();},play({file=CHAPTER_SEVEN_VOICE_FILE,timeoutMs=20000}={}){
  if(pending)return pending;
  let done=false,timer,resolve;
  const current=new Promise(complete=>{resolve=complete;});pending=current;
  const finish=()=>{if(done)return;done=true;cancel(timer);audio?.pause();pending=null;stop=null;resolve();};stop=finish;
   try{
    const localized=chapterSevenVoiceFile(file,getLanguage());
    audio=makeAudio(globalThis.XueliAssets?.[localized]||localized);
    audio.playbackRate=1;audio.preload='auto';
    audio.addEventListener('ended',finish,{once:true});audio.addEventListener('error',finish,{once:true});
    timer=schedule(finish,timeoutMs);
    // Start within the actual Search gesture. Failure always returns to normal results.
    Promise.resolve(audio.play()).catch(finish);
   }catch{finish();}
  return current;
 }};
}
