// Original Kenney Interface Sounds confirmation_002.wav, CC0. See audio/effects/SOURCE.json.
export const DOWNLOAD_COMPLETE_FILE='audio/effects/install-complete.wav';
export function createDownloadSound({enabled=()=>true,host=globalThis.document,makeContext=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)(),loadBytes=async()=>{
  const src=globalThis.XueliAssets?.[DOWNLOAD_COMPLETE_FILE]||DOWNLOAD_COMPLETE_FILE;
  if(src.startsWith('data:'))return Uint8Array.from(atob(src.slice(src.indexOf(',')+1)),c=>c.charCodeAt(0)).buffer;
  const response=await fetch(src);if(!response.ok)throw new Error('Sound unavailable');return response.arrayBuffer();
}}={}){
  let context,buffer,loading,disposed=false;
  async function prepare(){
    if(disposed)return null;
    try{
      context ||= makeContext();
      if(context.state==='suspended')await context.resume();
      loading ||= loadBytes().then(bytes=>context.decodeAudioData(bytes));
      buffer ||= await loading;return buffer;
    }catch{loading=null;return null;}
  }
  const unlock=()=>{void prepare();};
  host?.addEventListener('pointerdown',unlock,{capture:true,once:true});
  host?.addEventListener('keydown',unlock,{capture:true,once:true});
  return {
    async play(){
      if(disposed||!enabled()||host?.hidden)return false;
      const decoded=await prepare();if(!decoded||disposed||!enabled()||host?.hidden)return false;
      const source=context.createBufferSource(),gain=context.createGain();source.buffer=decoded;gain.gain.value=.3;
      source.connect(gain);gain.connect(context.destination);source.onended=()=>{source.disconnect();gain.disconnect();};source.start();return true;
    },
    dispose(){disposed=true;host?.removeEventListener('pointerdown',unlock,true);host?.removeEventListener('keydown',unlock,true);void context?.close();},
  };
}
