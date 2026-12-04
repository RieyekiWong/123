import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {chapterFourFixture} from './chapter-five-fixtures.mjs';import {fresh,hydrate} from './chapter-model.js';import {ANNIE_QUESTIONS,ANNIE_REQUIRED_IDS,annieAnswerOptions,annieQuestionVerified,submitAnnie,annieComplete} from './annie-model.js';
test('Annie seven uses the exact revised question and a single Old Lake District destination option',()=>{
 assert.equal(ANNIE_QUESTIONS.length,11);assert.equal(ANNIE_QUESTIONS.find(q=>q.id===7).prompt.zh,'2007年的招聘巴士被安排前往哪里？');assert.equal(ANNIE_QUESTIONS.find(q=>q.id===7).prompt.en,'Where was the recruitment bus scheduled to go in 2007?');const pool=annieAnswerOptions(chapterFourFixture(),'destination');assert.equal(pool.filter(o=>o.label.zh==='旧湖区').length,1);assert.equal(pool.find(o=>o.id==='旧湖区').label.en,'Old Lake District');assert.ok(!JSON.stringify(pool).includes('北岸维修站'));
});
test('Annie seven accepts only the new destination without any fifth-chapter evidence or completed questions',()=>{
 const s=chapterFourFixture();assert.ok(!s.read.some(id=>id.startsWith('CH5-')));assert.deepEqual(s.matthew.reviews,{});s.annie.draft.destination='旧湖区';const r=submitAnnie(s);assert.ok(annieQuestionVerified(r.state,7));assert.ok(!r.errors.includes(7));assert.ok(annieQuestionVerified(hydrate(JSON.parse(JSON.stringify(r.state))),7));assert.equal(annieComplete(r.state),true);
 for(const value of ['旧湖区北岸维修站','北岸维修站','雪梨镇旧湖区','河湾社区中心','青鸟照相馆']){const bad=chapterFourFixture();bad.annie.draft.destination=value;const result=submitAnnie(bad);assert.equal(annieQuestionVerified(result.state,7),false,value);assert.ok(result.errors.includes(7));assert.equal(annieComplete(result.state),true);}
 const en=chapterFourFixture();en.annie.draft.destination='Old Lake District';assert.equal(annieQuestionVerified(submitAnnie(en).state,7),true);assert.deepEqual(ANNIE_REQUIRED_IDS,[1,2,3,4]);assert.equal(annieComplete(fresh()),false);
});
test('Annie questions other than the subsequently revised seven, eight and nine, their pools and chapter requirements match the previous implementation',async()=>{
 const old=JSON.parse(readFileSync(new URL('handoff/chapter-05/annie-unchanged-baseline.json',import.meta.url)));assert.deepEqual(ANNIE_QUESTIONS.filter(q=>![7,8,9].includes(q.id)),old.questions.filter(q=>q.id!==9));assert.deepEqual(ANNIE_REQUIRED_IDS,old.requiredIds);const state=chapterFourFixture();for(const [f,pool]of Object.entries(old.pools).filter(([f])=>f!=='records'))assert.deepEqual(annieAnswerOptions(state,f),pool,f);
});
