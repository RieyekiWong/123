import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {ANNIE_QUESTIONS,ANNIE_REQUIRED_IDS,visibleAnnieQuestions,annieAnswerOptions,annieChoiceId,annieQuestionVerified,submitAnnie} from './annie-model.js';
import {chapterFourFixture} from './chapter-five-fixtures.mjs';import {fresh,hydrate} from './chapter-model.js';
import {BY_ID,DOCUMENTS} from './chapter-data.js';
const approved=JSON.parse(readFileSync(new URL('handoff/chapter-02/author-2007-continuity.json',import.meta.url)));
test('Annie nine is the approved bilingual 2007 place question with one selector and the original display condition',()=>{
 assert.deepEqual(ANNIE_QUESTIONS.find(q=>q.id===9),approved.questionNine.after);assert.deepEqual(ANNIE_REQUIRED_IDS,[1,2,3,4]);assert.ok(!visibleAnnieQuestions(fresh()).some(q=>q.id===9));const s=chapterFourFixture();assert.ok(visibleAnnieQuestions(s).some(q=>q.id===9));const pool=annieAnswerOptions(s,'visitPlace');assert.equal(pool.filter(o=>o.label.zh==='静水旅馆'&&o.label.en==='Stillwater Hotel').length,1);assert.ok(pool.length>=3);assert.deepEqual(annieAnswerOptions(s,'records'),[]);
 const second=structuredClone(s);delete second.annie.reviews[4];assert.ok(!visibleAnnieQuestions(second).some(q=>q.id===9));assert.deepEqual(annieAnswerOptions(second,'visitPlace'),[]);
});
test('the hotel is the only accepted location and its formal review saves without chapter-six completion or read gates',()=>{
 for(const value of ['静水旅馆','Stillwater Hotel','hotel']){const s=chapterFourFixture();assert.ok(!s.read.some(id=>id.startsWith('CH6-')));s.annie.draft.visitPlace=value;assert.equal(annieQuestionVerified(s,9),false);const r=submitAnnie(s);assert.ok(!r.errors.includes(9));assert.equal(annieQuestionVerified(r.state,9),true);assert.equal(annieChoiceId(r.state,'visitPlace'),'静水旅馆');const saved=hydrate(JSON.parse(JSON.stringify(r.state)));assert.equal(annieQuestionVerified(saved,9),true);assert.equal(saved.annie.draft.visitPlace,value);}
 for(const value of ['青鸟照相馆','河湾社区中心','雪梨镇旧湖区','招聘广告','录像带','']){const s=chapterFourFixture();s.annie.draft.visitPlace=value;const r=submitAnnie(s);assert.equal(annieQuestionVerified(r.state,9),false);if(value)assert.ok(r.errors.includes(9));}
});
test('old records drafts remain stored without being misinterpreted as the revised answer or invalidating prior reviews',()=>{
 const s=chapterFourFixture();s.annie.draft.records='旧记录推测';delete s.annie.draft.visitPlace;const saved=hydrate(JSON.parse(JSON.stringify(s)));assert.equal(saved.annie.draft.records,'旧记录推测');assert.equal(saved.annie.draft.visitPlace,'');assert.equal(annieQuestionVerified(saved,9),false);for(const id of [1,2,3,4])assert.equal(annieQuestionVerified(saved,id),true);saved.annie.draft.visitPlace='静水旅馆';const updated=hydrate(JSON.parse(JSON.stringify(submitAnnie(saved).state)));assert.equal(updated.annie.draft.records,'旧记录推测');assert.equal(annieQuestionVerified(updated,9),true);
});
test('NEWS-024 changes only the photo paragraph, preserves remote-interview wording, date and photo, and adds no email source',()=>{
 const d=BY_ID['NEWS-024'];assert.equal(d.date,approved.unchangedDate);for(const lang of ['zh','en'])assert.equal(d.paragraphs[lang][7],approved.photoParagraph.after[lang]);assert.ok(d.paragraphs.zh[0].startsWith('本次采访于2012年通过网络电话完成，记者并未与安妮·沃克本人见面。'));assert.ok(d.paragraphs.en[0].startsWith('This interview was conducted via an internet call in 2012; the reporter did not meet Annie Walker in person.'));assert.equal(d.figure,'photo-lucy-red-sweater');assert.equal(DOCUMENTS.filter(d=>d.chapter===2&&d.kind==='mail').length,0);assert.equal(DOCUMENTS.filter(d=>d.chapter<6).length,69);
});
