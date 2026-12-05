import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {createHash} from 'node:crypto';
import {BY_ID,DOCUMENTS} from './chapter-data.js';import {fresh,hydrate,canRead,openDocument,search} from './chapter-model.js';
import {chapterFourFixture,chapterFiveFixture,terminalFixture} from './chapter-five-fixtures.mjs';
import {VIETY_QUESTIONS,submitViety,vietyComplete,vietyQuestionVerified,visibleVietyQuestions,vietyHomicideGuideReady} from './viety-model.js';
import {MATTHEW_QUESTIONS,policeInstalled,policeWorkNoticeAvailable,searchPoliceDocuments} from './matthew-model.js';import {ANNIE_QUESTIONS} from './annie-model.js';
import {chapterVerified,announceChapter} from './chapter-mail.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),approved=JSON.parse(read('handoff/chapter-05/0711-access-and-chat.json')),roundtrip=s=>hydrate(JSON.parse(JSON.stringify(s)));
const answers=chapterFiveFixture().viety.draft;
function messenger(){const c=vm.createContext({});for(const f of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','messenger-story.js'])vm.runInContext(read(f),c);return c;}
test('0711 returns both private documents immediately after installation; notice keywords remain independent',()=>{
 const s=terminalFixture();assert.equal(s.matthew.mail0711Read,false);assert.ok(!s.read.includes('CH5-MAIL-0711'));assert.deepEqual(searchPoliceDocuments(s,'mail','0711').map(d=>d.id).sort(),['CH5-MAIL-0711','CH5-NOTICE-0711']);
 for(const q of ['内部工作通知','internal work notice'])assert.deepEqual(searchPoliceDocuments(s,'mail',q).map(d=>d.id),['CH5-NOTICE-0711']);
 for(const id of ['CH5-MAIL-0711','CH5-NOTICE-0711']){assert.equal(canRead(s,id),true);assert.equal(openDocument(s,id).doc,id);assert.equal(openDocument(s,id).app,'police');}
 const notice=openDocument(s,'CH5-NOTICE-0711');assert.equal(policeWorkNoticeAvailable(notice),false);assert.deepEqual(notice.matthew.reviews,{});
 for(const early of [fresh(),chapterFourFixture(),chapterFiveFixture()]){assert.equal(policeInstalled(early),false);assert.deepEqual(searchPoliceDocuments(early,'mail','0711'),[]);assert.equal(canRead(early,'CH5-NOTICE-0711'),false);}
});
test('old fifth-chapter saves can open the notice without changing drafts, earlier reviews or other search sections',()=>{
 const old=terminalFixture();old.matthew.query='0711';old.matthew.searchShown=true;old.matthew.section='mail';old.matthew.mail0711Read=false;old.noteDraft='An unfinished notebook';const before=structuredClone(old),restored=roundtrip(old);
 assert.deepEqual(restored.matthew.draft,before.matthew.draft);assert.deepEqual(restored.matthew.reviews,before.matthew.reviews);assert.equal(restored.noteDraft,before.noteDraft);assert.equal(restored.matthew.query,'0711');assert.equal(canRead(restored,'CH5-NOTICE-0711'),true);
 assert.deepEqual(searchPoliceDocuments(restored,'cases','0711').map(d=>d.id),['CH5-CASE-0711']);assert.equal(searchPoliceDocuments(restored,'evidence','EV').length,4);assert.deepEqual(searchPoliceDocuments(restored,'mail','CP-0602').map(d=>d.id),['CH5-MAIL-CP0602']);for(const q of ['0711','内部工作通知','internal work notice'])assert.deepEqual(search(restored,q),[]);
});
test('only authorised police metadata and the dispatch footer differ; investigation questions stay unchanged',()=>{
 const docs=structuredClone(DOCUMENTS.filter(d=>d.chapter<=6)),notice=docs.find(d=>d.id==='CH5-NOTICE-0711');assert.equal(notice.unlockRule,approved.noticeAfter.unlockRule);assert.deepEqual(notice.searchTerms,approved.noticeAfter.searchTerms);Object.assign(notice,approved.noticeBefore);for(const [id,terms]of Object.entries(approved.caseSearches))docs.find(d=>d.id===id).searchTerms=terms.before;
 for(const lang of ['zh','en'])assert.equal(docs.find(d=>d.id==='CH5-CASE-0711').paragraphs[lang].pop(),approved.dispatchFooter[lang]);
 docs.find(d=>d.id===approved.peterCaseSearch.id).searchTerms=approved.peterCaseSearch.before;
 const prints=JSON.parse(read('handoff/chapter-01/photo-print-continuity.json'));for(const lang of ['zh','en']){const profile=docs.find(d=>d.id===prints.id);assert.equal(profile.paragraphs[lang][prints.paragraphIndex],prints.after[lang]);profile.paragraphs[lang][prints.paragraphIndex]=prints.before[lang];}
 const mail=docs.find(d=>d.id===prints.mail.id);assert.equal(mail.paragraphs.en[prints.mail.paragraphIndex],prints.mail.after);mail.paragraphs.en[prints.mail.paragraphIndex]=prints.mail.before;
 const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');assert.equal(hash(docs),approved.previousDocumentsSHA256);assert.equal(hash({annie:ANNIE_QUESTIONS,viety:VIETY_QUESTIONS,matthew:MATTHEW_QUESTIONS}),approved.previousQuestionsSHA256);
});
test('the four-question hint requires formal reviews, stays once-only and preserves the fifth-question reading gate',()=>{
 const s=chapterFourFixture();Object.assign(s.viety.draft,answers);assert.equal(vietyHomicideGuideReady(s),false);for(const id of [1,2,3]){const incomplete=structuredClone(s);incomplete.viety.draft[VIETY_QUESTIONS.find(q=>q.id===id).fields[0]]='';assert.equal(vietyHomicideGuideReady(submitViety(incomplete).state),false);}
 let four=submitViety(s).state;assert.equal(vietyHomicideGuideReady(four),true);assert.deepEqual(visibleVietyQuestions(four).map(q=>q.id),[1,2,3,4]);assert.equal(vietyComplete(four),false);assert.equal(chapterVerified(four,'chapter-04-homicide'),true);assert.equal(announceChapter(four,'chapter-04-homicide'),true);assert.equal(announceChapter(roundtrip(four),'chapter-04-homicide'),false);
 const readCase=openDocument(four,'CH4-13');assert.equal(visibleVietyQuestions(readCase).length,5);const completed=submitViety(readCase).state;assert.equal(vietyComplete(completed),true);assert.equal(vietyHomicideGuideReady(roundtrip(completed)),true);assert.equal(announceChapter(roundtrip(completed),'chapter-04-homicide'),false);
});
test('legacy four-review saves receive the hint once; finished chapters do not receive a stale unfinished-task hint',()=>{
 let four=submitViety(Object.assign(chapterFourFixture(),{viety:{...chapterFourFixture().viety,draft:{...answers}}})).state;delete four.viety.homicideGuideReady;four=roundtrip(four);assert.equal(vietyHomicideGuideReady(four),true);assert.equal(announceChapter(four,'chapter-04-homicide'),true);assert.equal(announceChapter(roundtrip(four),'chapter-04-homicide'),false);
 const finished=chapterFiveFixture();delete finished.viety.homicideGuideReady;assert.equal(vietyHomicideGuideReady(roundtrip(finished)),false);const premature=fresh();premature.viety={...four.viety};assert.equal(vietyHomicideGuideReady(roundtrip(premature)),false);
});
test('all mystery-contact paragraphs are standalone; the new two-line hint is exact and normal delivery is paced once',()=>{
 const c=messenger(),D=c.StillwaterStoryData,M=c.StillwaterChatModel;
 for(const entry of Object.values(D.messages).filter(e=>e.room==='wcr_new'))for(const text of entry.text)assert.ok(!/[\r\n]/.test(text),text);
 const b=D.batches['xueli.chapter-04-homicide'];assert.equal(b.keys.length,2);for(const [i,lang]of ['zh','en'].entries())assert.deepEqual(Array.from(b.keys,key=>D.messages[key].text[i]),approved.approvedGuide[lang]);
 const s=M.fresh();s.story.request='accepted';s.story.delivered.push('xueli.accepted');M.deliver(s,'xueli.chapter-04-homicide');M.advance(s,100,{chatActive:false});assert.equal(s.messages.filter(m=>b.keys.includes(m.key)).length,0);M.advance(s,650,{chatActive:false});assert.equal(s.messages.filter(m=>b.keys.includes(m.key)).length,1);for(let i=0;i<100;i++)M.advance(s,100,{chatActive:false});M.deliver(s,'xueli.chapter-04-homicide');assert.equal(s.messages.filter(m=>b.keys.includes(m.key)).length,2);
});
test('legacy grouped chat expands in place, retains IDs and unread state, and never repeats after a second restore',()=>{
 const c=messenger(),M=c.StillwaterChatModel,D=c.StillwaterStoryData;let raw=M.fresh();raw.story.request='accepted';raw.story.delivered=['xueli.accepted','xueli.chapter-04-company','xueli.chapter-05','xueli.chapter-05-terminal','xueli.chapter-05-work-notice','xueli.chapter-06-opening','xueli.chapter-06-vera-site','xueli.chapter-06-vera-draft'];delete raw.story.opening.presentation;raw.messages=[raw.messages[0],...['xueli.chapter-04-company.0','xueli.chapter-05.0','xueli.chapter-05-work-notice.0','xueli.chapter-06-vera-site.0'].map((key,i)=>({id:'m'+(i+2),kind:'story',key,conversation:'wcr_new',at:M.base+1000*(i+1)})),{id:'m6',kind:'user',text:'Keep my own message',conversation:'wcr_new',at:M.base+5000}];raw.counter=6;raw.ui.unread.wcr_new=2;raw.ui.drafts.wcr_new='Keep draft';raw.ui.scroll.wcr_new={top:123,bottom:false};
 const restored=M.hydrate(JSON.parse(JSON.stringify(raw)));assert.equal(restored.story.opening.presentation,2);assert.equal(restored.ui.unread.wcr_new,2);assert.equal(restored.ui.drafts.wcr_new,'Keep draft');assert.equal(restored.ui.scroll.wcr_new.top,123);for(const old of raw.messages)assert.equal(restored.messages.find(m=>m.key===old.key&&m.kind===old.kind)?.id,old.id);
 for(const id of D.paragraphBatches)for(const key of D.batches[id].keys)assert.equal(restored.messages.filter(m=>m.key===key).length,1);for(const id of D.attachmentBatches){const key=D.batches[id].keys[0];assert.equal(restored.messages.filter(m=>m.key===key).length,1);assert.equal(D.messages[key].kind,'attachment');}
 const index=key=>restored.messages.findIndex(m=>m.key===key);assert.ok(index('xueli.chapter-05-terminal.0')>index('xueli.chapter-05.5'));assert.ok(index('xueli.chapter-06-opening.0')<index('xueli.chapter-06-vera-site.0'));assert.equal(new Set(restored.messages.map(m=>m.id)).size,restored.messages.length);const again=M.hydrate(JSON.parse(JSON.stringify(restored)));assert.equal(again.messages.length,restored.messages.length);assert.equal(again.ui.unread.wcr_new,2);assert.deepEqual(Array.from(again.story.delivered),Array.from(restored.story.delivered));
});
test('a partially delivered modern paragraph batch resumes without inserting undelivered future lines',()=>{
 const c=messenger(),M=c.StillwaterChatModel,D=c.StillwaterStoryData;let s=M.fresh();s.story.request='accepted';s.story.delivered.push('xueli.accepted');M.deliver(s,'xueli.chapter-05');M.advance(s,1000,{chatActive:false});assert.equal(s.messages.filter(m=>m.key?.startsWith('xueli.chapter-05.')).length,1);s=M.hydrate(JSON.parse(JSON.stringify(s)));assert.equal(s.messages.filter(m=>m.key?.startsWith('xueli.chapter-05.')).length,1);for(let i=0;i<300;i++)M.advance(s,100,{chatActive:false});for(const key of D.batches['xueli.chapter-05'].keys)assert.equal(s.messages.filter(m=>m.key===key).length,1);
});

test('Matthew full names find his existing chapter-five cases without exposing chapter-six personnel early',()=>{
 const s=terminalFixture();for(const q of ['马修里德','马修 里德','马修·里德','Matthew Reed','Reed Matthew'])assert.deepEqual(searchPoliceDocuments(s,'cases',q).map(d=>d.id).sort(),['CH5-CASE-0526','CH5-CASE-0711'],q);for(const q of ['马修','里德','Matthew','Reed','018'])assert.deepEqual(searchPoliceDocuments(s,'cases',q),[],q);
 assert.deepEqual(searchPoliceDocuments(s,'mail','Matthew Reed'),[]);assert.deepEqual(searchPoliceDocuments(s,'evidence','Matthew Reed'),[]);assert.equal(canRead(s,'CH6-POLICE-018'),false);assert.deepEqual(searchPoliceDocuments(chapterFiveFixture(),'cases','马修 里德'),[]);
});
