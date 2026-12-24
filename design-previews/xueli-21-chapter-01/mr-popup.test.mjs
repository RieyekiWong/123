import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,choose,observe,observation,noteClose,interval,rules,resultChapters,resultCopy} from './mr-popup-rules.js';
import {zh,en} from './mr-popup-copy.js';
import {CHAPTER_MAIL} from './chapter-mail.js';

test('Only five review notices get an ad, plus the separate recovery scene',()=>{
 assert.deepEqual(Object.keys(CHAPTER_MAIL).filter(id=>resultChapters[id]).map(id=>[id,resultChapters[id]]),
  [['chapter-01',1],['chapter-02',2],['chapter-03',3],['chapter-05',4],['chapter-06-opening',5]]);
 for(const chapter of [1,2,3,4,5,7]){
  const speakers=c=>c.results[chapter].lines.map(line=>line[0]);
  assert.deepEqual(speakers(zh),speakers(en));
  for(const copy of [zh,en]){
   const m=initial(),script=resultCopy(m,copy.results,chapter,true);
   assert.ok(script.lines.length>=2&&script.lines.length<=4);
   for(const opts of [{ads:false},{enabled:false},{off:[0,1,2,3,4]}]){
    assert.equal(resultCopy({...m,...opts},copy.results,chapter,true),null);
   }
   for(let part=0;part<5;part++){
    const partial=resultCopy({...m,off:[part]},copy.results,chapter,true);
    if(chapter===7){
     assert.equal(partial.headline,copy.results.partial);
     assert.deepEqual(partial.lines,script.lines.slice(-2));
    }else if(speakers(copy).includes(String(part))){
     assert.deepEqual(partial.lines,['5'+script.solo]);
     assert.ok(script.solo);
    }else assert.equal(partial,script);
   }
  }
 }
 for(const chapter of [6,8])assert.equal(resultCopy(initial(),zh.results,chapter,true),null);
});
test('Mail is only mentioned after delivery and no second celebration is queued',()=>{
 const m={...initial(),stage:2,met:true};
 for(const copy of [zh,en]){
  const result=delivered=>resultCopy(m,copy.results,5,delivered).lines.at(-1);
  assert.match(result(false),/省下来吧|Save them/);
  assert.match(result(true),/两封信|Two emails/);
 }
 for(const seconds of [1,120]){
  m.seconds=seconds;observe(m,'answer',true,true);
  assert.equal(m.pending,null);assert.equal(m.lastProgress,seconds);
  assert.equal(choose(m,false,0),'c2');
 }
 observe(m,'answer',false,true);assert.equal(m.pending,'wrong');
});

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
