import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,choose,observe,observation,noteClose,interval,rules} from './mr-popup-rules.js';
import {zh,en} from './mr-popup-copy.js';

test('Translations keep every voice and every beat',()=>{
 assert.deepEqual(Object.keys(zh).sort(),Object.keys(en).sort());
 for(const key of Object.keys(zh).filter(k=>typeof zh[k]==='string'&&/^[0-5]/.test(zh[k]))){
  const voices=v=>v.split('|').map(line=>line[0]);
  assert.deepEqual(voices(zh[key]),voices(en[key]),key);
 }
 assert.equal(zh.c8.split('|').at(-1),'5您继续吧，我在这里。');
});
test('One invitation and only one follow-up to refusal',()=>{
 const m={...initial(),stage:1};
 assert.equal(choose(m,false,0),'invite');
 Object.assign(m,{met:true,declined:true});assert.equal(choose(m,false,0),'back');
 m.seen.push('back');assert.equal(choose(m,false,0),'c1');
});
test('Three consecutive dismissals pause five minutes',()=>{
 const m={...initial(),stage:2,met:true};
 noteClose(m);assert.equal(m.hold,90);m.seconds=120;
 noteClose(m);assert.equal(choose(m,false,0),'fastClose');m.seconds=300;
 noteClose(m);assert.equal(m.hold,600);assert.equal(choose(m,false,0),'record');
 for(let i=0;i<100;i++){const delay=interval();assert(delay>=120&&delay<=240);}
});
test('Context requires real document pairs, in either order',()=>{
 for(const [stage,ids,key] of rules.observations){
  const m={...initial(),stage};
  assert.equal(observation(m,ids.slice(1)),undefined);
  assert.equal(observation(m,[...ids].reverse()),key);m.seen.push(key);
  assert.equal(observation(m,ids),undefined);
 }
});
test('Observed searches, notes, reviews and repeated reads',()=>{
 const m={...initial(),stage:2,met:true};
 for(let i=0;i<5;i++)observe(m,'search',1);assert.equal(m.pending,'frequent');
 for(let i=0;i<3;i++)observe(m,'search',0);assert.equal(m.pending,'miss');
 for(let i=0;i<3;i++)observe(m,'read','NEWS-007');assert.equal(m.pending,'again');
 observe(m,'notes',6);assert.equal(m.pending,'notes');
 observe(m,'answer',true);assert.equal(m.pending,'quick');
 m.seconds=120;observe(m,'answer',true);assert.equal(m.pending,'right');
 observe(m,'answer',false);assert.equal(m.pending,'wrong');
});
test('Later chapters silence promotions, chapter seven stops all regular lines',()=>{
 const m={...initial(),stage:5,pending:'miss'};
 assert.equal(choose(m,false,360),'c5');m.stage=6;assert.equal(choose(m,false,360),'c6');
 m.stage=7;assert.equal(choose(m,true,0),undefined);assert.equal(choose(m,false,360),undefined);
 m.stage=8;assert.equal(choose(m,false,0),'c8');m.seen.push('c8');assert.equal(choose(m,false,0),undefined);
 m.enabled=false;assert.equal(choose(m,true,0),undefined);
});
test('Repeat-free daily rotation, ad opt-out',()=>{
 const m={...initial(),stage:3,met:true,seen:['c3']};
 for(let i=0;i<6;i++){const id=choose(m,false,0);assert(rules.ordinary.includes(id)&&!m.seen.includes(id));m.seen.push(id);}
 assert.equal(choose(m,false,0),undefined);
 m.ads=false;m.met=false;assert.equal(choose(m,false,0),undefined);
});
