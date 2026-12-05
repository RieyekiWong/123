import test from 'node:test';
import assert from 'node:assert/strict';
import {createMusicManager,MUSIC_SAVE_KEY,MUSIC_MIN_GAP_MS,MUSIC_MAX_GAP_MS} from './global-music.js';
import {MUSIC_LIBRARY} from './music-library.js';
class Clock {
 time=0;next=0;tasks=new Map();now=()=>this.time;
 setTimeout=(f,ms)=>{const id=++this.next;this.tasks.set(id,{f,at:this.time+ms});return id;};
 clearTimeout=id=>this.tasks.delete(id);
 advance(ms){const end=this.time+ms;for(;;){const item=[...this.tasks].sort((a,b)=>a[1].at-b[1].at)[0];if(!item||item[1].at>end)break;this.time=item[1].at;this.tasks.delete(item[0]);item[1].f();}this.time=end;}
}
class Media {
 volume=1;currentTime=0;duration=300;readyState=1;paused=true;listeners=new Map();plays=[];srcWrites=0;denied=false;
 set src(value){this.url=value;this.currentTime=0;this.srcWrites++;}get src(){return this.url;}
 addEventListener=(event,fn)=>this.listeners.set(event,fn);removeEventListener=event=>this.listeners.delete(event);
 play(){this.plays.push(this.src);if(this.denied){this.denied=false;return Promise.reject(Object.assign(new Error('gesture required'),{name:'NotAllowedError'}));}this.paused=false;return Promise.resolve();}
 pause(){this.paused=true;}
 end(){this.currentTime=this.duration;this.paused=true;this.listeners.get('ended')?.();}
}
const flush=()=>Promise.resolve();
function setup({random=()=>0,available=MUSIC_LIBRARY.map(t=>t.id),saved=null,storageThrows=false,chapter=1}={}) {
 const clock=new Clock(),audio=new Media(),savedValues=new Map(saved?[[MUSIC_SAVE_KEY,JSON.stringify(saved)]]:[]);
 const storage={getItem:k=>savedValues.get(k),setItem:(k,v)=>{if(storageThrows)throw Error('full');savedValues.set(k,v);}};
 const music=createMusicManager({tracks:MUSIC_LIBRARY,available,audio,storage,clock,random,chapter});return {clock,audio,music,savedValues};
}
test('the four named tracks use local MP3 paths and retain author and source credits',()=>{
 assert.deepEqual(MUSIC_LIBRARY.slice(0,4).map(t=>t.title),['Tired','Loaded','Hope','Twilight Blur']);
 for(const t of MUSIC_LIBRARY.slice(0,4)){assert.equal(t.author,'SergeQuadrado');assert.match(t.src,/^audio\/music\/.+\.mp3$/);assert.match(t.source,/^https:\/\/pixabay.com\/music\//);}
});
test('Tired is first, default volume is 25%, and playback fades in without reloading the source',async()=>{
 const {music,audio,clock}=setup();assert.equal(audio.plays.length,0);music.start();music.start();music.unlock();await flush();
 assert.equal(music.getState().currentId,'tired');assert.equal(audio.plays.length,1);assert.equal(music.getState().volume,.25);assert.ok(audio.volume<.001);
 clock.advance(1250);assert.equal(audio.volume,.125);music.setVolume(.4);assert.equal(audio.volume,.2);clock.advance(1250);assert.equal(audio.volume,.4);assert.equal(audio.srcWrites,1);
});
test('each natural ending gets a fresh 100–190s gap; selection never repeats the previous song',async()=>{
 assert.equal(MUSIC_MIN_GAP_MS,100000);assert.equal(MUSIC_MAX_GAP_MS,190000);
 for(const draw of [0,.5,1]) {
  const {music,audio,clock}=setup({random:()=>draw});music.start();await flush();
  for(let i=0;i<12;i++) {
   const previous=music.getState().currentId;audio.end();const gap=music.getState().gapRemainingMs;
   assert.ok(gap>=100000&&gap<=190000);clock.advance(gap-1);assert.equal(music.getState().status,'waiting');
   clock.advance(1);await flush();assert.notEqual(music.getState().currentId,previous);assert.equal(music.getState().status,'playing');
  }
 }
});
test('Tired stays eligible after its opening play',async()=>{
 const {music,audio,clock}=setup();music.start();await flush();audio.end();clock.advance(MUSIC_MIN_GAP_MS);await flush();assert.equal(music.getState().currentId,'loaded');
 audio.end();clock.advance(MUSIC_MIN_GAP_MS);await flush();assert.equal(music.getState().currentId,'tired');assert.equal(music.getState().firstCompleted,true);
});
test('manual off pauses a track at its exact position and on resumes that same source',async()=>{
 const {music,audio,clock}=setup();music.start();await flush();clock.advance(2500);audio.currentTime=41.75;
 music.setEnabled(false);assert.equal(audio.paused,true);clock.advance(600000);assert.equal(audio.plays.length,1);
 music.setEnabled(true);await flush();assert.equal(audio.currentTime,41.75);assert.equal(audio.srcWrites,1);assert.equal(audio.plays.length,2);assert.equal(music.getState().status,'playing');
});
test('manual off freezes the remaining quiet interval and on resumes its countdown',async()=>{
 const {music,audio,clock}=setup();music.start();await flush();audio.end();clock.advance(10000);music.setEnabled(false);
 assert.equal(music.getState().gapRemainingMs,90000);clock.advance(300000);assert.equal(music.getState().gapRemainingMs,90000);assert.equal(audio.plays.length,1);
 music.setEnabled(true);clock.advance(89999);assert.equal(audio.plays.length,1);clock.advance(1);await flush();assert.equal(music.getState().currentId,'loaded');
});
test('autoplay rejection waits for interaction and repeated start/unlock calls cannot stack players',async()=>{
 const {music,audio}=setup();audio.denied=true;music.start();await flush();assert.equal(music.getState().status,'blocked');
 music.start();assert.equal(audio.plays.length,1);music.unlock();music.unlock();await flush();assert.equal(audio.plays.length,2);assert.equal(music.getState().status,'playing');
});
test('story pause, one-shot override and explicit random resume retain the original track position',async()=>{
 const {music,audio}=setup();music.start();await flush();audio.currentTime=18;music.pauseRandom();assert.equal(music.getState().status,'story-paused');
 assert.equal(music.playTrack('hope'),true);await flush();assert.equal(music.getState().mode,'specific');assert.equal(music.getState().currentId,'hope');assert.equal(audio.currentTime,0);
 audio.end();assert.equal(music.getState().status,'ended');music.resumeRandom();await flush();assert.equal(music.getState().currentId,'tired');assert.equal(audio.currentTime,18);assert.equal(music.getState().status,'playing');
});
test('story overrides preserve a suspended random gap and never bypass a manual off preference',async()=>{
 const {music,audio,clock}=setup();music.start();await flush();audio.end();clock.advance(7000);music.pauseRandom();music.playTrack('hope');await flush();clock.advance(9000);
 music.setEnabled(false);music.resumeRandom();assert.equal(music.getState().status,'paused');assert.equal(music.getState().gapRemainingMs,93000);
 clock.advance(500000);music.setEnabled(true);clock.advance(93000);await flush();assert.equal(music.getState().currentId,'loaded');
});
test('new visits retain volume and off preferences but start the playlist at Tired from zero',async()=>{
 const first=setup();first.music.start();await flush();first.audio.currentTime=52;first.music.setVolume(.18);first.music.setEnabled(false);
 const restored=setup({saved:JSON.parse(first.savedValues.get(MUSIC_SAVE_KEY))});restored.music.start();
 assert.equal(restored.audio.plays.length,0);assert.equal(restored.music.getState().volume,.18);assert.equal(restored.music.getState().position,0);
 restored.music.setEnabled(true);await flush();assert.equal(restored.music.getState().currentId,'tired');assert.equal(restored.audio.currentTime,0);
});
const savedGap=(extra={})=>({schema:1,enabled:true,volume:.25,firstCompleted:true,lastId:'tired',mode:'random',randomPaused:false,random:{phase:'gap',id:null,position:0,remaining:170000},...extra});
test('saved gaps and previously played songs cannot delay or replace the first Tired in a new visit',async()=>{
 for(const saved of [savedGap(),savedGap({random:{phase:'track',id:'loaded',position:43,remaining:0}}),savedGap({mode:'specific',randomPaused:true,specific:{phase:'track',id:'hope',position:22}})]) {
  const {music,audio}=setup({saved});music.start();assert.equal(audio.plays.length,1);await flush();
  assert.equal(music.getState().currentId,'tired');assert.equal(audio.currentTime,0);assert.equal(music.getState().gapRemainingMs,0);
  assert.equal(music.getState().firstCompleted,false);assert.equal(music.getState().lastId,null);assert.equal(music.getState().status,'playing');
 }
});
test('ordinary starts keep the current gap; restarting cancels it and begins a new Tired from zero',async()=>{
 const {music,audio,clock}=setup();music.start();await flush();audio.end();clock.advance(12000);
 music.start();music.start();assert.equal(music.getState().gapRemainingMs,88000);assert.equal(audio.plays.length,1);
 music.restart();await flush();assert.equal(music.getState().currentId,'tired');assert.equal(audio.currentTime,0);assert.equal(audio.plays.length,2);
 assert.equal(music.getState().firstCompleted,false);assert.equal(music.getState().lastId,null);
 clock.advance(88000);assert.equal(audio.plays.length,2);assert.equal(music.getState().currentId,'tired');
 audio.currentTime=23;music.start();assert.equal(audio.currentTime,23);assert.equal(audio.srcWrites,2);
 music.restart();await flush();assert.equal(audio.currentTime,0);assert.equal(audio.srcWrites,3);
 audio.end();assert.equal(music.getState().gapRemainingMs,MUSIC_MIN_GAP_MS);
});
test('a confirmed restart clears music overrides while preserving manual off and volume',async()=>{
 const {music,audio}=setup();music.start();await flush();music.playTrack('hope');await flush();
 music.setVolume(.38);music.setEnabled(false);const plays=audio.plays.length;music.restart();
 assert.equal(music.getState().status,'paused');assert.equal(music.getState().mode,'random');assert.equal(music.getState().randomPaused,false);
 assert.equal(music.getState().currentId,'tired');assert.equal(music.getState().position,0);assert.equal(music.getState().volume,.38);assert.equal(audio.plays.length,plays);
 music.setEnabled(true);await flush();assert.equal(audio.currentTime,0);assert.equal(music.getState().currentId,'tired');
});
test('a restored music save waits only for autoplay unlock, with no scheduled silence before Tired',async()=>{
 const {music,audio}=setup({saved:savedGap()});audio.denied=true;music.start();await flush();
 assert.equal(music.getState().status,'blocked');assert.equal(music.getState().gapRemainingMs,0);
 music.unlock();await flush();assert.equal(music.getState().status,'playing');assert.equal(audio.plays.length,2);assert.equal(music.getState().currentId,'tired');
});
test('missing files stay silent, keep Tired selected and never load a webpage or run a retry loop',()=>{
 const {music,audio,clock}=setup({available:[]});music.start();clock.advance(1000000);music.unlock();assert.equal(music.getState().status,'unavailable');assert.equal(music.getState().currentId,'tired');assert.equal(audio.plays.length,0);assert.equal(audio.srcWrites,0);assert.equal(music.playTrack('unknown'),false);
});
test('duplicate ended events cannot reset the gap; invalid saved data cannot skip the first Tired',async()=>{
 const {music,audio,clock}=setup({saved:{schema:1,firstCompleted:false,volume:8,random:{phase:'track',id:'hope',position:150}}});music.start();await flush();assert.equal(music.getState().currentId,'tired');assert.equal(music.getState().volume,1);
 audio.end();clock.advance(5000);audio.end();assert.equal(music.getState().gapRemainingMs,95000);
});
test('a stale play promise cannot restart music after manual off; denied storage does not stop playback',async()=>{
 const {music,audio}=setup({storageThrows:true});let resolve;audio.play=()=>new Promise(done=>resolve=done);
 music.start();music.setEnabled(false);resolve();await flush();assert.equal(music.getState().status,'paused');assert.equal(audio.paused,true);
 music.dispose();assert.equal(music.getState().disposed,true);
});

test('providing other tracks alone cannot replace the required first Tired',()=>{
 const {music,audio}=setup({available:['loaded','hope','twilight-blur']});music.start();assert.equal(music.getState().currentId,'tired');assert.equal(music.getState().status,'unavailable');assert.equal(audio.plays.length,0);
});
test('a one-track library never loops the same song when the silence ends',async()=>{
 const {music,audio,clock}=setup({available:['tired']});music.start();await flush();audio.end();clock.advance(MUSIC_MIN_GAP_MS);assert.equal(music.getState().status,'unavailable');assert.equal(audio.plays.length,1);assert.equal(clock.tasks.size,0);
});
test('the three new local paths are unique and gated at chapter five, without invented credits or audio webpages',()=>{
 const newTracks=MUSIC_LIBRARY.slice(4);assert.equal(newTracks.length,3);assert.equal(new Set(MUSIC_LIBRARY.map(t=>t.id)).size,7);
 assert.deepEqual(newTracks.map(t=>t.src),['audio/music/dark-melancholic-atmosphere.mp3','audio/music/atmospheric-mysterious-ambiance.mp3','audio/music/chill-synthwave-1.mp3']);
 for(const t of newTracks){assert.equal(t.minChapter,5);assert.ok(!t.src.startsWith('http'));}
});
test('chapters one to four cannot draw late music, while five and six can draw each new track and retain the old four',async()=>{
 const original=MUSIC_LIBRARY.slice(0,4).map(t=>t.id),late=MUSIC_LIBRARY.slice(4).map(t=>t.id);
 for(const chapter of [1,2,3,4]){const {music,audio,clock}=setup({chapter,random:()=>1});assert.deepEqual(music.getState().eligibleIds,original);music.start();await flush();for(let i=0;i<5;i++){audio.end();clock.advance(MUSIC_MAX_GAP_MS);await flush();assert.ok(!late.includes(music.getState().currentId));}}
 for(const chapter of [5,6])for(const index of [3,4,5]){const draw=(index+.25)/6,{music,audio,clock}=setup({chapter,random:()=>draw});assert.equal(music.getState().eligibleIds.length,7);for(const id of original)assert.ok(music.getState().eligibleIds.includes(id));music.start();await flush();assert.equal(music.getState().currentId,'tired');audio.end();clock.advance(MUSIC_MAX_GAP_MS);await flush();assert.equal(music.getState().currentId,late[index-3]);}
});
test('chapter advancement updates the next random draw without resetting the current song, gap, volume or story override',async()=>{
 const {music,audio,clock}=setup({chapter:4,random:()=>1});music.start();await flush();audio.currentTime=37;music.setVolume(.37);const writes=audio.srcWrites,plays=audio.plays.length;music.setChapter(5);assert.equal(audio.currentTime,37);assert.equal(audio.srcWrites,writes);assert.equal(audio.plays.length,plays);assert.equal(music.getState().eligibleIds.length,7);music.setChapter(5);assert.equal(audio.srcWrites,writes);
 audio.end();clock.advance(15000);const remaining=music.getState().gapRemainingMs;music.setChapter(6);assert.equal(music.getState().gapRemainingMs,remaining);clock.advance(remaining);await flush();assert.equal(music.getState().currentId,'chill-synthwave-1');
 music.pauseRandom();music.playTrack('hope');await flush();audio.currentTime=28;music.setChapter(5);assert.equal(music.getState().mode,'specific');assert.equal(music.getState().currentId,'hope');assert.equal(audio.currentTime,28);music.resumeRandom();await flush();assert.equal(music.getState().currentId,'chill-synthwave-1');
});
test('game pause freezes track and silence, and resume preserves manual mute and Hope override state',async()=>{
 const {music,audio,clock}=setup({chapter:5});music.start();await flush();audio.currentTime=22;music.setPaused(true);assert.equal(audio.paused,true);assert.equal(music.getState().status,'paused');const writes=audio.srcWrites;clock.advance(500000);music.setPaused(false);await flush();assert.equal(audio.currentTime,22);assert.equal(audio.srcWrites,writes);
 audio.end();clock.advance(9000);music.setPaused(true);const gap=music.getState().gapRemainingMs;clock.advance(500000);assert.equal(music.getState().gapRemainingMs,gap);music.setPaused(false);clock.advance(gap);await flush();assert.equal(music.getState().currentId,'loaded');
 music.playTrack('hope');await flush();audio.currentTime=13;music.setPaused(true);music.setEnabled(false);music.setPaused(false);assert.equal(music.getState().status,'paused');assert.equal(music.getState().mode,'specific');music.setEnabled(true);await flush();assert.equal(audio.currentTime,13);assert.equal(music.getState().currentId,'hope');music.resumeRandom();await flush();assert.equal(music.getState().currentId,'loaded');
});
test('missing new files are excluded from the real pool in chapter five and media errors do not throw or create a second player',async()=>{
 const {music,audio,clock}=setup({chapter:5,available:MUSIC_LIBRARY.slice(0,4).map(t=>t.id),random:()=>1});assert.equal(music.getState().eligibleIds.length,4);music.start();await flush();for(let i=0;i<4;i++){audio.end();clock.advance(MUSIC_MAX_GAP_MS);await flush();assert.ok(!MUSIC_LIBRARY.slice(4).some(t=>t.src===audio.src));}
 const badId=music.getState().currentId;assert.doesNotThrow(()=>audio.listeners.get('error')());assert.equal(music.getState().status,'waiting');assert.equal(audio.paused,true);assert.ok(!music.getState().eligibleIds.includes(badId));assert.deepEqual(music.getState().unavailableIds,[badId]);clock.advance(MUSIC_MAX_GAP_MS);await flush();assert.equal(music.getState().status,'playing');assert.notEqual(music.getState().currentId,badId);
});
test('late music still has a quiet interval after each ending and never repeats; chapter rollback excludes it',async()=>{
 const {music,audio,clock}=setup({chapter:5,random:()=>1});music.start();await flush();let previous='tired';for(let i=0;i<12;i++){audio.end();const gap=music.getState().gapRemainingMs;assert.ok(gap>=100000&&gap<=190000);clock.advance(gap-1);assert.equal(music.getState().status,'waiting');clock.advance(1);await flush();assert.notEqual(music.getState().currentId,previous);previous=music.getState().currentId;}
 music.playTrack('tired');await flush();music.resumeRandom();await flush();music.setChapter(4);assert.ok(music.getState().eligibleIds.every(id=>!MUSIC_LIBRARY.slice(4).some(t=>t.id===id)));clock.advance(MUSIC_MAX_GAP_MS);await flush();assert.ok(MUSIC_LIBRARY.slice(0,4).some(t=>t.id===music.getState().currentId));
});

test('chapter seven stops both random music and an active Hope cue without changing preferences',async()=>{
 for(const specific of [false,true]){const {music,audio,clock}=setup({chapter:6});music.start();await flush();if(specific){music.playTrack('hope');await flush();}music.setVolume(.37);audio.currentTime=41;music.setChapter(7);const played=audio.plays.length;assert.equal(audio.paused,true);assert.equal(music.getState().chapterSilent,true);assert.equal(music.getState().status,'story-paused');assert.equal(music.getState().enabled,true);assert.equal(music.getState().volume,.37);assert.equal(music.getState().position,41);clock.advance(1000000);music.unlock();music.setPaused(true);music.setPaused(false);music.setEnabled(false);music.setEnabled(true);music.resumeRandom();assert.equal(music.playTrack('hope'),false);await flush();assert.equal(audio.plays.length,played);assert.equal(audio.paused,true);}
});
test('chapter seven freezes a pending random interval and never starts a song when its timer expires',async()=>{
 const {music,audio,clock}=setup({chapter:6});music.start();await flush();audio.end();clock.advance(20000);const remaining=music.getState().gapRemainingMs;music.setChapter(7);clock.advance(1000000);assert.equal(audio.plays.length,1);assert.equal(music.getState().gapRemainingMs,remaining);assert.equal(music.getState().status,'story-paused');
});
test('loading or restarting directly in chapter seven does not start Tired',async()=>{
 const {music,audio,clock}=setup({chapter:7});music.start();music.unlock();music.restart();music.setEnabled(false);music.setEnabled(true);clock.advance(1000000);await flush();assert.equal(audio.plays.length,0);assert.equal(audio.srcWrites,0);assert.equal(music.getState().volume,.25);assert.equal(music.getState().enabled,true);
});
