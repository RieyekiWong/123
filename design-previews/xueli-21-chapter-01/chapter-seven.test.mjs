import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {createChapterSevenVoice} from './chapter-seven-voice.js';
import {fresh,hydrate,availableChapter,openDocument,canRead,fileDocuments,search,rememberReadingView,readingPosition,switchReadingApp,unlockedApps} from './chapter-model.js';
import {BY_ID,DOCUMENTS} from './chapter-data.js';
import {CHAPTER_SEVEN_DOCUMENTS,CHAPTER_SEVEN_OPENING} from './chapter-seven-data.js';
import {chapterSixFixture,correctHotelAnswers,correctVeraAnswers} from './chapter-six-fixtures.mjs';
import {submitChapterSix,CHAPTER_SIX_QUESTIONS} from './chapter-six-model.js';
import {freshChapterSeven,enterChapterSeven,startChapterSevenCountdown,chapterSevenEligible,chapterSevenEntered,chapterSevenCountdownStarted,chapterSevenDisconnected,chapterSevenRemaining,chapterSevenClock,CHAPTER_SEVEN_DURATION,beginChapterSevenEncounter,automaticChapterSevenChoice,chapterSevenEyeBlink,chapterSevenHint,CHAPTER_SEVEN_QUESTIONS,CHAPTER_SEVEN_RESERVED_QUESTIONS,CHAPTER_SEVEN_TOTAL_QUESTIONS,submitChapterSeven,chapterSevenQuestionVerified,claimChapterSevenVoice,CHAPTER_SEVEN_VOICE_FILE} from './chapter-seven-model.js';
const at=1770000000000,roundtrip=s=>hydrate(JSON.parse(JSON.stringify(s)));
function chief(){let s=chapterSixFixture();Object.assign(s.chapterSix.draft,correctHotelAnswers);return submitChapterSix(s).state;}
function entered(){return enterChapterSeven(chief(),at);}
function timed(){return startChapterSevenCountdown(entered(),at+10000);}
function chain(){let s=timed();for(const id of ['CH7-NEWS-METEORITE','CH7-NEWS-FARM','CH7-NEWS-NORTH-RIDGE'])s=openDocument(s,id);return s;}
function finish(s){s=automaticChapterSevenChoice(s,2,{automatic:true,now:at+12000});for(const i of [0,1,2])s=automaticChapterSevenChoice(s,i,{automatic:true,now:at+13000+i*400});return s;}
const fixture=JSON.parse(readFileSync(new URL('handoff/chapter-07/approved-copy.zh.json',import.meta.url)));

test('the eight approved Chinese articles retain every paragraph, title and date',()=>{
 assert.equal(CHAPTER_SEVEN_DOCUMENTS.length,9);assert.equal(new Set(DOCUMENTS.map(d=>d.id)).size,DOCUMENTS.length);
 for(const [id,copy] of Object.entries(fixture.articles)){const d=BY_ID[id];for(const field of ['title','origin','dateLabel','paragraphs'])assert.deepEqual(d[field].zh,copy[field],id+' '+field);assert.equal(d.sourceType,'public_web');assert.equal(d.chapter,7);assert.equal(d.paragraphs.zh.length,d.paragraphs.en.length);}
});
test('only the authorised biography year changes to 2007; the 2026 date and all earlier sources stay intact',()=>{
 const d=BY_ID['CH7-DYLAN-BIOGRAPHY'];assert.equal(d.date,'2026-10-12');assert.ok(d.paragraphs.zh.includes('2007年，迪伦最后一次出现在公众面前。'));assert.ok(d.paragraphs.en.includes('In 2007, Dylan made his last public appearance.'));assert.ok(!d.paragraphs.zh.some(p=>p.includes('2004')));assert.ok(d.paragraphs.zh[0].includes('最最最伟大的突破'));
 assert.ok(!CHAPTER_SEVEN_DOCUMENTS.some(d=>/去世|死亡登记/.test(d.title.zh)));
});
test('the exact emergency text, blank lines and punctuation are retained as local-only content',()=>{
 const d=BY_ID['CH7-URGENT'];assert.equal(d.text.zh,fixture.urgent);assert.deepEqual(d.paragraphs.zh,d.text.zh.split('\n\n'));assert.equal(d.file,'紧急.txt');assert.equal(d.sourceType,'local_file');assert.equal(d.searchable,false);assert.ok(!d.text.zh.includes('29:59'));assert.ok(!d.text.zh.includes('不要回答他的问题'));
});
test('the chief must be formally correct, while mere drafts and other reviews cannot start chapter seven',()=>{
 const early=chapterSixFixture();Object.assign(early.chapterSix.draft,correctHotelAnswers);assert.equal(chapterSevenEligible(early),false);assert.equal(enterChapterSeven(early,at),early);assert.equal(availableChapter(early),6);
 const s=chief();assert.equal(chapterSevenEligible(s),true);assert.equal(availableChapter(s),7);assert.equal(chapterSevenEntered(s),false);assert.equal(CHAPTER_SIX_QUESTIONS.length,6);assert.deepEqual(s.vera.reviews,{});
 const wrong=chapterSixFixture();Object.assign(wrong.chapterSix.draft,correctHotelAnswers,{chiefGiven:'alan'});assert.equal(chapterSevenEligible(submitChapterSix(wrong).state),false);
});
test('the opening and timer are different stages; each starts exactly once and survives old-save restoration',()=>{
 let s=entered();assert.equal(chapterSevenClock(s,at),'');assert.equal(canRead(s,'CH7-URGENT'),true);assert.equal(canRead(s,'CH7-NEWS-METEORITE'),false);assert.equal(enterChapterSeven(s,at+999999),s);
 s=startChapterSevenCountdown(s,at+10000);assert.equal(chapterSevenClock(s,at+10000),'30:00');assert.equal(chapterSevenRemaining(s,at+10000),1800000);assert.equal(startChapterSevenCountdown(s,at+20000),s);const restored=roundtrip(s);assert.equal(restored.chapterSeven.startedAt,s.chapterSeven.startedAt);assert.equal(restored.chapterSeven.deadlineAt,s.chapterSeven.deadlineAt);assert.equal(chapterSevenClock(restored,at+70000),'29:00');
});
test('timer uses one persisted deadline across views, refresh, language and the biography',()=>{
 let s=chain();s=rememberReadingView(s,274);s.workspace='chat';s.lang='en';s=roundtrip(s);assert.equal(s.doc,'CH7-NEWS-NORTH-RIDGE');assert.equal(readingPosition(s),274);assert.equal(chapterSevenClock(s,at+130000),'28:00');s=finish(beginChapterSevenEncounter(s,'Stephen Dylan',at+150000));s=openDocument(s,'CH7-DYLAN-BIOGRAPHY');s=roundtrip(s);assert.equal(chapterSevenClock(s,at+190000),'27:00');assert.equal(s.chapterSeven.deadlineAt,at+10000+CHAPTER_SEVEN_DURATION);
});
test('elapsed countdown reaches zero without clearing data, unlocking future sources or creating an ending',()=>{
 const s=roundtrip(chain()),copy=JSON.stringify(s);assert.equal(chapterSevenClock(s,at+99999999),'00:00');assert.equal(chapterSevenClock(s,at-10000),'30:00');assert.equal(JSON.stringify(s),copy);assert.equal(canRead(s,'human-resources'),false);assert.equal(availableChapter(s),7);
});
test('urgent is first, original local files remain and the urgent file never enters public search',()=>{
 const s=entered(),before=fileDocuments(chief()).map(d=>d.id),after=fileDocuments(s).map(d=>d.id);assert.equal(after[0],'CH7-URGENT');assert.ok(before.every(id=>after.includes(id)));assert.equal(after.filter(id=>id==='CH7-URGENT').length,1);for(const q of ['紧急.txt','Emergency.txt','photo-notes.txt','王楚人 日记'])assert.ok(!search(s,q).some(d=>d.sourceType!=='public_web'));
});
test('three news sources form their actual sequential read/search chain and cannot leak into earlier chapters',()=>{
 for(const d of CHAPTER_SEVEN_DOCUMENTS)assert.equal(canRead(chapterSixFixture(),d.id),false);
 let s=timed();for(const q of ['雪梨镇陨石','陨石 雪梨镇','陨石','Snowley meteorite','meteorite Snowley','meteorite'])assert.ok(search(s,q).some(d=>d.id==='CH7-NEWS-METEORITE'),q);
 assert.equal(canRead(s,'CH7-NEWS-FARM'),false);assert.equal(canRead(s,'CH7-NEWS-NORTH-RIDGE'),false);
 s=openDocument(s,'CH7-NEWS-METEORITE');for(const q of ['黑松农场','黑松农场 陨石','Black Pine Farm'])assert.ok(search(s,q).some(d=>d.id==='CH7-NEWS-FARM'),q);
 s=openDocument(s,'CH7-NEWS-FARM');for(const q of ['北岭土地管理公司','北岭 土地','North Ridge Land Management Company','north ridge land'])assert.ok(search(s,q).some(d=>d.id==='CH7-NEWS-NORTH-RIDGE'),q);
});
test('Dylan search before the trail, opening a profile and answer submission do not start the second mouse',()=>{
 const s=timed();assert.ok(search(s,'Stephen Dylan').some(d=>d.chapter===6));assert.equal(beginChapterSevenEncounter(s,'Stephen Dylan'),s);const old=openDocument(s,'CH6-NEWS-DYLAN');assert.equal(old.chapterSeven.phase,'idle');assert.equal(s.chapterSeven.phase,'idle');assert.equal(canRead(s,'CH7-DYLAN-BIOGRAPHY'),false);
});
test('only an actual subsequent name query triggers the scene, with all requested spelling variants',()=>{
 const s=chain();for(const q of ['斯蒂芬·迪伦','斯蒂芬迪伦','斯蒂芬 迪伦','Stephen Dylan','STEPHEN  DYLAN','迪伦']){const next=beginChapterSevenEncounter(s,q,at+12000);assert.equal(next.chapterSeven.phase,'question-1',q);assert.deepEqual(next.chapterSeven.automaticChoices,[]);}
 assert.equal(beginChapterSevenEncounter(s,'马修里德'),s);assert.equal(s.chapterSeven.phase,'idle');
});
test('only the extra cursor can answer the two special questions; ordinary reviews do not change',()=>{
 let s=beginChapterSevenEncounter(chain(),'迪伦',at+12000);const reviews=JSON.stringify([s.annie,s.nora,s.viety,s.matthew,s.vera,s.chapterSix]);assert.equal(automaticChapterSevenChoice(s,2),s);assert.equal(automaticChapterSevenChoice(s,1,{automatic:true}),s);s=finish(s);assert.equal(s.chapterSeven.phase,'complete');assert.deepEqual(s.chapterSeven.automaticChoices,[{question:1,index:2},{question:2,index:0},{question:2,index:1},{question:2,index:2}]);assert.equal(JSON.stringify([s.annie,s.nora,s.viety,s.matthew,s.vera,s.chapterSix]),reviews);assert.equal(canRead(s,'CH7-DYLAN-BIOGRAPHY'),true);
});
test('refresh resumes the remaining automatic clicks; completion and repeat searches cannot replay the scene',()=>{
 let s=beginChapterSevenEncounter(chain(),'Stephen Dylan',at+12000);s=automaticChapterSevenChoice(s,2,{automatic:true,now:at+14000});s=automaticChapterSevenChoice(s,0,{automatic:true,now:at+15000});s=roundtrip(s);assert.equal(s.chapterSeven.phase,'question-2');assert.equal(s.chapterSeven.automaticChoices.length,2);s=automaticChapterSevenChoice(s,1,{automatic:true});s=automaticChapterSevenChoice(s,2,{automatic:true});s=roundtrip(s);assert.equal(s.chapterSeven.phase,'complete');assert.equal(beginChapterSevenEncounter(s,'Stephen Dylan'),s);assert.ok(search(s,'Stephen Dylan').some(d=>d.id==='CH7-DYLAN-BIOGRAPHY'));assert.ok(search(s,'Stephen Dylan').some(d=>d.chapter===6));
});
test('blue eye stays quiet initially, blinks after idle and quotes approved clue text without revealing a speaker',()=>{
 let s=timed();assert.equal(chapterSevenEyeBlink(s,at+54000),false);assert.equal(chapterSevenEyeBlink(s,at+56000),true);assert.equal(chapterSevenHint(s).keyword,'雪梨镇陨石');assert.equal(chapterSevenHint(s).quote,fixture.urgent);
 for(const id of ['CH7-NEWS-METEORITE','CH7-NEWS-FARM','CH7-NEWS-NORTH-RIDGE']){s=openDocument(s,id);const hint=chapterSevenHint(s);assert.ok(!hint.quote.includes('王楚人'));assert.ok(BY_ID[id].paragraphs.zh.includes(hint.quote));}assert.equal(chapterSevenHint(s).keyword,'斯蒂芬·迪伦');
});
test('all nine authored panic lines and the independent GG observation are registered verbatim',()=>{
 assert.deepEqual(CHAPTER_SEVEN_OPENING.lines.map(p=>p[0]),fixture.fear);assert.equal(CHAPTER_SEVEN_OPENING.disconnected.zh,fixture.disconnected);assert.equal(CHAPTER_SEVEN_OPENING.gg[0],fixture.gg);
 const context=vm.createContext({});for(const name of ['site-media.js','chat-data.js','chat-personas.js','chat-photos.js'])vm.runInContext(readFileSync(new URL('../../'+name,import.meta.url),'utf8'),context);vm.runInContext(readFileSync(new URL('messenger-story.js',import.meta.url),'utf8'),context);const story=context.StillwaterStoryData;
 assert.deepEqual(Array.from(story.batches['xueli.chapter-07-opening'].keys,k=>story.messages[k].text[0]),fixture.fear);const gg=story.messages['xueli.chapter-07-countdown.0'];assert.equal(gg.person,'gg');assert.equal(gg.text[0],fixture.gg);assert.ok(!gg.text[0].includes('？？？'));assert.ok(!gg.text[0].includes('迪伦'));
});
test('the added pixel arrow is an unchanged, attributed local bitmap',()=>{
 const dir=new URL('desktop-icons/serenity/',import.meta.url),info=JSON.parse(readFileSync(new URL('SOURCE.json',dir))),bytes=readFileSync(new URL('arrow.png',dir));assert.equal(info.license,'BSD-2-Clause');assert.equal(createHash('sha256').update(bytes).digest('hex'),info.sha256);assert.equal(bytes.toString('ascii',1,4),'PNG');assert.equal(readFileSync(new URL('LICENSE.txt',dir),'utf8').includes('Redistribution'),true);
});

test('chapter seven locks all other software and private sources without erasing files, reviews or reader histories',()=>{
 let s=chief();s=openDocument(s,'CH6-MAIL-PRICE');s=rememberReadingView(s,246);const history=structuredClone(s.appViews),reads=[...s.read],reviews=structuredClone(s.chapterSix.reviews);s=enterChapterSeven(s,at);
 assert.deepEqual(unlockedApps(s),['files','browser','casebook','notebook']);for(const app of ['chat','mail','viety','police'])assert.equal(switchReadingApp(s,app),s,app);
 for(const id of ['note','diary','reply','CH6-MAIL-PRICE','CH5-CASE-0711','CH6-VERA-NOTE-01'])assert.equal(openDocument(s,id),s,id);
 s=roundtrip(s);assert.ok(reads.every(id=>s.read.includes(id)));assert.deepEqual(s.chapterSix.reviews,reviews);assert.deepEqual(s.appViews.mail,history.mail);assert.equal(s.app,'browser');const files=switchReadingApp(s,'files');assert.equal(files.doc,null);const emergency=openDocument(s,'CH7-URGENT');assert.equal(emergency.app,'files');assert.ok(emergency.read.includes('CH7-URGENT'));assert.equal(emergency.doc,'CH7-URGENT');
});

function biography(){return openDocument(finish(beginChapterSevenEncounter(chain(),'Stephen Dylan')),'CH7-DYLAN-BIOGRAPHY');}
function fullTrail(){let s=biography();for(const id of ['CH7-NEWS-ASCENSION','CH7-ASCENSION-BOOKLET','CH7-NEWS-MATTHEW-ARREST','CH7-NEWS-FARM-SECRETS'])s=openDocument(s,id);return s;}
test('the full new author delivery is the exact source for E–H, including prayer heading and visible byline',()=>{
 const data=JSON.parse(readFileSync(new URL('handoff/chapter-07/new-articles-extracted.json',import.meta.url)));
 for(const [letter,id] of [['E','CH7-NEWS-ASCENSION'],['F','CH7-ASCENSION-BOOKLET'],['G','CH7-NEWS-MATTHEW-ARREST'],['H','CH7-NEWS-FARM-SECRETS']])assert.deepEqual(BY_ID[id].paragraphs.zh,data[letter].paragraphs);
 assert.equal(BY_ID['CH7-NEWS-ASCENSION'].date,'2007-11-03');assert.match(BY_ID['CH7-NEWS-ASCENSION'].paragraphs.zh[0],/^10月29日/);assert.equal(BY_ID['CH7-ASCENSION-BOOKLET'].date,'2007');assert.deepEqual(BY_ID['CH7-ASCENSION-BOOKLET'].sectionHeadings,[8]);assert.match(BY_ID['CH7-ASCENSION-BOOKLET'].paragraphs.zh[1],/伟大的神的/);assert.equal(BY_ID['CH7-ASCENSION-BOOKLET'].paragraphs.zh[9],'诺拉·贝尔');assert.equal(BY_ID['CH7-NEWS-FARM-SECRETS'].author.zh,'记者：维拉·陈');assert.ok(!BY_ID['CH7-NEWS-FARM-SECRETS'].paragraphs.zh.some(p=>p.includes('马修')||p.includes('非玩家可见')));
});
test('Ascension, Nora, Matthew and Vera follow the approved gates while earlier results remain',()=>{
 let s=chain();for(const q of ['升位','Ascension','Nora Bell','Matthew Reed','Vera Chen'])assert.ok(!search(s,q).some(d=>d.id.startsWith('CH7-')));
 s=biography();for(const term of ['升位','斯蒂芬 迪伦 升位','Ascension'])assert.deepEqual(search(s,term).filter(d=>d.chapter===7).map(d=>d.id).sort(),['CH7-ASCENSION-BOOKLET','CH7-NEWS-ASCENSION']);assert.equal(canRead(s,'CH7-NEWS-MATTHEW-ARREST'),false);
 s=openDocument(s,'CH7-ASCENSION-BOOKLET');s=openDocument(s,'hotel-open-day');for(const term of ['诺拉·贝尔','诺拉 贝尔','Nora Bell']){const found=search(s,term).map(d=>d.id);assert.ok(found.includes('CH7-NEWS-MATTHEW-ARREST'));assert.ok(found.includes('CH7-ASCENSION-BOOKLET'));assert.ok(found.includes('hotel-fifth-floor'));}
 assert.equal(canRead(s,'CH7-NEWS-FARM-SECRETS'),false);s=openDocument(s,'CH7-NEWS-MATTHEW-ARREST');for(const q of ['马修里德','Matthew Reed','维拉 陈','Vera Chen','黑松农场地下设施的秘密'])assert.ok(search(s,q).some(d=>d.id==='CH7-NEWS-FARM-SECRETS'),q);assert.ok(search(s,'Vera Chen').some(d=>d.chapter===6));
});
test('only three approved ordinary questions exist in seven reserved slots; no reading condition or premature ending',()=>{
 let s=entered();assert.equal(CHAPTER_SEVEN_TOTAL_QUESTIONS,7);assert.deepEqual(CHAPTER_SEVEN_QUESTIONS.map(q=>q.id),[1,2,4]);assert.deepEqual(CHAPTER_SEVEN_RESERVED_QUESTIONS,[3,5,6,7]);assert.equal(s.read.some(id=>id.startsWith('CH7-')),false);
 Object.assign(s.chapterSeven.draft,{impactPlace:'black-pine-farm',buyer:'north-ridge',ritual:'ascension'});for(const id of [1,2,4])assert.equal(chapterSevenQuestionVerified(s,id),false);const result=submitChapterSeven(s);assert.equal(result.ok,true);s=roundtrip(result.state);for(const id of [1,2,4])assert.equal(chapterSevenQuestionVerified(s,id),true);assert.deepEqual(s.chapterSeven.automaticChoices,[]);assert.equal(s.chapterSeven.phase,'idle');assert.equal(availableChapter(s),7);assert.equal(s.chapterSeven.expiryHookFired,false);
 s.chapterSeven.draft.impactPlace='hotel';assert.ok(submitChapterSeven(s).errors.includes(1));assert.equal(chapterSevenQuestionVerified(s,1),true);
});
test('the original voice is claimed once only by actual Vitie search after the article, including refresh',()=>{
 let s=biography();assert.equal(claimChapterSevenVoice(s,'位铁'),s);s=fullTrail();const deadline=s.chapterSeven.deadlineAt;assert.equal(claimChapterSevenVoice(s,'Stephen Dylan'),s);s=claimChapterSevenVoice(s,'位 铁');assert.equal(s.chapterSeven.voiceTriggered,true);assert.equal(s.chapterSeven.deadlineAt,deadline);s=roundtrip(s);assert.equal(claimChapterSevenVoice(s,'VITIE'),s);assert.ok(search(s,'位铁').some(d=>d.id==='CH7-NEWS-FARM-SECRETS'));assert.equal(chapterSevenHint(s),null);
 assert.equal(readFileSync(new URL(CHAPTER_SEVEN_VOICE_FILE,import.meta.url)).length,157220);
});
test('voice playback handles natural end, duplicate calls, rejected play, load error and a hung player',async()=>{
 const make=mode=>{const a=new EventTarget();a.pause=()=>{};a.play=()=>mode==='rejected'?Promise.reject(new Error('blocked')):Promise.resolve();return a;};
 for(const mode of ['ended','error','rejected','timeout','throw']){let audio,watchdog;const manager=createChapterSevenVoice({makeAudio(){if(mode==='throw')throw new Error('missing');return audio=make(mode);},schedule(fn){watchdog=fn;return 1;},cancel(){}});const promise=manager.play();assert.ok(promise instanceof Promise);if(mode==='ended'||mode==='error'){assert.equal(manager.play(),promise);audio.dispatchEvent(new Event(mode));}if(mode==='timeout')watchdog();await promise;if(audio)assert.equal(audio.playbackRate,1);}
});
