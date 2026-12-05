import test from 'node:test';
import assert from 'node:assert/strict';
import {createDesktopClick} from './desktop-audio.js';
function fixture(){
 const previous={document:globalThis.document,AudioContext:globalThis.AudioContext};
 const calls={contexts:0,starts:0,resumes:0,gains:[],durations:[],filters:[]};let enabled=true;
 globalThis.document={hidden:false};
 globalThis.AudioContext=class{
  constructor(){calls.contexts++;this.state='suspended';this.sampleRate=48000;this.currentTime=1;this.destination={};}
  resume(){calls.resumes++;this.state='running';return Promise.resolve();}
  createBuffer(channels,length,sampleRate){return {duration:length/sampleRate,getChannelData:()=>new Float32Array(length)};}
  createBufferSource(){return {buffer:null,connect(){},disconnect(){},start(){calls.starts++;calls.durations.push(this.buffer.duration);}};}
  createGain(){return {gain:{setValueAtTime:value=>calls.gains.push(value)},connect(){},disconnect(){}};}
  createBiquadFilter(){const filter={frequency:{value:0},connect(){},disconnect(){}};calls.filters.push(filter);return filter;}
 };
 return {calls,sound:createDesktopClick({enabled:()=>enabled}),enable:value=>{enabled=value;},dispose(){if(previous.document===undefined)delete globalThis.document;else globalThis.document=previous.document;if(previous.AudioContext===undefined)delete globalThis.AudioContext;else globalThis.AudioContext=previous.AudioContext;}};
}
test('scripted keys retain the same keycap timbre and single audio context with a clearer gain',()=>{
 const f=fixture();try{
  f.sound.type();f.sound.type({emphasized:true});
  assert.equal(f.calls.starts,2);assert.equal(f.calls.contexts,1);assert.equal(f.calls.resumes,1);
  assert.equal(f.calls.durations[0],f.calls.durations[1]);assert.ok(f.calls.gains[1]>f.calls.gains[0]);
  assert.deepEqual(f.calls.filters.map(filter=>[filter.type,filter.frequency.value]),[['lowpass',1800],['lowpass',1800]]);
 }finally{f.dispose();}
});
test('the scripted-key gain still obeys the existing mute and background-tab restrictions',()=>{
 const f=fixture();try{
  f.enable(false);f.sound.type({emphasized:true});assert.equal(f.calls.starts,0);assert.equal(f.calls.contexts,0);
  f.enable(true);f.sound.type({emphasized:true});assert.equal(f.calls.starts,1);
  globalThis.document.hidden=true;f.sound.type({emphasized:true});assert.equal(f.calls.starts,1);
  globalThis.document.hidden=false;f.enable(false);f.sound.type({emphasized:true});assert.equal(f.calls.starts,1);
  f.enable(true);f.sound.type();assert.equal(f.calls.starts,2);assert.equal(f.calls.contexts,1);
 }finally{f.dispose();}
});
