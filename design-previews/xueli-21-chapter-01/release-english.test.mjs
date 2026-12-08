import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {DOCUMENTS,BY_ID} from './chapter-data.js';
import {PUBLIC_SEARCH_RULES} from './search-rules.js';
import {englishLiterals,readPreviewRuntime,withoutEnglishData,reviewHash,reviseEnglish,ENGLISH_REVIEW_PLAN} from './english-copy-review.mjs';
import {search,openDocument,hydrate} from './chapter-model.js';
import {chapterFourFixture,terminalFixture} from './chapter-five-fixtures.mjs';
import {chapterSixFixture} from './chapter-six-fixtures.mjs';
import {enterChapterSix} from './chapter-six-model.js';
import {searchPoliceDocuments} from './matthew-model.js';
import {unlockVeraSite} from './vera-model.js';
import {createChapterSevenVoice} from './chapter-seven-voice.js';
import {CHAPTER_SEVEN_VOICE_FILES,CHAPTER_SEVEN_VOICE_VARIANTS} from './chapter-seven-voice-assets.js';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const baseline=JSON.parse(read('handoff/english-review/release-baseline.json'));
const runtime=readPreviewRuntime(new URL('../xueli-pc-playtest/notebook-v1.html',import.meta.url));

test('release preserves every Chinese document field, date, code, filename and public search rule',()=>{
 assert.equal(DOCUMENTS.length,baseline.documents);
 assert.equal(reviewHash(withoutEnglishData(DOCUMENTS)),baseline.chineseAndMetadataSHA256);
 assert.equal(reviewHash(PUBLIC_SEARCH_RULES),baseline.publicSearchRulesSHA256);
 assert.deepEqual(JSON.parse(JSON.stringify(runtime.documents)),DOCUMENTS);
 for(const [file,expected]of Object.entries(baseline.nonVoiceAudio))assert.equal(hash(readFileSync(new URL(file,import.meta.url))),expected,file);
});
test('requested mail, photo continuity, film clue, cat quote and final-letter corrections appear in the built game',()=>{
 const docs=runtime.data.BY_ID;
 assert.ok(docs['CH6-MAIL-ANNIE'].paragraphs.en.some(p=>p.includes('Lucy came to Snowley for work')));
 assert.ok(docs['CH6-NEWS-03'].paragraphs.en.includes('Vera: My favorite is Chrysanthemum Hero and the Peach Blossom Beast.'));
 assert.ok(docs.reply.paragraphs.en.some(p=>p.includes('I still have a print and the original negative')));
 assert.ok(docs['CH5-05'].paragraphs.en.includes('“I finally found my cat! But the markings are wrong, the size is wrong, and even the sex is wrong! What am I supposed to do about that?”'));
 for(const sentence of ['After I escaped, I found a way to get that computer into your hands','Now, can you help me figure out who I am?'])assert.ok(docs['CH8-SYS-1022'].paragraphs.en.includes(sentence));
 const password=unlockVeraSite(openDocument(chapterSixFixture(),'CH6-NEWS-02'),'Chrysanthemum Hero and the Peach Blossom Beast');assert.equal(password.ok,true);
});
test('PR8 changes are idempotent on current sources and the shipped release; old spellings remain valid search aliases',()=>{
 for(const file of ENGLISH_REVIEW_PLAN.sourceFiles)assert.equal(reviseEnglish(read(file)),read(file),file);
 assert.equal(reviseEnglish(runtime.script),runtime.script);
 const state=chapterFourFixture(),ids=q=>search(state,q).map(doc=>doc.id).sort();
 for(const [old,current]of [['New Life Programme','New Life Program'],['First Meeting Rite','The First Meeting Rite'],['Confession Rite','The Confession Rite'],['Lake District Records Preservation Centre','Lake District Records Preservation Center']]){assert.ok(ids(old).length);assert.deepEqual(ids(current),ids(old));}
});
test('all prayer variants use the exact approved English while Dylan retains I wish',()=>{
 const prayers=[['主愿所有记忆不被遗忘','May the Lord ensure that no memory is ever forgotten'],['主愿所有愚者得到启示','May the Lord grant enlightenment to every fool'],['主愿我们在另一个自己之中获得永恒','May the Lord grant us eternity within our other selves']];
 const counts=[0,0,0];
 for(const doc of DOCUMENTS)for(let i=0;i<(doc.paragraphs?.zh.length||0);i++)for(let p=0;p<prayers.length;p++){
  if(doc.paragraphs.zh[i].includes(prayers[p][0])){assert.ok(doc.paragraphs.en[i].includes(prayers[p][1]),doc.id);counts[p]++;}
  if(/我愿(?:所有|我们)/.test(doc.paragraphs.zh[i])){assert.match(doc.paragraphs.en[i],/I wish/);assert.doesNotMatch(doc.paragraphs.en[i],/May the Lord/);}
 }
 assert.ok(counts.every(count=>count>=10));
});
test('English display literals use American spellings and retain only intentional Chinese language switches/usernames',()=>{
 const british=/\b(?:neighbours?|organis(?:ation|ations|e|ed|ing|ers?)|centres?|colours?|favourites?|civilisation|programmes?|behaviours?|metres?|travell(?:ed|ing)|recognis(?:e|ed|ing)|honours?|cancelled|enquir(?:y|ies)|authoris(?:e|ed|ation))\b/i;
 for(const literal of englishLiterals(runtime.script)){assert.doesNotMatch(literal.value,british,literal.value);if(/\p{Script=Han}/u.test(literal.value))assert.ok(['中文','切换为中文','张靓颖666','小林鸽子'].includes(literal.value),literal.value);}
 for(const doc of DOCUMENTS)for(const p of doc.paragraphs?.en||[])assert.doesNotMatch(p,/\p{Script=Han}/u,doc.id);
});
test('copying common evidence-code dash/space variants preserves evidence results and private boundaries',()=>{
 for(const original of [terminalFixture(),enterChapterSix(chapterSixFixture())])for(const state of [original,hydrate(JSON.parse(JSON.stringify(original)))])for(const lang of ['zh','en']){
  state.lang=lang;
  for(const [code,id]of [['EV-0719','CH5-EV-0719'],...state.chapterSix.entered?[['EV-1996-083','CH6-EV-1996-083']]:[]])for(const query of [code,code.toLowerCase(),code.replaceAll('-',' – '),code.replaceAll('-',' — '),code.replaceAll('-',' ')])assert.deepEqual(searchPoliceDocuments(state,'evidence',query).map(d=>d.id),[id]);
  for(const query of ['EV – 0719','EV – 1996 – 083'])assert.ok(search(state,query).every(doc=>doc.sourceType!=='police_record'));
 }
});
test('six localized effects retain exact uploads, fixed mapping, matching processing and unclipped nonverbal backgrounds',()=>{
 const files=[['voice-source','first-vitie-search','file_00000000f31081f6a71a2f9b7c341d62'],['second-voice-source','after-metal-reading','file_00000000325881f6837dcac83e0fe8aa'],['invitation-voice-source','final-invitation','file_000000004fb481f6a66f49f30f40ee24']];
 const first=JSON.parse(read('handoff/chapter-07/voice-source.json'));
 assert.equal(CHAPTER_SEVEN_VOICE_FILES.length,6);assert.equal(new Set(CHAPTER_SEVEN_VOICE_FILES).size,6);
 for(const [name,event,upload]of files)for(const lang of ['zh','en']){
  const meta=JSON.parse(read('handoff/chapter-07/'+name+(lang==='en'?'.en':'')+'.json'));
  for(const data of [meta,meta.original,...meta.previousSyntheticVersion?[meta.previousSyntheticVersion]:[]]){const bytes=readFileSync(new URL(data.file,import.meta.url));assert.equal(hash(bytes),data.sha256);assert.equal(bytes.length,data.bytes);}
  assert.equal(meta.language,lang);assert.equal(meta.event,event);if(lang==='en')assert.equal(meta.original.uploadId,upload);
  assert.ok(Math.abs(meta.durationSeconds-meta.original.durationSeconds)<.2);assert.equal(meta.processing.heavyFilter,first.processing.heavyFilter);assert.equal(meta.processing.referenceSHA256,first.sha256);assert.equal(meta.processing.dialogueChanged,false);assert.equal(meta.processing.dialogueRegenerated,false);assert.equal(meta.processing.tempo,1);assert.equal(meta.processing.playbackRate,1);assert.ok(meta.processing.screamWindows.length>=1);assert.ok(meta.processing.peakAfterDecode<.99);
  assert.equal(hash(readFileSync(new URL(meta.processing.screamSource,import.meta.url))),meta.processing.screamSourceSHA256);
 }
});
test('each speech event chooses the current language, remains a singleton, and failures always release control',async()=>{
 let lang='zh',audio,paths=[];const manager=createChapterSevenVoice({getLanguage:()=>lang,makeAudio:src=>{paths.push(src);audio=new EventTarget();audio.play=()=>Promise.resolve();audio.pause=()=>{};return audio;},schedule:()=>1,cancel(){}});
 for(const selected of ['zh','en'])for(const [file,variants]of Object.entries(CHAPTER_SEVEN_VOICE_VARIANTS)){
  lang=selected;const pending=manager.play({file});assert.equal(paths.at(-1),variants[lang]);lang=selected==='zh'?'en':'zh';assert.equal(manager.play({file}),pending);audio.dispatchEvent(new Event('ended'));await pending;
 }
 for(const selected of ['zh','en'])for(const event of ['error','rejected']){
  let clip;const failed=createChapterSevenVoice({getLanguage:()=>selected,makeAudio:()=>{clip=new EventTarget();clip.pause=()=>{};clip.play=()=>event==='rejected'?Promise.reject(Error('blocked')):Promise.resolve();return clip;},schedule:()=>1,cancel(){}});const pending=failed.play();if(event==='error')clip.dispatchEvent(new Event('error'));await pending;
 }
 assert.equal(paths.length,6);
});
test('all current generated entry points have valid CSP hashes and all six localized voice assets',()=>{
 for(const name of ENGLISH_REVIEW_PLAN.previewEntries){const html=read('../xueli-pc-playtest/'+name),script=html.match(/<script>([\s\S]*?)<\/script>/)[1],style=html.match(/<style>([\s\S]*?)<\/style>/)[1];for(const text of [script,style])assert.ok(html.includes("'sha256-"+createHash('sha256').update(text).digest('base64')+"'"),name);for(const voice of CHAPTER_SEVEN_VOICE_FILES)assert.ok(html.includes(voice),name+' '+voice);}
});
