import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import vm from 'node:vm';
import {CHAPTER_FIVE_NEWS,POLICE_RECORDS} from './chapter-five-data.js';
import {DOCUMENTS,PUBLIC_WEB_DOCUMENTS} from './chapter-data.js';
import {fresh,hydrate,search,canRead,openDocument,fileDocuments,rememberReadingView,readingPosition,switchReadingApp} from './chapter-model.js';
import {availableChapter} from './viety-model.js';
import {MATTHEW_QUESTIONS,MATTHEW_EVIDENCE_OPTIONS,matthewStarted,caseFolderAvailable,matthewComplete,matthewQuestionVerified,submitMatthew,fileChapterFiveNews,installPoliceTerminal,policeInstalled,searchPoliceEvidence} from './matthew-model.js';
import {fixedYearDateFields,matthewCasebookView,policeTerminalView} from './matthew-view.js';
import {chapterFourFixture,chapterFiveFixture,terminalFixture} from './chapter-five-fixtures.mjs';
import {announceChapter,restoreChapterMail} from './chapter-mail.js';
const approved=JSON.parse(readFileSync(new URL('handoff/chapter-05/approved-copy.zh.json',import.meta.url))),evidence=JSON.parse(readFileSync(new URL('handoff/chapter-05/approved-evidence.zh.json',import.meta.url)));
const roundtrip=s=>hydrate(JSON.parse(JSON.stringify(s)));
const render=(fn,s,lang='zh',extra={})=>fn({state:{...s,lang},t:(zh,en)=>lang==='zh'?zh:en,local:v=>v?.[lang]??'',escape:v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),...extra});
const five=(s,q)=>search(s,q).filter(d=>d.chapter===5).map(d=>d.id);
test('all four author-approved Chinese articles remain exact and directly translated',()=>{
 assert.equal(CHAPTER_FIVE_NEWS.length,11);
 for(const d of CHAPTER_FIVE_NEWS.slice(0,4)){assert.equal(d.title.zh,approved[d.id].title);assert.deepEqual(d.paragraphs.zh,approved[d.id].paragraphs);assert.equal(d.paragraphs.en.length,d.paragraphs.zh.length);assert.ok(d.paragraphs.en.every(Boolean));}
 assert.match(CHAPTER_FIVE_NEWS[2].paragraphs.zh.join(''),/令人感动奇怪的是/);assert.match(CHAPTER_FIVE_NEWS[2].paragraphs.zh.join(''),/EV-什么什么/);assert.doesNotMatch(JSON.stringify(CHAPTER_FIVE_NEWS),/EV-0719/);
 const f=CHAPTER_FIVE_NEWS[3];assert.equal(f.date,'2004-08-19');assert.equal(f.paragraphs.zh.length,20);assert.match(f.paragraphs.zh[3],/介绍，哪怕：$/);assert.match(f.paragraphs.zh[0],/列入到永久黑名单/);
});
test('first four chapters retain every document field except the author-approved photo clarifications',()=>{
 const documents=structuredClone(DOCUMENTS.filter(d=>d.chapter<5)),change=JSON.parse(readFileSync(new URL('handoff/chapter-02/author-2007-continuity.json',import.meta.url))).photoParagraph;
 for(const lang of ['zh','en']){assert.equal(documents.find(d=>d.id==='NEWS-024').paragraphs[lang][7],change.after[lang]);documents.find(d=>d.id==='NEWS-024').paragraphs[lang][7]=change.before[lang];}
 const prints=JSON.parse(readFileSync(new URL('handoff/chapter-01/photo-print-continuity.json',import.meta.url)));for(const lang of ['zh','en']){const profile=documents.find(d=>d.id===prints.id);assert.equal(profile.paragraphs[lang][prints.paragraphIndex],prints.after[lang]);profile.paragraphs[lang][prints.paragraphIndex]=prints.before[lang];}
 const mail=documents.find(d=>d.id===prints.mail.id);assert.equal(mail.paragraphs.en[prints.mail.paragraphIndex],prints.mail.after);mail.paragraphs.en[prints.mail.paragraphIndex]=prints.mail.before;
 assert.equal(createHash('sha256').update(JSON.stringify(documents)).digest('hex'),evidence.previousDocumentsSHA256);
});
test('fifth chapter requires five formal fourth-chapter reviews, not cached future state',()=>{
 const four=chapterFourFixture();assert.equal(matthewStarted(four),false);
 for(const raw of [fresh(),four]){const s=roundtrip({...raw,casebookChapter:5,app:'police',matthew:terminalFixture().matthew,read:[...raw.read,'CH5-03','CH5-EV-0719']});assert.equal(matthewStarted(s),false);assert.notEqual(s.app,'police');assert.ok(availableChapter(s)<5);assert.equal(canRead(s,'CH5-03'),false);assert.deepEqual(searchPoliceEvidence(s,'EV'),[]);assert.deepEqual(five(s,'弗兰克·戴维斯'),[]);assert.deepEqual(s.matthew.reviews,{});}
 assert.equal(availableChapter(chapterFiveFixture()),5);
});
test('the three news clues and optional Frank story support specific Chinese and English queries',()=>{
 const s=chapterFiveFixture();for(const [query,id]of [['保罗·米勒','CH5-01'],['Paul Miller','CH5-01'],['银色袖珍录音机','CH5-02'],['silver pocket recorder','CH5-02'],['橡树街旧货店','CH5-03'],['Oak Street Secondhand Shop','CH5-03'],['弗兰克·戴维斯','CH5-04'],['弗兰克戴维斯','CH5-04'],['弗兰克 戴维斯','CH5-04'],['Frank Davis','CH5-04']])assert.ok(five(s,query).includes(id),query);
 for(const query of ['弗兰克','戴维斯','Frank','Davis','马修','Reed','王楚人','photo-notes.txt','June_Ward_reply_2023-10-15.eml','CH5-04'])assert.deepEqual(five(s,query),[],query);
 assert.deepEqual(five(s,'橡树街旧货店'),['CH5-03']);assert.deepEqual(five(s,'弗兰克·戴维斯'),['CH5-04']);
});
test('Frank news is optional and changes no draft, review or chapter condition',()=>{
 const before=chapterFiveFixture(),after=openDocument(before,'CH5-04');assert.deepEqual(after.matthew,before.matthew);assert.deepEqual(after.annie,before.annie);assert.deepEqual(after.nora,before.nora);assert.deepEqual(after.viety,before.viety);assert.equal(availableChapter(after),5);assert.equal(matthewComplete(after),false);
});
test('news one is filed by an actual saved folder action only after reading',()=>{
 let s=chapterFiveFixture();assert.equal(caseFolderAvailable(s),false);assert.equal(fileChapterFiveNews(s,'CH5-01','unresolved-cases'),s);s=openDocument(s,'CH5-01');assert.equal(caseFolderAvailable(s),true);assert.ok(!fileDocuments(s).some(d=>d.id==='CH5-01'));assert.equal(fileChapterFiveNews(s,'CH5-01','weekly'),s);
 s=fileChapterFiveNews(s,'CH5-01','unresolved-cases');assert.deepEqual(s.matthew.filedSources,['CH5-01']);assert.ok(fileDocuments(s).some(d=>d.id==='CH5-01'&&d.folderId==='unresolved-cases'));assert.equal(fileChapterFiveNews(s,'CH5-01','unresolved-cases'),s);assert.deepEqual(roundtrip(s).matthew.filedSources,['CH5-01']);
});
test('all four evidence items have exactly the approved identity and status',()=>{
 assert.deepEqual(POLICE_RECORDS.map(r=>({code:r.evidenceCode,title:r.title.zh,status:r.status.zh})),evidence.records);assert.deepEqual(POLICE_RECORDS.find(r=>r.evidenceCode==='EV-0719').history,evidence.recorderHistory);assert.ok(POLICE_RECORDS.slice(0,3).every(r=>!r.owner&&r.history.length===0));assert.ok(POLICE_RECORDS.every(r=>r.sourceType==='police_record'&&!PUBLIC_WEB_DOCUMENTS.includes(r)));
});
test('terminal installation waits for completed download; internal EV prefix finds four without knowing their numbers',()=>{
 let s=chapterFiveFixture();assert.equal(installPoliceTerminal(s),s);s=openDocument(s,'CH5-01');assert.equal(policeInstalled(s),false);s=fileChapterFiveNews(s,'CH5-01','unresolved-cases');assert.equal(installPoliceTerminal(s),s);s.policeInstall={started:true,open:false,progress:100};s=installPoliceTerminal(s);assert.equal(policeInstalled(s),true);assert.equal(installPoliceTerminal(s),s);
 for(const q of ['EV','ev','EV-','EV-07','EV 07'])assert.deepEqual(searchPoliceEvidence(s,q).map(r=>r.evidenceCode),['EV-0716','EV-0717','EV-0718','EV-0719']);
 for(const r of POLICE_RECORDS){for(const q of [r.evidenceCode,r.title.zh,r.title.en])assert.deepEqual(searchPoliceEvidence(s,q).map(d=>d.id),[r.id],q);}
 for(const q of ['保罗·米勒','Paul Miller','录音机','recorder'])assert.deepEqual(searchPoliceEvidence(s,q).map(r=>r.evidenceCode),['EV-0719']);for(const q of ['','   ','--','EV-9999'])assert.deepEqual(searchPoliceEvidence(s,q),[]);
});
test('public browser never indexes private police records even after all four are read',()=>{
 let s=terminalFixture();for(const r of POLICE_RECORDS)s=openDocument(s,r.id);
 for(const query of ['EV','EV-0719','EV-0718','CH5-EV-0719','黑色钱包','汽车钥匙','加油站监控录像带'])assert.ok(search(s,query).every(d=>d.sourceType==='public_web'&&!d.evidenceCode),query);
 assert.deepEqual(search(s,'EV'),[]);assert.deepEqual(search(s,'EV-0719'),[]);assert.ok(!fileDocuments(s).some(d=>d.sourceType==='police_record'));
});
test('recorder detail preserves its four original dates, actions and handlers',()=>{
 const s=openDocument(terminalFixture(),'CH5-EV-0719'),html=render(policeTerminalView,s);assert.match(html,/EV-0719/);assert.match(html,/当前状态：已销毁/);
 for(const row of evidence.recorderHistory){assert.ok(html.includes(row.action.zh));assert.ok(html.includes(row.handler.zh));}assert.equal((html.match(/<td>/g)||[]).length,12);
 assert.deepEqual(evidence.recorderHistory.map(r=>r.date),['2007-05-26','2007-06-02','2007-06-07','2007-06-10']);
});
test('new evidence detail pages expose status without inventing a handler, case or history',()=>{
 for(const r of POLICE_RECORDS.slice(0,3)){const html=render(policeTerminalView,openDocument(terminalFixture(),r.id));assert.ok(html.includes(r.evidenceCode));assert.ok(html.includes(r.status.zh));assert.doesNotMatch(html,/<table>|经手人|马修/);assert.ok(html.includes(r.description.zh));assert.ok(r.description.en);}
});
test('the police terminal has exactly three functions and reveals full codes only in detail',()=>{
 const s=terminalFixture();s.matthew.section='evidence';s.matthew.query='EV';s.matthew.searchShown=true;const html=render(policeTerminalView,s);assert.equal((html.match(/data-police-section=/g)||[]).length,3);assert.equal((html.match(/data-police-record=/g)||[]).length,4);assert.doesNotMatch(html.replace(/data-police-record="[^"]*"/g,''),/EV-071[6-9]|已遗失|已销毁/);
});
test('date question keeps fixed 2007 and separate complete blank month/day dropdowns',()=>{
 const html=render(matthewCasebookView,chapterFiveFixture());assert.match(html,/<output[^>]*>2007<\/output>/);assert.doesNotMatch(html,/<input|type="date"|select[^>]*year/);const months=html.match(/id="matthew-month"[\s\S]*?<\/select>/)[0],days=html.match(/id="matthew-day"[\s\S]*?<\/select>/)[0];assert.equal((months.match(/<option/g)||[]).length,13);assert.equal((days.match(/<option/g)||[]).length,32);assert.match(months,/<option value="">/);assert.match(days,/<option value="">/);
});
test('question two uses the exact plain four-item pool in both languages with no state hint',()=>{
 assert.equal(MATTHEW_QUESTIONS[1].prompt.zh,evidence.questionTwo.prompt);assert.deepEqual(MATTHEW_EVIDENCE_OPTIONS.map(o=>o.label.zh),evidence.questionTwo.options);
 for(const lang of ['zh','en']){const html=render(matthewCasebookView,chapterFiveFixture(),lang),options=html.match(/id="matthew-missingEvidence"[\s\S]*?<\/select>/)[0];assert.equal((options.match(/<option/g)||[]).length,5);assert.doesNotMatch(options,/保管|归还|遗失|销毁|In storage|Returned|Lost|Destroyed/);for(const o of MATTHEW_EVIDENCE_OPTIONS)assert.ok(options.includes(o.label[lang]));}
});
test('both evidence answers review without hidden read conditions and survive older saves',()=>{
 let s=chapterFiveFixture();assert.ok(!s.read.some(id=>id.startsWith('CH5-')));Object.assign(s.matthew.draft,{month:'6',day:'10',missingEvidence:'black-wallet'});let r=submitMatthew(s);assert.deepEqual(r.errors,[1,2,3,4,5,6]);assert.deepEqual(r.state.matthew.reviews,{});
 Object.assign(s.matthew.draft,{month:'6',day:'2',missingEvidence:'gas-station-tape'});r=submitMatthew(s);assert.deepEqual(r.errors,[3,4,5,6]);assert.equal(matthewQuestionVerified(r.state,1),true);assert.equal(matthewQuestionVerified(r.state,2),true);assert.equal(matthewComplete(r.state),false);s=roundtrip(r.state);assert.equal(matthewQuestionVerified(s,1),true);assert.equal(matthewQuestionVerified(s,2),true);
 const old=structuredClone(s);delete old.matthew.draft.missingEvidence;delete old.matthew.reviews[2];const restored=roundtrip(old);assert.equal(matthewQuestionVerified(restored,1),true);assert.equal(restored.matthew.draft.missingEvidence,'');assert.equal(matthewQuestionVerified(restored,2),false);
});
test('wrong alternatives fail, authoring placeholders cannot unlock a sixth chapter',()=>{
 for(const answer of ['black-wallet','car-keys','silver-recorder']){const s=chapterFiveFixture();Object.assign(s.matthew.draft,{month:'6',day:'2',missingEvidence:answer});const r=submitMatthew(s);assert.deepEqual(r.errors,[2,3,4,5,6]);assert.equal(matthewQuestionVerified(r.state,1),true);assert.equal(matthewQuestionVerified(r.state,2),false);}
 const s=chapterFiveFixture();s.matthew.reviews=Object.fromEntries([1,2,3,4,5,6].map(id=>[id,{month:'6',day:'2',missingEvidence:'gas-station-tape'}]));const restored=roundtrip(s);assert.deepEqual(Object.keys(restored.matthew.reviews),['1','2']);assert.equal(matthewComplete(restored),false);assert.equal(availableChapter(restored),5);assert.equal(canRead(restored,'human-resources'),false);
});
test('new public and police sources, query, folder and independent scroll restore regardless of read order',()=>{
 let s=terminalFixture();s=openDocument(s,'CH5-01');s=fileChapterFiveNews(s,'CH5-01','unresolved-cases');s=openDocument(s,'CH5-02');s=rememberReadingView(s,411);s=openDocument(s,'CH5-EV-0718');s=rememberReadingView(s,274);s.matthew.query='EV';s.matthew.searchShown=true;s.matthew.section='evidence';s.folder='unresolved-cases';s=rememberReadingView(s,274);
 const raw=structuredClone(s);raw.read.reverse();const restored=roundtrip(raw);assert.deepEqual(new Set(restored.read),new Set(s.read));assert.equal(policeInstalled(restored),true);assert.equal(restored.app,'police');assert.equal(restored.doc,'CH5-EV-0718');assert.equal(restored.matthew.query,'EV');assert.equal(restored.folder,'unresolved-cases');assert.equal(readingPosition(restored),274);assert.equal(readingPosition(switchReadingApp(restored,'browser')),411);
});
test('new chapter messages remain exact and once-only across save restoration',()=>{
 const context=vm.createContext({});for(const f of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','messenger-story.js'])vm.runInContext(readFileSync(new URL(f,import.meta.url),'utf8'),context);
 const D=context.StillwaterStoryData,M=context.StillwaterChatModel,batch=D.batches['xueli.chapter-05'];assert.equal(batch.keys.length,6);assert.equal(batch.keys.map(key=>D.messages[key].text[0]).join('\n\n'),'找到你了，我需要你的帮.....\n\n我这里有一篇新闻\n\n你先看看\n\n看完以后，把它放进「我的文档」里的「未结案件」文件夹\n\n别删掉\n\n我们之后还会用到它');assert.equal(D.batches['xueli.chapter-05-terminal'].keys.length,1);assert.equal(D.messages[D.batches['xueli.chapter-05-terminal'].keys[0]].kind,'attachment');
 let chat=M.fresh();chat.story.request='accepted';for(let i=0;i<2;i++){M.deliver(chat,'xueli.chapter-05');M.deliver(chat,'xueli.chapter-05-terminal');for(let tick=0;tick<300;tick++)M.advance(chat,100,{chatActive:false});chat=M.hydrate(JSON.parse(JSON.stringify(chat)));}for(const key of batch.keys)assert.equal(chat.messages.filter(m=>m.key===key).length,1);assert.equal(chat.story.delivered.filter(id=>id==='xueli.chapter-05-terminal').length,1);
 const s=chapterFiveFixture();assert.equal(announceChapter(s,'chapter-05'),true);assert.equal(announceChapter(s,'chapter-05'),false);assert.equal(restoreChapterMail(s.chapterMail,roundtrip(s))['chapter-05'].announced,true);
});

test('latest author correction removes the argument association from the tape description in both languages',()=>{const r=POLICE_RECORDS.find(r=>r.evidenceCode==='EV-0718');assert.equal(r.description.zh,'加油站监控系统保存的录像带。');assert.equal(r.description.en,'A videotape from the gas station’s surveillance system.');assert.doesNotMatch(r.description.zh,/保罗|灰色|争执|马修|拿走|幕后/);assert.equal(r.history.length,0);});
