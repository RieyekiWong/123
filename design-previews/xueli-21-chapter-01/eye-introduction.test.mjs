import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
import {fresh,openDocument,search,hydrate,submitChoices} from './chapter-model.js';
import {CHAPTER_MAIL,EYE_INTRODUCTION_ID,EYE_INTRODUCTION_BATCH,shouldIntroduceEye,announceChapter} from './chapter-mail.js';
import {freshGuide,restoreGuide,advanceEyeIntroduction,eyeIntroductionWhite,EYE_INTRODUCTION_DURATION} from './investigation-guide-model.js';
const zh=['对了','差点忘记告诉你一件事','如果你查着查着不知道该找什么了','可以点一下屏幕右上角的小眼睛','它会给你一点提示哦','小眼睛小眼睛','一闪闪亮晶晶'];
function messenger(){const c=vm.createContext({});for(const f of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','messenger-story.js'])vm.runInContext(readFileSync(new URL(f,import.meta.url),'utf8'),c);return c;}
test('only an actual first opening of the anniversary article offers the eye introduction',()=>{
 let s=openDocument(fresh(),'note');search(s,'Stillwater Hotel nineteenth anniversary');search(s,'no such source');assert.equal(shouldIntroduceEye(s,'weekly',false),false);assert.equal(announceChapter(s,EYE_INTRODUCTION_ID),false);
 s=openDocument(s,'weekly');assert.equal(shouldIntroduceEye(s,'weekly',false),true);assert.equal(shouldIntroduceEye(s,'weekly',true),false);assert.equal(shouldIntroduceEye(s,'profile',false),false);
 assert.equal(announceChapter(s,EYE_INTRODUCTION_ID),true);assert.equal(announceChapter(s,EYE_INTRODUCTION_ID),false);assert.equal(s.completed,false);assert.deepEqual(s.choices,fresh().choices);assert.equal(CHAPTER_MAIL[EYE_INTRODUCTION_ID].batch,EYE_INTRODUCTION_BATCH);
});
test('the exact seven Chinese lines remain ordered, separate and once-only across chat restoration',()=>{
 const c=messenger(),M=c.StillwaterChatModel,D=c.StillwaterStoryData,batch=D.batches[EYE_INTRODUCTION_BATCH];assert.equal(batch.keys.length,7);assert.deepEqual(Array.from(batch.keys,key=>D.messages[key].text[0]),zh);assert.ok(batch.keys.every(key=>D.messages[key].person==='wcr_new'&&D.messages[key].text[1]&&!/[\r\n]/.test(D.messages[key].text.join(''))));
 let s=M.fresh();s.story.request='accepted';s.story.delivered.push('xueli.accepted');M.deliver(s,EYE_INTRODUCTION_BATCH);const memo=freshGuide();
 for(let i=0;i<500&&s.messages.filter(m=>batch.keys.includes(m.key)).length<6;i++)M.advance(s,100,{chatActive:false});
 assert.equal(s.messages.filter(m=>batch.keys.includes(m.key)).length,6);assert.equal(s.story.delivered.includes(EYE_INTRODUCTION_BATCH),false);advanceEyeIntroduction(memo,{delivered:false,visible:true,ms:9999});assert.equal(memo.eyeIntroduction.ready,false);
 for(let i=0;i<40;i++)M.advance(s,100,{chatActive:false});assert.equal(s.story.delivered.includes(EYE_INTRODUCTION_BATCH),true);advanceEyeIntroduction(memo,{delivered:true,visible:false});assert.equal(memo.eyeIntroduction.ready,true);assert.equal(memo.eyeIntroduction.elapsed,0);
 s=M.hydrate(JSON.parse(JSON.stringify(s)));M.deliver(s,EYE_INTRODUCTION_BATCH);for(let i=0;i<80;i++)M.advance(s,100,{chatActive:false});assert.equal(s.messages.filter(m=>batch.keys.includes(m.key)).length,7);
});
test('the visible sequence contains exactly three normal-white flashes and never starts again',()=>{
 const memo=freshGuide();advanceEyeIntroduction(memo,{delivered:true});const phases=[eyeIntroductionWhite(memo)];for(let i=0;i<6;i++){advanceEyeIntroduction(memo,{visible:true,ms:600});phases.push(eyeIntroductionWhite(memo));}
 assert.deepEqual(phases,[false,true,false,true,false,true,false]);assert.equal(memo.eyeIntroduction.elapsed,EYE_INTRODUCTION_DURATION);assert.equal(memo.eyeIntroduction.done,true);const saved=JSON.stringify(memo);advanceEyeIntroduction(memo,{delivered:true,visible:true,ms:9999});assert.equal(JSON.stringify(memo),saved);
});
test('time in WeChat or a background tab cannot consume the flashes; a partial save resumes its remaining time',()=>{
 let memo=freshGuide();advanceEyeIntroduction(memo,{delivered:true});advanceEyeIntroduction(memo,{visible:true,ms:1400});const before=JSON.stringify(memo);advanceEyeIntroduction(memo,{visible:false,ms:30000});assert.equal(JSON.stringify(memo),before);
 memo=restoreGuide(JSON.parse(JSON.stringify(memo)));assert.equal(memo.eyeIntroduction.elapsed,1400);assert.equal(memo.eyeIntroduction.done,false);advanceEyeIntroduction(memo,{visible:true,ms:2200});assert.equal(memo.eyeIntroduction.done,true);
});
test('old guide saves retain their tracks and start without a falsely earned introduction',()=>{
 const raw={schema:1,open:true,line:'hotel',tracks:{},found:{weekly:true},chapterSevenDialogue:[]};const restored=restoreGuide(raw);assert.equal(restored.open,true);assert.equal(restored.line,'hotel');assert.equal(restored.found.weekly,true);assert.deepEqual(restored.eyeIntroduction,{ready:false,elapsed:0,done:false});
 assert.deepEqual(restoreGuide({schema:1,eyeIntroduction:{ready:true,elapsed:999999}}).eyeIntroduction,{ready:true,elapsed:3600,done:true});
});
test('earned reminders survive chapter completion, while old completed saves do not gain a new reminder',()=>{
 let s=openDocument(openDocument(fresh(),'note'),'weekly');announceChapter(s,EYE_INTRODUCTION_ID);s=submitChoices({...s,choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;const restored=hydrate(JSON.parse(JSON.stringify(s)));assert.equal(restored.chapterMail[EYE_INTRODUCTION_ID].announced,true);assert.equal(shouldIntroduceEye(restored,'weekly',false),false);
 delete s.chapterMail[EYE_INTRODUCTION_ID];assert.equal(hydrate(s).chapterMail[EYE_INTRODUCTION_ID],undefined);
});
