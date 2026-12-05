import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createChapterSevenStatic,CHAPTER_SEVEN_STATIC_FILE} from './chapter-seven-static.js';

function fixture({random=()=>0,play}={}){
 let time=0,id=0,active=false,enabled=true,paused=false,created=0;const jobs=new Map(),host=new EventTarget();host.hidden=false;
 const audio=new EventTarget();Object.assign(audio,{currentTime:0,paused:true,calls:0,pauses:0,play(){this.calls++;this.paused=false;return play?play(this):Promise.resolve();},pause(){this.pauses++;this.paused=true;}});
 const manager=createChapterSevenStatic({active:()=>active,enabled:()=>enabled,paused:()=>paused||host.hidden,host,random,now:()=>time,makeAudio:()=>{created++;return audio;},schedule(fn,delay){const key=++id;jobs.set(key,{fn,at:time+delay});return key;},cancel:key=>jobs.delete(key)});
 return {manager,audio,host,jobs,activate(){active=true;manager.sync();},leave(){active=false;manager.sync();},enable(value){enabled=value;manager.sync();},pause(value){paused=value;manager.sync();},get created(){return created;},advance(ms){const target=time+ms;for(;;){const next=[...jobs].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>target)break;time=next[1].at;jobs.delete(next[0]);next[1].fn();}time=target;}};
}
const flush=()=>Promise.resolve();
test('automatically plays on chapter entry without a click, and ordinary renders never stack players or reset its wait',async()=>{
 const f=fixture();f.manager.sync();f.advance(60000);assert.equal(f.created,0);assert.equal(f.jobs.size,0);
 f.activate();f.advance(2000);for(let i=0;i<40;i++)f.manager.sync();assert.equal(f.manager.getState().remainingMs,1000);f.advance(1000);await flush();
 assert.equal(f.audio.calls,1);assert.equal(f.created,1);assert.equal(f.manager.getState().phase,'playing');assert.equal(f.audio.loop,false);assert.equal(f.audio.volume,.48);
 for(let i=0;i<40;i++)f.manager.sync();assert.equal(f.jobs.size,1);assert.equal(f.audio.calls,1);
});
test('each short burst is followed by a random quiet gap, using one audio instance',async()=>{
 const f=fixture({random:()=>.999999});f.activate();f.advance(7000);await flush();f.audio.dispatchEvent(new Event('ended'));
 assert.equal(f.manager.getState().remainingMs,42000);f.advance(41999);assert.equal(f.audio.calls,1);f.advance(1);await flush();assert.equal(f.audio.calls,2);assert.equal(f.created,1);assert.equal(f.audio.playbackRate,1.12);
});
test('the existing mute preference freezes a pending gap and immediately silences a playing burst',async()=>{
 const f=fixture();f.activate();f.advance(1000);f.enable(false);assert.equal(f.manager.getState().remainingMs,2000);f.advance(90000);assert.equal(f.created,0);
 f.enable(true);f.advance(2000);await flush();assert.equal(f.audio.calls,1);f.audio.currentTime=.2;f.enable(false);assert.equal(f.audio.paused,true);assert.equal(f.audio.currentTime,0);assert.equal(f.jobs.size,0);
 f.enable(true);assert.equal(f.manager.getState().remainingMs,18000);f.advance(17999);assert.equal(f.audio.calls,1);
});
test('background tabs and game pause freeze ambience without a catch-up burst',async()=>{
 const f=fixture();f.activate();f.advance(700);f.host.hidden=true;f.host.dispatchEvent(new Event('visibilitychange'));f.advance(120000);assert.equal(f.created,0);
 f.host.hidden=false;f.host.dispatchEvent(new Event('visibilitychange'));assert.equal(f.manager.getState().remainingMs,2300);f.advance(2300);await flush();assert.equal(f.audio.calls,1);
 f.pause(true);assert.equal(f.audio.paused,true);f.advance(120000);assert.equal(f.audio.calls,1);f.pause(false);assert.equal(f.manager.getState().remainingMs,18000);
});
test('autoplay is attempted automatically; a browser block resumes from an ordinary game gesture without a new play button',async()=>{
 let blocked=true;const f=fixture({play:()=>blocked?Promise.reject(Object.assign(new Error('blocked'),{name:'NotAllowedError'})):Promise.resolve()});f.activate();f.advance(3000);await flush();await flush();assert.equal(f.manager.getState().phase,'blocked');
 for(let i=0;i<30;i++)f.manager.sync();f.advance(60000);assert.equal(f.audio.calls,1);assert.equal(f.jobs.size,0);
 blocked=false;f.host.dispatchEvent(new Event('pointerdown'));await flush();assert.equal(f.audio.calls,2);assert.equal(f.manager.getState().phase,'playing');
});
test('load errors, duplicate end events and a hung player cannot lock the chapter or cause a retry loop',async()=>{
 const f=fixture({play:()=>new Promise(()=>{})});f.activate();f.advance(3000);f.audio.dispatchEvent(new Event('error'));assert.equal(f.manager.getState().remainingMs,18000);f.audio.dispatchEvent(new Event('ended'));assert.equal(f.jobs.size,1);
 f.advance(18000);assert.equal(f.audio.calls,2);f.advance(4000);assert.equal(f.manager.getState().phase,'waiting');assert.equal(f.manager.getState().remainingMs,18000);
});
test('leaving chapter seven or disposing stops pending and current ambience; stale play promises cannot restart it',async()=>{
 let resolve;const f=fixture({play:()=>new Promise(done=>{resolve=done;})});f.activate();f.advance(3000);f.leave();resolve();await flush();assert.equal(f.audio.paused,true);assert.equal(f.manager.getState().phase,'idle');assert.equal(f.jobs.size,0);
 f.activate();f.advance(3000);assert.equal(f.created,1);f.manager.dispose();assert.equal(f.audio.paused,true);assert.equal(f.jobs.size,0);f.host.dispatchEvent(new Event('pointerdown'));f.advance(60000);assert.equal(f.audio.calls,2);
});
test('the local static is an actual mono WAV matching its source record',()=>{
 const meta=JSON.parse(readFileSync(new URL('handoff/chapter-07/static-ambience-source.json',import.meta.url))),data=readFileSync(new URL(CHAPTER_SEVEN_STATIC_FILE,import.meta.url));
 assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WAVE');assert.equal(data.length,meta.bytes);assert.equal(createHash('sha256').update(data).digest('hex'),meta.sha256);assert.equal(meta.automatic,true);assert.equal(meta.dialogueOverlapAllowed,true);assert.equal(meta.durationSeconds,.9);
});
