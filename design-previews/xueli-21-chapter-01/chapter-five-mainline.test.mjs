import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import vm from 'node:vm';
import {CHAPTER_FIVE_NEWS,POLICE_DOCUMENTS,POLICE_RECORDS} from './chapter-five-data.js';
import {POLICE_MAINLINE_DOCUMENTS} from './chapter-five-mainline-data.js';
import {fresh,hydrate,openDocument,search,canRead,availableChapter,fileDocuments,rememberReadingView,switchReadingApp,readingPosition} from './chapter-model.js';
import {MATTHEW_QUESTIONS,matthewComplete,submitMatthew,matthewAnswerOptions,policeInstalled,policeWorkNoticeAvailable,finishPoliceMail,switchPoliceSection,searchPoliceDocuments,fileChapterFiveNews,installPoliceTerminal} from './matthew-model.js';
import {vietyAnswerOptions} from './viety-model.js';import {chapterFiveFixture,terminalFixture,chapterFourFixture} from './chapter-five-fixtures.mjs';import {announceChapter,chapterVerified} from './chapter-mail.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8'),approved=JSON.parse(read('handoff/chapter-05/approved-mainline.zh.json')),dialogue=JSON.parse(read('handoff/chapter-05/approved-mainline-dialogue.json')),roundtrip=s=>hydrate(JSON.parse(JSON.stringify(s)));
export const fullMatthewAnswers={month:'6',day:'2',missingEvidence:'gas-station-tape',recipientSurname:'price',recipientGiven:'alan',withdrawalSurname:'cole',withdrawalGiven:'brian',busOwner:'lake-facilities',assistedRite:'technological-baptism'};
const all=[...CHAPTER_FIVE_NEWS,...POLICE_DOCUMENTS];
const compact=s=>s.replace(/[\s\u200b]+/g,'');
test('approved documents retain exact paragraphs and matching English with the author-requested bus departure correction',()=>{
 const pdf=compact(read('handoff/chapter-05/author-final-pdf-layout.txt')).replace('最终，安妮被带离现场，白色巴士继续驶离雪梨镇。','最终，安妮被带离现场，白色巴士随后驶离现场。'),md=read('handoff/chapter-05/mainline-six-questions.md');assert.equal(Object.keys(approved).length,12);
 for(const [id,copy]of Object.entries(approved)){const d=all.find(d=>d.id===id);assert.equal(d.title.zh,copy.title);assert.deepEqual(d.paragraphs.zh,copy.paragraphs);assert.equal(d.paragraphs.zh.length,d.paragraphs.en.length);assert.ok(d.paragraphs.en.every(Boolean));if(id!=='CH5-MAIL-0711')assert.ok(pdf.includes(compact(d.paragraphs.zh.join(''))),id);else assert.equal(d.paragraphs.zh.join('\n\n'),md.match(/### 5.2[\s\S]*?```text\n([\s\S]*?)\n```/)[1]);}
 assert.ok(all.find(d=>d.id==='CH5-CASE-0711').paragraphs.zh.includes('案件编号： 0711'));assert.ok(!JSON.stringify(POLICE_MAINLINE_DOCUMENTS).includes('07-0711'));assert.ok(all.find(d=>d.id==='CH5-NOTICE-0711').paragraphs.zh.includes('批准人：艾伦·普莱斯'));
});
test('public routes append news without replacing earlier matches or leaking police content',()=>{
 const s=chapterFiveFixture();for(const [q,id]of [['雪梨镇警察局','CH5-05'],['Snowley Police Department','CH5-05'],['为民除害','CH5-06'],['Public Service','CH5-06'],['马修·里德','CH5-07'],['Matthew Reed','CH5-07'],['科技洗礼','CH5-08'],['Technological Baptism','CH5-08']])assert.ok(search(s,q).some(d=>d.id===id),q);
 for(const q of ['马修·里德','Matthew Reed'])assert.deepEqual(search(s,q).filter(d=>d.chapter===5).map(d=>d.id).sort(),['CH5-01','CH5-07']);
 for(const q of ['马修','Reed','艾伦','Price','普莱斯','科尔','043','0711','CP-0602','07-0526','EV','EV-0718','CH5-MAIL-0711'])assert.deepEqual(search(s,q),[],q);
 assert.ok(search(s,'保罗·米勒').some(d=>d.id==='CH4-13'));assert.ok(search(s,'保罗·米勒').some(d=>d.id==='CH5-01'));
});
test('each internal route stays in its own functional section and recognises full names and reference codes',()=>{
 const s=terminalFixture();for(const [section,q,id]of [['cases','艾伦·普莱斯','CH5-PERSON-ALAN'],['cases','艾伦 普莱斯','CH5-PERSON-ALAN'],['cases','Alan Price','CH5-PERSON-ALAN'],['cases','保罗·米勒','CH5-CASE-0526'],['cases','Paul Miller','CH5-CASE-0526'],['cases','07-0526','CH5-CASE-0526'],['cases','CP-0602','CH5-CASE-CP0602'],['cases','043','CH5-PERSON-043'],['cases','Brian Cole','CH5-PERSON-043'],['cases','布莱恩·科尔','CH5-PERSON-043'],['cases','白色巴士','CH5-CASE-0711'],['cases','white bus','CH5-CASE-0711'],['cases','0711','CH5-CASE-0711'],['mail','为民除害','CH5-MAIL-CP0602'],['mail','Public Service','CH5-MAIL-CP0602'],['mail','0711','CH5-MAIL-0711']])assert.deepEqual(searchPoliceDocuments(s,section,q).map(d=>d.id),[id],section+q);
 assert.deepEqual(searchPoliceDocuments(s,'cases','为民除害'),[]);assert.deepEqual(searchPoliceDocuments(s,'mail','043'),[]);assert.equal(searchPoliceDocuments(s,'evidence','EV').length,4);
 for(const q of ['马修','艾伦','Price','Alan','普莱斯','科尔'])assert.deepEqual(searchPoliceDocuments(s,'cases',q),[]);
});
test('all police bodies stay out of public result and folder collections, including precise titles and attachment',()=>{
 let s=terminalFixture();for(const d of POLICE_DOCUMENTS.filter(d=>d.id!=='CH5-NOTICE-0711'))s=openDocument(s,d.id);s=openDocument(s,'CH5-MAIL-0711');s=finishPoliceMail(s);s=openDocument(s,'CH5-NOTICE-0711');
 for(const d of POLICE_DOCUMENTS)for(const q of [d.id,d.file,d.title.zh,d.title.en])assert.ok(search(s,q).every(result=>result.sourceType==='public_web'),q);assert.ok(fileDocuments(s).every(d=>d.sourceType!=='police_record'));
 for(const d of POLICE_DOCUMENTS){assert.equal(canRead(chapterFourFixture(),d.id),false);assert.equal(canRead(chapterFiveFixture(),d.id),false);}
});
test('new installation requires finished download and installed legacy v30 saves keep their terminal',()=>{
 let s=openDocument(chapterFiveFixture(),'CH5-03');assert.equal(installPoliceTerminal(s),s);assert.equal(policeInstalled(s),false);s=openDocument(s,'CH5-01');s=fileChapterFiveNews(s,'CH5-01','unresolved-cases');assert.equal(installPoliceTerminal(s),s);s.policeInstall={started:true,open:false,progress:100};assert.equal(policeInstalled(installPoliceTerminal(s)),true);
 const legacy=openDocument(chapterFiveFixture(),'CH5-03');legacy.matthew.terminalInstalled=true;assert.equal(policeInstalled(roundtrip(legacy)),true);assert.deepEqual(roundtrip(legacy).matthew.filedSources,[]);
});
test('the notice and exact help message wait for finishing the 0711 email, never notebook answers',()=>{
 let s=terminalFixture();Object.assign(s.matthew.draft,fullMatthewAnswers);s=submitMatthew(s).state;assert.equal(matthewComplete(s),true);assert.equal(policeWorkNoticeAvailable(s),false);assert.equal(canRead(s,'CH5-NOTICE-0711'),false);assert.equal(chapterVerified(s,'chapter-05-work-notice'),false);
 s=openDocument(s,'CH5-MAIL-0711');assert.equal(policeWorkNoticeAvailable(s),false);s=finishPoliceMail(s);assert.equal(policeWorkNoticeAvailable(s),true);assert.equal(canRead(s,'CH5-NOTICE-0711'),true);assert.equal(announceChapter(s,'chapter-05-work-notice'),true);assert.equal(announceChapter(s,'chapter-05-work-notice'),false);s=roundtrip(s);assert.equal(policeWorkNoticeAvailable(s),true);assert.equal(announceChapter(s,'chapter-05-work-notice'),false);assert.equal(finishPoliceMail(s),s);
 const withoutAnswers=finishPoliceMail(openDocument(terminalFixture(),'CH5-MAIL-0711'));assert.deepEqual(withoutAnswers.matthew.reviews,{});assert.equal(policeWorkNoticeAvailable(withoutAnswers),true);
});
test('mystery-contact help text, pauses and both cries for help are exact and delivered once',()=>{
 const c=vm.createContext({});for(const f of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','messenger-story.js'])vm.runInContext(read(f),c);const D=c.StillwaterStoryData,M=c.StillwaterChatModel,b=D.batches['xueli.chapter-05-work-notice'];assert.equal(b.keys.length,1);assert.equal(D.messages[b.keys[0]].text[0],dialogue.zh);assert.equal(D.messages[b.keys[0]].text[1],dialogue.en);assert.ok(dialogue.zh.includes('救我......\n\n'));assert.ok(dialogue.zh.includes('救救我......'));
 let s=M.fresh();s.story.request='accepted';s.story.delivered.push('xueli.accepted');for(let i=0;i<2;i++){M.deliver(s,'xueli.chapter-05-work-notice');for(let tick=0;tick<100;tick++)M.advance(s,100,{chatActive:false});s=M.hydrate(JSON.parse(JSON.stringify(s)));}assert.equal(s.messages.filter(m=>m.key===b.keys[0]).length,1);
});
test('person questions have separate full shared surname and given-name pools, alphabetical and never read-gated',()=>{
 const s=chapterFiveFixture();for(const [field,base]of [['recipientSurname','officerSurname'],['recipientGiven','officerGiven'],['withdrawalSurname','officerSurname'],['withdrawalGiven','officerGiven']]){const pool=matthewAnswerOptions(s,field);assert.ok(pool.length>15);assert.deepEqual(pool.map(o=>o.label.en),pool.map(o=>o.label.en).sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})));for(const o of vietyAnswerOptions(s,base))assert.ok(pool.some(p=>p.id===o.id));}assert.deepEqual(matthewAnswerOptions(s,'recipientSurname'),matthewAnswerOptions(s,'withdrawalSurname'));assert.ok(!s.read.some(id=>id.startsWith('CH5-')));
});
test('all six correctness-only formal answers are required; every four-of-six subset stays in chapter five',()=>{
 assert.deepEqual(MATTHEW_QUESTIONS.map(q=>q.id),[1,2,3,4,5,6]);for(let a=1;a<=6;a++)for(let b=a+1;b<=6;b++){let s=chapterFiveFixture();Object.assign(s.matthew.draft,fullMatthewAnswers);for(const id of [a,b])for(const f of MATTHEW_QUESTIONS.find(q=>q.id===id).fields)s.matthew.draft[f]='';const r=submitMatthew(s);assert.equal(r.ok,false);assert.equal(matthewComplete(r.state),false);assert.equal(availableChapter(r.state),5);assert.deepEqual(r.errors,[a,b]);}
 let s=chapterFiveFixture();Object.assign(s.matthew.draft,fullMatthewAnswers);assert.equal(matthewComplete(s),false);let r=submitMatthew(s);assert.deepEqual(r.errors,[]);assert.equal(r.ok,true);assert.equal(availableChapter(r.state),6);s=roundtrip(r.state);assert.equal(matthewComplete(s),true);assert.equal(availableChapter(s),6);assert.deepEqual(s.matthew.reviews,r.state.matthew.reviews);assert.equal(canRead(s,'human-resources'),false);
});
test('surname/given-name halves must both be correct and organisation/rite alternatives fail',()=>{
 for(const [f,bad]of [['recipientSurname','cole'],['recipientGiven','brian'],['withdrawalSurname','price'],['withdrawalGiven','alan'],['busOwner','lake-employment-foundation'],['assistedRite','first-meeting']]){const s=chapterFiveFixture();Object.assign(s.matthew.draft,fullMatthewAnswers,{[f]:bad});const r=submitMatthew(s);assert.equal(r.ok,false);assert.equal(r.errors.length,1);assert.equal(availableChapter(r.state),5);}
});
test('case/evidence/mail queries and reader positions remain separate through reload and WeChat state',()=>{
 let s=switchPoliceSection(terminalFixture(),'cases');s.matthew.query='043';s.matthew.searchShown=true;s=rememberReadingView(s,100);s=switchPoliceSection(s,'mail');s.matthew.query='0711';s.matthew.searchShown=true;s=openDocument(s,'CH5-MAIL-0711');s=finishPoliceMail(s);s=rememberReadingView(s,270);s=switchPoliceSection(s,'evidence');s.matthew.query='EV';s.matthew.searchShown=true;s=rememberReadingView(s,140);s.workspace='chat';s=roundtrip(s);s.workspace='computer';s=switchPoliceSection(s,'cases');assert.equal(s.matthew.query,'043');assert.equal(readingPosition(s),100);s=switchPoliceSection(s,'mail');assert.equal(s.matthew.query,'0711');assert.equal(s.matthew.mail0711Read,true);assert.equal(s.appViews.police.scroll['doc:CH5-MAIL-0711'],270);
});
test('old evidence reviews survive all new fields, while unsupported future flags and private reads do not grant progress',()=>{
 const s=chapterFiveFixture();Object.assign(s.matthew.draft,{month:'6',day:'2',missingEvidence:'gas-station-tape'});const old=submitMatthew(s).state;const r=roundtrip(old);assert.deepEqual(Object.keys(r.matthew.reviews),['1','2']);assert.equal(r.matthew.draft.recipientSurname,'');assert.equal(availableChapter(r),5);
 const forged=roundtrip({...fresh(),read:POLICE_DOCUMENTS.map(d=>d.id),matthew:{...r.matthew,mail0711Read:true,terminalInstalled:true},casebookChapter:6});assert.equal(policeWorkNoticeAvailable(forged),false);assert.equal(matthewComplete(forged),false);assert.equal(canRead(forged,'CH5-NOTICE-0711'),false);
});

test('the supplied recorder PNG is kept byte-identical, inline after paragraph two and without a caption',()=>{const d=CHAPTER_FIVE_NEWS.find(d=>d.id==='CH5-02');assert.equal(d.figure,'photo-recorder-help');assert.equal(d.photoAfterParagraph,2);assert.equal(d.caption,undefined);assert.equal(createHash('sha256').update(readFileSync(new URL('art/recorder-help.png',import.meta.url))).digest('hex'),'bc880d58e6d52822bb840245880f60c38e829b7782dd7bb347cde137e3a9d384');});
