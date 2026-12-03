import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {DOWNLOAD_COMPLETE_FILE,createDownloadSound} from './download-audio.js';
function fixture(){
  const events={},calls={sources:0,loads:0,decodes:0,resumes:0,closed:0},host={hidden:false,addEventListener(k,f){events[k]=f;},removeEventListener(k){delete events[k];}};
  const context={state:'suspended',destination:{},async resume(){calls.resumes++;this.state='running';},async decodeAudioData(){calls.decodes++;return {};},createBufferSource(){return {connect(){},disconnect(){},start(){calls.sources++;}};},createGain(){return {gain:{value:0},connect(){},disconnect(){}};},close(){calls.closed++;}};
  let enabled=true;const manager=createDownloadSound({host,enabled:()=>enabled,makeContext:()=>context,async loadBytes(){calls.loads++;return new ArrayBuffer(0);}});
  return {host,events,calls,manager,mute:()=>{enabled=false;}};
}
test('download effect retains the found Kenney WAV and license without modifying the source',()=>{
  const info=JSON.parse(readFileSync(new URL('audio/effects/SOURCE.json',import.meta.url)));const bytes=readFileSync(new URL(DOWNLOAD_COMPLETE_FILE,import.meta.url));assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(createHash('sha256').update(bytes).digest('hex'),info.sha256);assert.equal(info.license,'CC0-1.0');assert.equal(info.author,'Kenney');assert.ok(info.upstreamPath.endsWith('confirmation_002.wav'));
});
test('user interaction prepares one reusable sound buffer silently and completion plays it at the requested moment',async()=>{
  const {events,calls,manager}=fixture();events.pointerdown();await new Promise(resolve=>setImmediate(resolve));assert.equal(calls.sources,0);assert.equal(await manager.play(),true);assert.equal(await manager.play(),true);assert.equal(calls.sources,2);assert.equal(calls.loads,1);assert.equal(calls.decodes,1);assert.equal(calls.resumes,1);
});
test('mute, hidden page, decode failure and disposal cause no completion sound or music interaction',async()=>{
  const f=fixture();f.host.hidden=true;assert.equal(await f.manager.play(),false);f.host.hidden=false;f.mute();assert.equal(await f.manager.play(),false);assert.equal(f.calls.sources,0);f.manager.dispose();assert.equal(await f.manager.play(),false);assert.equal(Object.keys(f.events).length,0);
  const failed=createDownloadSound({makeContext:()=>{throw new Error('blocked');}});assert.equal(await failed.play(),false);
});
