import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BY_ID} from './chapter-data.js';
const read=name=>readFileSync(new URL('handoff/chapter-07/'+name,import.meta.url),'utf8');
test('the latest two final articles agree across runtime, approved fixtures and the full author handoff',()=>{
 const latest=JSON.parse(read('author-final-two-news.zh.json')),approved=JSON.parse(read('approved-copy.zh.json')),extracted=JSON.parse(read('new-articles-extracted.json')),handoff=read('author-complete-delivery.md');
 for(const [id,letter,nextMarker] of [['CH7-NEWS-MATTHEW-ARREST','G','### H.'],['CH7-NEWS-FARM-SECRETS','H','**非玩家可见的设定：**']]){
  const expected=latest[id],doc=BY_ID[id];for(const field of ['title','origin','dateLabel','author'])assert.equal(doc[field].zh,expected[field],id+' '+field);assert.equal(doc.date,expected.date);assert.deepEqual(doc.paragraphs.zh,expected.paragraphs);assert.deepEqual(approved.articles[id].paragraphs,expected.paragraphs);assert.deepEqual(extracted[letter].paragraphs,expected.paragraphs);
  const start=handoff.indexOf('### '+letter+'.'),end=handoff.indexOf(nextMarker,start+1),section=handoff.slice(start,end).replace(/\*\*/g,'');const textStart=section.indexOf(expected.paragraphs[0]);assert.notEqual(textStart,-1);assert.deepEqual(section.slice(textStart).trim().split(/\n\s*\n/).map(p=>p.trim()),expected.paragraphs,id+' handoff');
 }
 const h=BY_ID['CH7-NEWS-FARM-SECRETS'];assert.equal(h.paragraphs.zh.length,9);assert.equal(h.paragraphs.zh.at(-1),'他们都曾经');assert.equal(h.paragraphs.en.at(-1),'They had all once');assert.equal(h.paragraphs.en.length,9);assert.ok(!h.paragraphs.zh.join('').includes('本报将继续调查'));assert.ok(!h.paragraphs.zh.join('').includes('马修'));assert.deepEqual(h.emphasisParagraphs,[8]);
});
