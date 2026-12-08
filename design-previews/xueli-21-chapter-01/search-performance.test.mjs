import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fresh,openDocument,hydrate,search,searchBatch,canRead,fileDocuments} from './chapter-model.js';
import {PUBLIC_WEB_DOCUMENTS,DOCUMENTS} from './chapter-data.js';
import {publicSearchMarks} from './search-rules.js';
import {annieComplete,annieQuestionVerified} from './annie-model.js';
import {noraComplete,noraOpeningVerified,noraBlogAvailable} from './nora-model.js';
import {vietyComplete} from './viety-model.js';
import {chapterFourFixture,terminalFixture} from './chapter-five-fixtures.mjs';
import {chapterSixFixture} from './chapter-six-fixtures.mjs';
import {chapterSevenTrailFixture,chapterSevenArchiveFixture} from './chapter-seven-fixtures.mjs';
import {chapterEightFixture,chapterEightLetterFixture} from './chapter-eight-fixtures.mjs';

test('a synchronous highlight batch preserves result IDs, ordering and source boundaries in every chapter',()=>{
 const third=chapterFourFixture();third.vietyInstall={started:false,open:false,progress:0};
 for(const state of [fresh(),openDocument(fresh(),'note'),third,chapterFourFixture(),terminalFixture(),chapterSixFixture(),chapterSevenTrailFixture(),chapterSevenArchiveFixture(),chapterEightFixture(),chapterEightLetterFixture()]){
  const terms=[...new Set([...PUBLIC_WEB_DOCUMENTS.filter(doc=>canRead(state,doc.id)).flatMap(doc=>publicSearchMarks(doc.id)),
   '','旅馆','王楚人','photo-notes.txt','June_Ward_reply_2023-10-15.eml','http://laowang.blog.test/','0711','斯蒂芬·迪伦 2007','王楚人 VT-107','VT-4-OBS 诺拉','王楚人 SYS-1022'])];
  const before=JSON.stringify(state),batch=searchBatch(state,terms);
  assert.deepEqual(batch.map(found=>found.map(doc=>doc.id)),terms.map(term=>search(state,term).map(doc=>doc.id)));
  assert.equal(JSON.stringify(state),before);
 }
});
test('there is no cross-action permission cache when read flags or formal reviews change in place',()=>{
 const state=terminalFixture();assert.equal(searchBatch(state,['银色袖珍录音机'])[0].some(doc=>doc.id==='CH5-02'),true);
 state.annie.reviews[4].occupation='incorrect';assert.equal(annieComplete(state),false);assert.equal(vietyComplete(state),false);assert.equal(searchBatch(state,['银色袖珍录音机'])[0].some(doc=>doc.chapter===5),false);
 state.annie.reviews[4].occupation='面包店经营者';assert.equal(annieComplete(state),true);assert.equal(searchBatch(state,['银色袖珍录音机'])[0].some(doc=>doc.id==='CH5-02'),true);
 delete state.nora.reviews[4];assert.equal(noraOpeningVerified(state),true);assert.equal(noraComplete(state),false);assert.equal(noraBlogAvailable(state),true);assert.equal(searchBatch(state,['新生计划'])[0].some(doc=>doc.chapter===4),false);
 assert.equal(annieQuestionVerified(state,4),true);
 const early=openDocument(fresh(),'note');assert.equal(searchBatch(early,['诺拉·贝尔'])[0].length,0);
});
test('reading history, optional reviews and folder copies survive the same save roundtrip',()=>{
 const answers=reviews=>Object.fromEntries(Object.entries(reviews).map(([id,fields])=>[id,Object.fromEntries(Object.entries(fields).filter(([,value])=>value!==''))]));
 for(const original of [terminalFixture(),chapterSixFixture(),chapterSevenArchiveFixture(),chapterEightLetterFixture()]){
  const state=hydrate(JSON.parse(JSON.stringify(original)));
  assert.deepEqual(state.read,original.read);
  assert.deepEqual(fileDocuments(state).map(doc=>doc.id),fileDocuments(original).map(doc=>doc.id));
  for(const family of ['annie','nora','viety','matthew','vera','chapterSix'])assert.deepEqual(answers(state[family].reviews),answers(original[family].reviews));
 }
});
test('searches, readable sources, folders and completion decisions match published saves except the approved White Birch disambiguation',()=>{
 const baseline=JSON.parse(readFileSync(new URL('handoff/performance/baseline-contract.json',import.meta.url),'utf8'));
 const corrections=JSON.parse(readFileSync(new URL('handoff/english-review/approved-search-corrections.json',import.meta.url),'utf8')).deltas;
 for(const record of baseline.cases){
  const state=hydrate(record.state);
  const expected=record.results.map((ids,i)=>{const correction=corrections.find(change=>change.case===record.name&&change.query===record.queries[i]);if(!correction)return ids;assert.deepEqual(ids,correction.before);assert.deepEqual(correction.after,ids.filter(id=>id!=='directory'));return correction.after;});
  assert.deepEqual(searchBatch(state,record.queries).map(results=>results.map(doc=>doc.id)),expected,record.name);
  assert.deepEqual(fileDocuments(state).map(doc=>doc.id),record.fileIds,record.name+' folders');
  for(const id of record.readableIds)assert.equal(canRead(state,id),true,record.name+' '+id);
  const allIds=new Set(record.readableIds);for(const doc of DOCUMENTS)assert.equal(canRead(state,doc.id),allIds.has(doc.id),record.name+' '+doc.id);
  assert.deepEqual({annie:annieComplete(state),nora:noraComplete(state),noraOpening:noraOpeningVerified(state),blog:noraBlogAvailable(state),viety:vietyComplete(state)},record.progress,record.name+' progress');
 }
});
