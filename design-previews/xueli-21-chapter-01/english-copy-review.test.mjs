import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {DOCUMENTS,BY_ID} from './chapter-data.js';
import {PUBLIC_SEARCH_RULES} from './search-rules.js';
import {search,hydrate,openDocument} from './chapter-model.js';
import {chapterFourFixture,chapterFiveFixture} from './chapter-five-fixtures.mjs';
import {chapterSixFixture} from './chapter-six-fixtures.mjs';
import {vietyChoiceId,submitViety,vietyComplete} from './viety-model.js';
import {unlockVeraSite} from './vera-model.js';
import {englishLiterals,readPreviewRuntime,withoutEnglish,withoutEnglishData,reviewHash,reviseEnglish,ENGLISH_REVIEW_PLAN} from './english-copy-review.mjs';
const root=new URL('../../',import.meta.url),read=file=>readFileSync(new URL(file,root),'utf8');
const baseline=JSON.parse(readFileSync(new URL('handoff/english-review/protected-baseline.json',import.meta.url),'utf8'));
const runtime=readPreviewRuntime(new URL('../xueli-pc-playtest/notebook-v1.html',import.meta.url));
const plain=value=>JSON.parse(JSON.stringify(value));

test('the requested Annie mail, movie answer and cat quote are corrected in source and actual preview',()=>{
 for(const docs of [BY_ID,runtime.data.BY_ID]){
  assert.ok(docs['CH6-MAIL-ANNIE'].paragraphs.en.some(p=>p.startsWith('In 1996, my younger sister Lucy came to Snowley for work.')));
  assert.ok(docs['CH6-NEWS-03'].paragraphs.en.includes('Vera: My favorite is Chrysanthemum Hero and the Peach Blossom Beast.'));
  assert.ok(docs['CH5-05'].paragraphs.en.includes('“I finally found my cat! But the markings are wrong, the size is wrong, and even the sex is wrong! What am I supposed to do about that?”'));
 }
});
test('every Chinese document field, date, identifier and public search rule matches the approved base',()=>{
 assert.equal(DOCUMENTS.length,baseline.sourceDocuments);
 assert.equal(reviewHash(withoutEnglishData(DOCUMENTS)),baseline.sourceChineseAndMetadataSHA256);
 assert.equal(reviewHash(PUBLIC_SEARCH_RULES),baseline.publicSearchRulesSHA256);
 assert.equal(runtime.documents.length,baseline.runtimeDocuments);
 assert.equal(reviewHash(withoutEnglishData(plain(runtime.documents))),baseline.runtimeChineseAndMetadataSHA256);
});
test('all audited runtime code, save keys, Chinese strings and lookup constants are byte-identical outside English copy',()=>{
 for(const [file,expected]of Object.entries(baseline.protectedCodeFiles)){
  let source=read(file);if(file.endsWith('.html'))source=source.match(/<script>([\s\S]*?)<\/script>/)[1];
  for(const [before,after]of ENGLISH_REVIEW_PLAN.choiceAliasEdits)source=source.replaceAll(after,before);
  assert.equal(reviewHash(withoutEnglish(source)),expected,file);
 }
});
test('every preview entry retains its media and a correct script CSP hash, and the copy update is idempotent',()=>{
 for(const name of ENGLISH_REVIEW_PLAN.previewEntries){
  const current=readPreviewRuntime(new URL('../xueli-pc-playtest/'+name,import.meta.url));
  assert.equal(reviewHash(current.assets),baseline.runtimeAssetsSHA256,name);
  const csp=createHash('sha256').update(current.script).digest('base64');
  assert.ok(current.html.includes("script-src 'sha256-"+csp+"'"),name);
  assert.equal(reviseEnglish(current.script),current.script,name);
 }
});
test('all three blessings match the author wording wherever the same Chinese prayer occurs',()=>{
 const prayers=[['主愿所有记忆不被遗忘','May the Lord ensure that no memory is ever forgotten'],['主愿所有愚者得到启示','May the Lord grant enlightenment to every fool'],['主愿我们在另一个自己之中获得永恒','May the Lord grant us eternity within our other selves']];
 for(const documents of [DOCUMENTS,runtime.documents]){
  const counts=[0,0,0];
  for(const doc of documents)for(let i=0;i<(doc.paragraphs?.zh.length||0);i++)for(let p=0;p<prayers.length;p++){
   if(doc.paragraphs.zh[i].includes(prayers[p][0])){assert.ok(doc.paragraphs.en[i].includes(prayers[p][1]),doc.id);counts[p]++;}
   if(/我愿(?:所有|我们)/.test(doc.paragraphs.zh[i])){assert.match(doc.paragraphs.en[i],/I wish/);assert.doesNotMatch(doc.paragraphs.en[i],/May the Lord/);}
  }
  assert.ok(counts.every(count=>count>=10),counts.join(','));
 }
});
test('American display copy has no omitted Chinese or deprecated spellings; intentional switch labels stay Chinese',()=>{
 const british=/\b(?:neighbours?|organis(?:ation|ations|e|ed|ing|ers?)|centres?|colours?|favourites?|civilisation|programmes?|behaviours?|metres?|travell(?:ed|ing)|recognis(?:e|ed|ing)|honours?|cancelled|enquir(?:y|ies))\b/i;
 for(const item of englishLiterals(runtime.script)){
  assert.doesNotMatch(item.value,british,item.value);
  if(/\p{Script=Han}/u.test(item.value))assert.ok(['中文','切换为中文','张靓颖666','小林鸽子'].includes(item.value),item.value);
 }
 for(const doc of runtime.documents)for(const paragraph of doc.paragraphs?.en||[])assert.doesNotMatch(paragraph,/\p{Script=Han}/u,doc.id);
});
test('legacy English answers still select and review correctly, and both search spellings retain their results',()=>{
 const s=chapterFourFixture();s.read.push('CH4-13');Object.assign(s.viety.draft,{initiation:'First Meeting Rite',recording:'Testimony Recording',archive:'Lake District Records Preservation Centre',programme:'New Life Programme',officerSurname:'reed',officerGiven:'matthew'});
 assert.equal(vietyChoiceId(s,'initiation'),'初识礼');assert.equal(vietyChoiceId(s,'archive'),'湖区资料保存中心');assert.equal(vietyChoiceId(s,'programme'),'新生计划');
 const result=submitViety(s);assert.equal(result.ok,true);const restored=hydrate(plain(result.state));assert.equal(vietyComplete(restored),true);
 for(const [id,answer]of Object.entries(result.state.viety.reviews))for(const [field,value]of Object.entries(answer))assert.equal(restored.viety.reviews[id][field],value);
 for(const [old,current]of [['New Life Programme','New Life Program'],['First Meeting Rite','The First Meeting Rite'],['Confession Rite','The Confession Rite'],['Lake District Records Preservation Centre','Lake District Records Preservation Center']]){
  const ids=q=>search(s,q).map(d=>d.id).sort();assert.ok(ids(old).length);assert.deepEqual(ids(current),ids(old));
 }
 for(const query of ['静水','旅馆','Annie','Walker','EV-0719','photo-notes.txt'])assert.deepEqual(search(s,query),[]);
});
test('Vera password, authored jokes and Dylan exaggeration remain intact',()=>{
 let s=openDocument(chapterSixFixture(),'CH6-NEWS-02');s=unlockVeraSite(s,'Chrysanthemum Hero and the Peach Blossom Beast').state;assert.equal(s.vera.siteUnlocked,true);
 assert.equal(unlockVeraSite(openDocument(chapterSixFixture(),'CH6-NEWS-02'),'Chrysanthemum Hero and the Peach Blossom Beast II: Why Must We Keep Fighting').ok,false);
 assert.match(runtime.data.BY_ID['CH7-DYLAN-BIOGRAPHY'].paragraphs.en[0],/greatest, greatest, greatest/);
 assert.ok(runtime.data.BY_ID['CH7-DYLAN-BIOGRAPHY'].paragraphs.en.some(p=>p.includes('an...... ordinary event')));
 assert.ok(BY_ID['CH5-04'].paragraphs.en.some(p=>/vasectomy/i.test(p)));
 assert.ok(runtime.documents.every(d=>d.chapter>=1&&d.chapter<=7));
});
test('all nineteen local music and sound files remain exactly unchanged',()=>{
 for(const [file,expected]of Object.entries(baseline.audioFiles))assert.equal(createHash('sha256').update(readFileSync(new URL(file,root))).digest('hex'),expected,file);
});
