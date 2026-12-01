export const MUSIC_SAVE_KEY='snowley-music:v1';
export const MUSIC_DEFAULT_VOLUME=.25;
export const MUSIC_MIN_GAP_MS=100000;
export const MUSIC_MAX_GAP_MS=190000;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;

// One media element and one scheduler own all background music. UI renders do
// not call this factory or change src. Effects retain their existing player.
export function createMusicManager({tracks,available,audio,storage=null,random=Math.random,
  clock={now:()=>Date.now(),setTimeout:(f,ms)=>setTimeout(f,ms),clearTimeout:id=>clearTimeout(id)},fadeMs=2500}={}) {
  if(!tracks?.length || !audio)throw new Error('A music library and media element are required');
  const library=new Map(tracks.map(track=>[track.id,track]));
  const files=new Set(available || []),first=tracks.find(track=>track.id==='tired') || tracks[0];
  const listeners=new Set();
  let enabled=true,volume=MUSIC_DEFAULT_VOLUME,firstCompleted=false,lastId=null;
  let base={phase:'track',id:first.id,position:0,remaining:0},specific=null,mode='random',randomPaused=false;
  let started=false,playing=false,pending=false,blocked=false,failed=false,disposed=false;
  let generation=0,loadedRecord=null,pendingSeek=null,gapTimer=null,gapDeadline=0,fadeTimer=null,fadeLevel=1,lastSave=0;
  const later=(fn,ms)=>clock.setTimeout(fn,ms);
  const clear=id=>{if(id!==null)clock.clearTimeout(id);};
  const active=()=>mode==='specific'?specific:base;
  const allowed=()=>started && enabled && !disposed && (mode==='specific' || !randomPaused);
  const draw=()=>clamp(finite(random()),0,1);
  function record(raw) {
    if(!raw || !['track','gap','ended'].includes(raw.phase))return null;
    if(raw.phase!=='gap'&&!library.has(raw.id))return null;
    return {phase:raw.phase,id:raw.phase==='gap'?null:raw.id,position:Math.max(0,finite(raw.position)),remaining:clamp(finite(raw.remaining),0,MUSIC_MAX_GAP_MS)};
  }
  try {
    const raw=JSON.parse(storage?.getItem(MUSIC_SAVE_KEY) || 'null');
    if(raw?.schema===1) {
      enabled=raw.enabled!==false;volume=clamp(finite(raw.volume,MUSIC_DEFAULT_VOLUME),0,1);
      firstCompleted=raw.firstCompleted===true;lastId=library.has(raw.lastId)?raw.lastId:null;
      if(firstCompleted)base=record(raw.random) || base;
      else if(raw.random?.id===first.id)base.position=Math.max(0,finite(raw.random.position));
      randomPaused=raw.randomPaused===true;
      if(raw.mode==='specific' && record(raw.specific)?.phase!=='gap' && record(raw.specific)) {specific=record(raw.specific);mode='specific';}
    }
  } catch { /* Music storage is independent of the investigation save. */ }
  function position(a=active()) {
    return a?.phase==='track' && loadedRecord===a ? Math.max(0,finite(audio.currentTime,a.position)) : a?.position || 0;
  }
  function remaining(a=active()) {
    return a?.phase==='gap' && gapTimer!==null && a===active() ? Math.max(0,gapDeadline-clock.now()) : a?.remaining || 0;
  }
  function snapshotRecord(a) {return a?{...a,position:position(a),remaining:remaining(a)}:null;}
  function snapshot() {
    return {schema:1,enabled,volume,firstCompleted,lastId,mode,randomPaused,random:snapshotRecord(base),specific:snapshotRecord(specific)};
  }
  function persist() {
    try {storage?.setItem(MUSIC_SAVE_KEY,JSON.stringify(snapshot()));}catch{}
    lastSave=clock.now();
  }
  function getState() {
    const a=active();
    const status=!started?'idle':!enabled?'paused':mode==='random'&&randomPaused?'story-paused':failed?'unavailable':a.phase==='gap'?'waiting':a.phase==='ended'?'ended':!files.has(a.id)?'unavailable':blocked?'blocked':playing?'playing':pending?'loading':'ready';
    return {enabled,volume,started,status,mode,randomPaused,firstCompleted,lastId,currentId:a.id,track:library.get(a.id)||null,
      position:position(),gapRemainingMs:remaining(),randomGapRemainingMs:remaining(base),disposed};
  }
  function emit() {for(const listener of listeners)listener(getState());}
  function changed() {persist();emit();}
  function applyVolume() {
    // An almost-silent positive gain still obeys audible-autoplay policy;
    // starting at exactly zero can appear to succeed, then be paused on unmute.
    audio.volume=volume===0?0:Math.max(.00001,volume*fadeLevel);
  }
  function stopFade() {clear(fadeTimer);fadeTimer=null;}
  function fadeIn() {
    stopFade();const began=clock.now();fadeLevel=0;applyVolume();
    const tick=()=>{
      fadeLevel=fadeMs<=0?1:clamp((clock.now()-began)/fadeMs,0,1);applyVolume();
      fadeTimer=fadeLevel<1?later(tick,50):null;
    };
    tick();
  }
  function freeze() {
    const a=active();if(a)a.position=position(a);
    if(a?.phase==='gap')a.remaining=remaining(a);
    clear(gapTimer);gapTimer=null;stopFade();generation++;pending=false;playing=false;
    audio.pause();
  }
  function seek() {
    if(!loadedRecord || loadedRecord!==active() || pendingSeek===null || audio.readyState===0)return;
    const duration=finite(audio.duration,Infinity);
    try {audio.currentTime=Math.min(pendingSeek,Math.max(0,duration-.01));pendingSeek=null;}catch{}
  }
  function configure(a) {
    if(loadedRecord===a)return;
    audio.pause();audio.src=library.get(a.id).src;loadedRecord=a;pendingSeek=a.position;seek();
  }
  function chooseNext() {
    const pool=tracks.filter(track=>files.has(track.id)&&track.id!==lastId);
    if(!pool.length){failed=true;emit();return;}
    const track=pool[Math.min(pool.length-1,Math.floor(draw()*pool.length))];
    base={phase:'track',id:track.id,position:0,remaining:0};failed=false;blocked=false;kick();changed();
  }
  function schedule() {
    if(gapTimer!==null || !allowed())return;
    if(base.remaining<=0){chooseNext();return;}
    gapDeadline=clock.now()+base.remaining;
    gapTimer=later(()=>{gapTimer=null;base.remaining=0;if(allowed())chooseNext();},base.remaining);
  }
  function failedPlayback(error,token) {
    if(token!==generation || disposed)return;
    pending=false;playing=false;stopFade();
    blocked=error?.name==='NotAllowedError';failed=!blocked;
    changed();
  }
  function kick() {
    if(!allowed())return;
    const a=active();
    if(a.phase==='gap'){schedule();return;}
    if(a.phase==='ended'||playing||pending||blocked||failed)return;
    if(!files.has(a.id)){emit();return;}
    configure(a);fadeLevel=0;applyVolume();pending=true;
    const token=++generation;
    let attempt;
    try {attempt=audio.play();}catch(error){failedPlayback(error,token);return;}
    emit();
    Promise.resolve(attempt).then(()=>{
      if(token!==generation || !allowed())return;
      pending=false;playing=true;blocked=false;failed=false;fadeIn();changed();
    },error=>failedPlayback(error,token));
  }
  function ended() {
    const a=active();if(!playing || a!==loadedRecord || a.phase!=='track')return;
    const id=a.id;freeze();blocked=false;failed=false;
    if(mode==='specific'){a.phase='ended';changed();return;}
    firstCompleted=firstCompleted || id===first.id;lastId=id;
    base={phase:'gap',id:null,position:0,remaining:MUSIC_MIN_GAP_MS+Math.floor(draw()*(MUSIC_MAX_GAP_MS-MUSIC_MIN_GAP_MS))};
    schedule();changed();
  }
  function mediaError() {
    if(active()?.phase!=='track' || loadedRecord!==active())return;
    freeze();failed=true;blocked=false;changed();
  }
  function timeUpdate() {if(clock.now()-lastSave>=5000)persist();}
  audio.preload='none';audio.loop=false;applyVolume();
  audio.addEventListener('ended',ended);audio.addEventListener('error',mediaError);audio.addEventListener('loadedmetadata',seek);audio.addEventListener('timeupdate',timeUpdate);
  const api={
    start(){if(!started && !disposed){started=true;kick();changed();}return getState();},
    unlock(){if(allowed() && active().phase==='track' && files.has(active().id) && !playing && !pending && !failed){blocked=false;kick();}return getState();},
    setEnabled(value){
      const next=Boolean(value);if(disposed || enabled===next)return;
      if(!next)freeze();enabled=next;
      if(next){blocked=false;failed=false;kick();}changed();
    },
    setVolume(value){if(!Number.isFinite(value)||disposed)return;volume=clamp(value,0,1);applyVolume();changed();},
    pauseRandom(){if(disposed || randomPaused)return;if(mode==='random')freeze();randomPaused=true;changed();},
    playTrack(id){
      if(disposed || !library.has(id) || !files.has(id))return false;
      freeze();randomPaused=true;mode='specific';specific={phase:'track',id,position:0,remaining:0};blocked=false;failed=false;kick();changed();return true;
    },
    resumeRandom(){
      if(disposed || mode==='random'&&!randomPaused)return;
      freeze();mode='random';specific=null;randomPaused=false;blocked=false;failed=false;kick();changed();
    },
    getState,snapshot,persist,
    subscribe(listener){listeners.add(listener);listener(getState());return()=>listeners.delete(listener);},
    dispose(){if(disposed)return;freeze();persist();disposed=true;listeners.clear();audio.removeEventListener('ended',ended);audio.removeEventListener('error',mediaError);audio.removeEventListener('loadedmetadata',seek);audio.removeEventListener('timeupdate',timeUpdate);},
  };
  return api;
}

export function getGlobalMusic({tracks,available}) {
  const key=Symbol.for('snowley.globalMusic');
  if(globalThis[key] && !globalThis[key].getState().disposed)return globalThis[key];
  let storage=null;try{storage=globalThis.localStorage;}catch{}
  const audio=document.createElement('audio');audio.id='global-music-player';audio.hidden=true;document.body.append(audio);
  const manager=createMusicManager({tracks,available,audio,storage});
  const unlock=event=>{
    if(!event.isTrusted || event.repeat || event.target?.closest?.('[data-music-toggle]'))return;
    manager.unlock();
  };
  document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);
  window.addEventListener('pagehide',manager.persist);
  const dispose=manager.dispose;manager.dispose=()=>{dispose();document.removeEventListener('pointerdown',unlock,true);document.removeEventListener('keydown',unlock,true);window.removeEventListener('pagehide',manager.persist);audio.remove();if(globalThis[key]===manager)delete globalThis[key];};
  globalThis[key]=manager;globalThis.SnowleyMusic=manager;
  return manager;
}
