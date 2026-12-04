import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
import {CHAPTER_SIX_DOCUMENTS} from './chapter-six-data.js';
import {BY_ID,PUBLIC_WEB_DOCUMENTS} from './chapter-data.js';
import {hydrate,canRead,openDocument,search,availableChapter,rememberReadingView,switchReadingApp,readingPosition} from './chapter-model.js';
import {searchPoliceDocuments} from './matthew-model.js';
import {CHAPTER_SIX_QUESTIONS,freshChapterSix,restoreChapterSix,enterChapterSix,acknowledgeChapterSixMailNotice,chapterSixMailAvailable,chapterSixAnswerOptions,chapterSixQuestionVerified,chapterSixComplete,submitChapterSix} from './chapter-six-model.js';
import {chapterSixFixture,correctVeraAnswers,correctHotelAnswers} from './chapter-six-fixtures.mjs';
import {chapterFiveFixture,terminalFixture} from './chapter-five-fixtures.mjs';
import {CHAPTER_MAIL,announceChapter,chapterVerified} from './chapter-mail.js';
import {veraCasebookView} from './vera-view.js';import {policeTerminalView} from './matthew-view.js';import {veraComplete,unlockVeraSite} from './vera-model.js';
import {globalPersonNameOptions} from './person-name-options.js';import {storyImages} from './chapter-images.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),roundtrip=s=>hydrate(JSON.parse(JSON.stringify(s)));
const hotel=JSON.parse(read('handoff/chapter-06/approved-hotel-copy.zh.json')),side=JSON.parse(read('handoff/chapter-06/approved-side-copy.zh.json'));
const entered=()=>enterChapterSix(chapterSixFixture());
const context=state=>({state,t:(zh,en)=>state.lang==='en'?en:zh,local:v=>v?.[state.lang]??'',escape:v=>String(v??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])),feedback:null});
test('the complete hotel and side bodies, dates and titles exactly match the author-approved copy',()=>{
 for(const [id,copy]of Object.entries({...hotel,...side})){
  const d=BY_ID[id];assert.equal(d.title.zh,copy.title,id);assert.equal(d.date,copy.date,id);assert.deepEqual(d.paragraphs.zh,copy.paragraphs,id);assert.equal(d.paragraphs.en.length,copy.paragraphs.length,id);assert.ok(d.paragraphs.en.every(Boolean),id);
 }
 assert.equal(CHAPTER_SIX_DOCUMENTS.length,19);assert.ok(BY_ID['CH6-MAIL-PRICE'].paragraphs.zh.some(p=>p.includes('很想想念')));assert.ok(BY_ID['CH6-POLICE-MAIL-PRICE'].paragraphs.zh.some(p=>p.includes('诺拉.贝尔')&&p.endsWith('，')));assert.ok(BY_ID['CH6-SIDE-FILM'].paragraphs.zh.includes('据影迷统计，菊花侠在全片中尝试发动必杀技共五百六十次，最终只有一次成功。。'));
});
test('both chapter-five internal emails remain fully available before and after six, without changing their contents',()=>{
 const fifth=terminalFixture();for(const state of [fifth,chapterSixFixture(),entered(),roundtrip(entered())])for(const [query,id]of [['CP-0602','CH5-MAIL-CP0602'],['0711','CH5-MAIL-0711']]){
  assert.ok(searchPoliceDocuments(state,'mail',query).some(d=>d.id===id),query);assert.equal(canRead(state,id),true);assert.equal(openDocument(state,id).app,'police');
 }
 assert.equal(BY_ID['CH5-MAIL-CP0602'].title.zh,'为民除害活动投诉转办');assert.equal(BY_ID['CH5-MAIL-0711'].title.zh,'关于0711案件的补充调查');
});
test('only new sixth-chapter mail is gated on actual entry; old mail and the three original tabs never lock',()=>{
 for(const state of [chapterFiveFixture(),chapterSixFixture()])for(const d of CHAPTER_SIX_DOCUMENTS.filter(d=>d.policeSection==='mail')){
  assert.equal(canRead(state,d.id),false);for(const q of [d.title.zh,...d.searchTerms])assert.ok(!searchPoliceDocuments(state,'mail',q).some(r=>r.id===d.id));
 }
 let s=chapterSixFixture();assert.equal(chapterSixMailAvailable(s),false);s=enterChapterSix(s);assert.equal(chapterSixMailAvailable(s),true);assert.equal(enterChapterSix(s),s);for(const d of CHAPTER_SIX_DOCUMENTS.filter(d=>d.policeSection==='mail'))assert.equal(canRead(s,d.id),true);
 for(const lang of ['zh','en']){s.lang=lang;const html=policeTerminalView(context(s));assert.equal((html.match(/data-police-section=/g)||[]).length,3);assert.ok(html.includes('data-police-section="mail"'));assert.ok(!html.includes('disabled'));}
});
test('new mail-query notice is persisted once, survives language/chat/save changes, and cannot bypass chapter gates',()=>{
 const fresh=chapterSixFixture();assert.equal(acknowledgeChapterSixMailNotice(fresh),fresh);let s=entered();assert.equal(s.chapterSix.mailQueryNoticeShown,false);s=acknowledgeChapterSixMailNotice(s);assert.equal(s.chapterSix.mailQueryNoticeShown,true);for(const lang of ['zh','en']){s={...roundtrip(s),lang,workspace:'chat'};assert.equal(acknowledgeChapterSixMailNotice(s),s);assert.equal(chapterSixMailAvailable(s),true);}
 const early=terminalFixture();early.chapterSix={...s.chapterSix};const clean=roundtrip(early);assert.equal(clean.chapterSix.entered,false);assert.equal(clean.chapterSix.mailQueryNoticeShown,false);assert.equal(chapterSixMailAvailable(clean),false);
 assert.ok(read('chapter-app.js').includes('警局内部邮件权限已经全部打开！'));
});
test('the existing private mail search matches senders, recipients, subjects and body terms in both languages',()=>{
 const s=entered();for(const q of ['安妮·沃克','安妮 沃克','Annie Walker','普莱斯','Price','Alan Price','蓝色行李箱','blue suitcase'])assert.ok(searchPoliceDocuments(s,'mail',q).some(d=>d.id==='CH6-POLICE-MAIL-PRICE'),q);
 for(const q of ['诺拉·贝尔','Nora Bell','静水旅馆','Stillwater Hotel','普莱斯','Price','地下室','basement','地下室 钥匙','the basement','访客安排','Arrangements for the July Visitor'])assert.ok(searchPoliceDocuments(s,'mail',q).some(d=>d.id==='CH6-POLICE-MAIL-NORA'),q);
 for(const q of ['诺拉·贝尔','Nora Bell','静水旅馆','Stillwater Hotel','普莱斯','Price','失去了意识','lost consciousness','昨晚旅馆发生的事情'])assert.ok(searchPoliceDocuments(s,'mail',q).some(d=>d.id==='CH6-POLICE-MAIL-URGENT'),q);
 assert.ok(!s.read.includes('CH6-NEWS-BASEMENT'));assert.ok(searchPoliceDocuments(s,'mail','Nora Bell').some(d=>d.id==='CH6-POLICE-MAIL-URGENT'));for(const id of ['CH6-POLICE-MAIL-PRICE','CH6-POLICE-MAIL-NORA','CH6-POLICE-MAIL-URGENT']){
  const viewed=openDocument(s,id);for(const lang of ['zh','en']){viewed.lang=lang;const html=policeTerminalView(context(viewed));for(const label of [BY_ID[id].mail.from[lang],BY_ID[id].mail.to[lang],BY_ID[id].dateLabel[lang],BY_ID[id].title[lang]])assert.ok(html.includes(label),label);}
 }
});
test('the blue suitcase extends the existing evidence prefix index without invented ownership or 2007 access history',()=>{
 const fifth=terminalFixture(),s=entered();assert.equal(searchPoliceDocuments(fifth,'evidence','EV').length,4);assert.equal(searchPoliceDocuments(s,'evidence','EV').length,5);for(const q of ['蓝色行李箱','Blue suitcase','EV-1996-083','EV 1996 083'])assert.deepEqual(searchPoliceDocuments(s,'evidence',q).map(d=>d.id),['CH6-EV-1996-083'],q);
 const d=BY_ID['CH6-EV-1996-083'];assert.equal(d.status,undefined);assert.equal(d.owner,undefined);assert.equal(d.history,undefined);assert.ok(!d.paragraphs.zh.join('').includes('露西'));assert.ok(!d.paragraphs.zh.join('').includes('2007'));assert.ok(d.paragraphs.zh.includes('发现地点：静水旅馆后门附近'));
});
test('the hotel line and all six full choice pools are available independently of Vera completion or reading history',()=>{
 const s=entered();assert.equal(veraComplete(s),false);assert.deepEqual(CHAPTER_SIX_QUESTIONS.map(q=>q.id),[1,2,3,4,5,6]);assert.equal(CHAPTER_SIX_QUESTIONS.flatMap(q=>q.fields).length,12);for(const q of CHAPTER_SIX_QUESTIONS)for(const field of q.fields)assert.ok(chapterSixAnswerOptions(s,field).length>1,field);
 for(const field of ['orderSurname','orderGiven','chiefSurname','chiefGiven'])assert.equal(chapterSixAnswerOptions(s,field),globalPersonNameOptions(field));assert.ok(chapterSixAnswerOptions(s,'destination').some(o=>o.id==='hotel'));assert.ok(!s.read.some(id=>id.startsWith('CH6-')));
 Object.assign(s.chapterSix.draft,correctHotelAnswers);const result=submitChapterSix(s);for(const id of [4,5,6])assert.equal(chapterSixQuestionVerified(result.state,id),true);assert.deepEqual(result.errors,[1,2,3]);assert.equal(chapterSixComplete(result.state),false);
 const html=veraCasebookView(context(result.state));assert.equal((html.match(/<fieldset/g)||[]).length,6);assert.equal((html.match(/<select /g)||[]).length,12);assert.equal((html.match(/data-case-line=/g)||[]).length,2);
});
test('chapter six completes only after all six formal correctness-only reviews and preserves saved partial lines',()=>{
 let s=entered();Object.assign(s.vera.draft,correctVeraAnswers);Object.assign(s.chapterSix.draft,correctHotelAnswers);assert.equal(chapterSixComplete(s),false);for(const q of CHAPTER_SIX_QUESTIONS)for(const field of q.fields){const t=structuredClone(s);(q.id<=3?t.vera:t.chapterSix).draft[field]='';assert.ok(submitChapterSix(t).errors.includes(q.id),field);}
 s=submitChapterSix(s).state;assert.equal(chapterSixComplete(s),true);assert.equal(availableChapter(s),6);s.chapterSix.draft.chiefGiven='alan';s.workspace='chat';s.lang='en';s=roundtrip(s);assert.equal(chapterSixComplete(s),true);assert.equal(s.chapterSix.draft.chiefGiven,'alan');assert.equal(s.chapterSix.reviews[6].chiefGiven,'stephen');assert.equal(CHAPTER_SIX_QUESTIONS.length,6);assert.ok(!veraCasebookView(context(s)).includes('data-case-chapter="7"'));
});
test('the two opening emails are once-only mystery attachments and remain local, not public search records',()=>{
 const s=chapterSixFixture();assert.equal(chapterVerified(s,'chapter-06-opening'),true);assert.equal(CHAPTER_MAIL['chapter-06-opening'].batch,'xueli.chapter-06-opening');assert.equal(announceChapter(s,'chapter-06-opening'),true);assert.equal(announceChapter(roundtrip(s),'chapter-06-opening'),false);assert.equal(chapterVerified(terminalFixture(),'chapter-06-opening'),false);
 for(const id of ['CH6-MAIL-ANNIE','CH6-MAIL-PRICE']){assert.equal(canRead(s,id),true);assert.equal(openDocument(s,id).app,'mail');assert.ok(!PUBLIC_WEB_DOCUMENTS.some(d=>d.id===id));for(const q of [BY_ID[id].file,id,BY_ID[id].title.zh])assert.ok(!search(s,q).some(d=>d.id===id));}
});
test('hotel legend and chief profile use explicit public queries without replacing Nora or prior investigations',()=>{
 const s=entered();for(const q of ['静水旅馆地下室','旅馆地下室','地下室','Stillwater Hotel basement','hotel basement','basement'])assert.ok(search(s,q).some(d=>d.id==='CH6-NEWS-BASEMENT'),q);for(const q of ['斯蒂芬·迪伦','Stephen Dylan'])assert.ok(search(s,q).some(d=>d.id==='CH6-NEWS-DYLAN'),q);
 for(const q of ['诺拉·贝尔','Nora Bell'])assert.deepEqual(search(s,q).filter(d=>d.chapter<6).map(d=>d.id),search(terminalFixture(),q).map(d=>d.id));for(const q of ['维拉·陈','Vera Chen'])for(const id of ['CH4-14','CH6-NEWS-03'])assert.ok(search(s,q).some(d=>d.id===id),q+id);
 assert.deepEqual(search(s,'静水旅馆').map(d=>d.id),['hotel-open-day']);for(const q of ['斯蒂芬','迪伦','Stephen','Dylan','旅馆','静水'])assert.deepEqual(search(s,q),[],q);
 const zh=BY_ID['CH6-NEWS-DYLAN'].paragraphs.zh,en=BY_ID['CH6-NEWS-DYLAN'].paragraphs.en;assert.deepEqual(zh.slice(12,15),BY_ID['CH4-03'].paragraphs.zh.slice(-3));assert.deepEqual(en.slice(12,15),BY_ID['CH4-03'].paragraphs.en.slice(-3));
});
test('both optional articles append to public results, keep original film password and add no review gates',()=>{
 const s=entered();for(const q of ['黑松信息服务公司','黑松公司','黑松','Black Pine Information Services','Black Pine'])assert.deepEqual(search(s,q).map(d=>d.id).sort(),['CH6-NEWS-02','CH6-SIDE-BLACK-PINE'].sort(),q);for(const q of ['菊花侠','桃花怪','菊花侠大战桃花怪','菊花侠大战桃花怪二之为什么要一直大战','Chrysanthemum Hero','Peach Blossom Beast'])assert.ok(search(s,q).some(d=>d.id==='CH6-SIDE-FILM'),q);
 const p=openDocument(s,'CH6-NEWS-02');assert.equal(unlockVeraSite(p,'Chrysanthemum Hero and the Peach Blossom Beast').ok,true);assert.equal(unlockVeraSite(p,'Chrysanthemum Hero and the Peach Blossom Beast II: Why Must We Keep Fighting').ok,false);assert.ok(!BY_ID['CH6-NEWS-03'].paragraphs.zh.join('').includes('为什么要一直大战'));for(const id of Object.keys(side))assert.equal(BY_ID[id].optional,true);
 for(const q of ['蓝色行李箱','Blue suitcase','EV-1996-083','MP-1999-041','018','回复：关于7月的访客安排'])assert.deepEqual(search(s,q),[],q);
});
test('new police mail query, content, reader scroll and sixth-question reviews survive old save roundtrips',()=>{
 let s=entered();s=acknowledgeChapterSixMailNotice(s);Object.assign(s.vera.draft,correctVeraAnswers);Object.assign(s.chapterSix.draft,correctHotelAnswers);s=submitChapterSix(s).state;s.matthew.section='mail';s.matthew.query='地下室';s.matthew.searchShown=true;s=openDocument(s,'CH6-POLICE-MAIL-NORA');s=rememberReadingView(s,388);s.read.reverse();s.workspace='chat';s=roundtrip(s);assert.equal(s.doc,'CH6-POLICE-MAIL-NORA');assert.equal(s.matthew.query,'地下室');assert.equal(s.matthew.section,'mail');assert.equal(s.chapterSix.mailQueryNoticeShown,true);assert.equal(chapterSixComplete(s),true);assert.equal(readingPosition(switchReadingApp(s,'police')),388);
 const early=terminalFixture();early.chapterSix=s.chapterSix;early.read.push(...s.read.filter(id=>id.startsWith('CH6-')));early.doc='CH6-POLICE-MAIL-NORA';const clean=roundtrip(early);assert.equal(chapterSixComplete(clean),false);assert.equal(canRead(clean,'CH6-POLICE-MAIL-NORA'),false);assert.ok(!clean.read.some(id=>id.startsWith('CH6-')));
});
test('the corrected office and sequel images retain original uploaded bytes, inline placement and caption-free metadata',()=>{
 for(const [id,key,expected]of [['CH6-SIDE-BLACK-PINE','photo-black-pine-office','65b73b17150eb4dedd6154732b093406210a4aceb54d3730a2873c8d2733466c'],['CH6-SIDE-FILM','photo-chrysanthemum-sequel','45cb1547b57c8c6f19f5f3475fbd2d49483481ca60c9850ef3dcbab9baa8c1de']]){
  const d=BY_ID[id],im=storyImages[key];assert.equal(d.figure,key);assert.equal(d.caption,undefined);assert.ok(d.photoAfterParagraph>0&&d.photoAfterParagraph<d.paragraphs.zh.length);assert.equal(createHash('sha256').update(fs.readFileSync(new URL(im.file,import.meta.url))).digest('hex'),expected);
 }
});
