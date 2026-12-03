import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fresh,hydrate,openDocument,search,canRead,fileDocuments,submitChoices,unlockedApps,rememberReadingView,readingPosition,switchReadingApp} from './chapter-model.js';
import {submitAnnie,ANNIE_QUESTIONS} from './annie-model.js';
import {submitNora,NORA_QUESTIONS} from './nora-model.js';
import {CHAPTER_FOUR_DOCUMENTS} from './chapter-four-data.js';
import {BY_ID} from './chapter-data.js';
import {VIETY_QUESTIONS,vietyStarted,availableChapter,freshViety,visibleVietyQuestions,submitViety,vietyComplete,vietyAnswerOptions,vietyChoiceId} from './viety-model.js';
export function chapterFourState(){
 let s=submitChoices({...openDocument(openDocument(fresh(),'note'),'profile'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
 s=openDocument(s,'local-investigation-note');Object.assign(s.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});s=submitAnnie(s).state;
 Object.assign(s.nora.draft,{employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early',authorSurname:'parker',authorGiven:'noel'});s=submitNora(s).state;
 Object.assign(s,{workspace:'computer',remoteConnected:true,app:'viety',casebookChapter:4,vietyInstall:{started:true,open:false,progress:100},viety:freshViety()});return s;
}
const answers={initiation:'初识礼',recording:'见证录音',archive:'湖区资料保存中心',programme:'新生计划',officerSurname:'reed',officerGiven:'matthew'};
const found=(s,q)=>search(s,q).filter(d=>d.chapter===4).map(d=>d.id).sort();
const roundtrip=s=>hydrate(JSON.parse(JSON.stringify(s)));
test('author PDF, Issue 5 and the new final Markdown provide all sixteen approved bodies, with only the first six featured',()=>{
 assert.equal(CHAPTER_FOUR_DOCUMENTS.length,16);assert.equal(new Set(CHAPTER_FOUR_DOCUMENTS.map(d=>d.id)).size,16);
 assert.deepEqual(CHAPTER_FOUR_DOCUMENTS.filter(d=>d.featured).map(d=>d.id),['CH4-01','CH4-02','CH4-03','CH4-04','CH4-05','CH4-06']);
 const approved=JSON.parse(readFileSync(new URL('handoff/chapter-04/approved-copy.zh.json',import.meta.url)));
 for(const d of CHAPTER_FOUR_DOCUMENTS){
  assert.equal(d.sourceType,'public_web');assert.equal(d.paragraphs.zh.length,d.paragraphs.en.length);
  assert.deepEqual(d.paragraphs.zh,approved[d.id]);assert.ok(d.paragraphs.zh.length>0);
  assert.equal(d.approvalStatus,'APPROVED_COPY');assert.ok(d.paragraphs.en.every(p=>p.length>0));
 }
 assert.equal(Object.keys(approved).length,16);assert.equal(CHAPTER_FOUR_DOCUMENTS.filter(d=>d.approvalStatus==='NEEDS_APPROVED_COPY').length,0);
 assert.match(BY_ID['CH4-13'].paragraphs.zh.join(''),/以这样的方式出现再次出现在新闻里/);
 assert.match(BY_ID['CH4-13'].paragraphs.zh.join(''),/特别好。。。。。。/);
 assert.equal(BY_ID['CH4-12'].origin.zh,'俄亥俄生活报');assert.equal(BY_ID['CH4-13'].origin.zh,'雪梨镇晚报');
 assert.doesNotMatch(JSON.stringify(BY_ID['CH4-10']),/新生计划|New Life/);
});
test('chapter four opens only after Nora formal reviews and finished installation, regardless of cached future state',()=>{
 const s=chapterFourState();assert.equal(vietyStarted(s),true);assert.equal(availableChapter(s),4);assert.ok(unlockedApps(s).includes('viety'));
 for(const altered of [fresh(),{...s,vietyInstall:{started:true,progress:95}},{...s,nora:{...s.nora,reviews:{}}}]){
  const r=roundtrip({...altered,casebookChapter:4,app:'viety'});assert.equal(vietyStarted(r),false);assert.ok(r.casebookChapter<4);assert.notEqual(r.app,'viety');
  for(const doc of CHAPTER_FOUR_DOCUMENTS){assert.equal(canRead(r,doc.id),false);assert.equal(openDocument(r,doc.id),r);assert.deepEqual(found(r,doc.title.zh),[]);assert.deepEqual(found(r,doc.title.en),[]);}
  assert.deepEqual(vietyAnswerOptions(r,'programme'),[]);assert.equal(submitViety(r).ok,false);
 }
});
test('named chapter-four clues and full person names work without answers or prerequisite article reads',()=>{
 const s=chapterFourState();assert.ok(!s.read.some(id=>id.startsWith('CH4-')));
 for(const [q,ids] of [
  ['位体教',['CH4-01','CH4-02','CH4-03','CH4-04','CH4-05','CH4-06']],
  ['初识礼',['CH4-06','CH4-07']],['First Meeting Rite',['CH4-06','CH4-07']],
  ['坦言礼',['CH4-07','CH4-08']],['Confession Rite',['CH4-07','CH4-08']],
  ['记忆星期日',['CH4-03','CH4-09']],['Memory Sunday',['CH4-03','CH4-09']],
  ['托马斯·哈德森',['CH4-10','CH4-11']],['托马斯 哈德森',['CH4-10','CH4-11']],['Thomas Hudson',['CH4-10','CH4-11']],
  ['新生计划',['CH4-11','CH4-12','CH4-14']],['New Life Programme',['CH4-11','CH4-12','CH4-14']],
  ['保罗·米勒',['CH4-12','CH4-13']],['保罗米勒',['CH4-12','CH4-13']],['Paul Miller',['CH4-12','CH4-13']],
  ['马修·里德',['CH4-13']],['Matthew Reed',['CH4-13']],
 ])assert.deepEqual(found(s,q),ids,q);
 for(const q of ['保罗','米勒','Paul','Miller','托马斯','Hudson','丹尼尔','Mercer','马修','Matthew','Reed','记忆','新生','仪式','录音','王楚人','photo-notes.txt','June_Ward_reply_2023-10-15.eml','CH4-12','viety-public-07.html','人体资源档案'])assert.deepEqual(found(s,q),[],q);
 for(const d of CHAPTER_FOUR_DOCUMENTS)for(const lang of ['zh','en'])assert.ok(found(s,d.title[lang]).includes(d.id),d.id+lang);
});
test('official pages remain in VIETY, independent papers open in the browser and only read full articles are filed',()=>{
 let s=chapterFourState();assert.ok(!fileDocuments(s).some(d=>d.chapter===4));
 s=openDocument(s,'CH4-07','viety');assert.equal(s.app,'viety');assert.equal(s.doc,'CH4-07');assert.ok(s.read.includes('CH4-07'));
 s=openDocument(s,'CH4-12','viety');assert.equal(s.app,'browser');assert.equal(s.doc,'CH4-12');assert.ok(s.read.includes('CH4-12'));
 assert.deepEqual(fileDocuments(s).filter(d=>d.chapter===4).map(d=>d.id),['CH4-07','CH4-12']);
 const restored=roundtrip(s);assert.ok(restored.read.includes('CH4-07'));assert.ok(restored.read.includes('CH4-12'));
 s=openDocument(s,'CH4-13');assert.equal(s.app,'browser');assert.equal(BY_ID[s.doc].publicationType,'independent_news');
});
test('four opening questions have fixed pools and the homicide reveals the fifth with complete name pools',()=>{
 let s=chapterFourState();assert.equal(visibleVietyQuestions(s).length,4);assert.deepEqual(vietyAnswerOptions(s,'officerSurname'),[]);s=openDocument(s,'CH4-13');assert.equal(visibleVietyQuestions(s).length,5);assert.equal(VIETY_QUESTIONS.length,5);assert.equal(VIETY_QUESTIONS.flatMap(q=>q.fields).length,6);
 for(const q of VIETY_QUESTIONS)for(const f of q.fields)assert.ok(vietyAnswerOptions(s,f).length>=3,f);
 for(const field of ['officerSurname','officerGiven']){
  const pool=vietyAnswerOptions(s,field),labels=pool.map(o=>o.label.en);assert.equal(new Set(pool.map(o=>o.id)).size,pool.length);
  assert.deepEqual(labels,[...labels].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})));
 }
 assert.equal(vietyAnswerOptions(s,'officerGiven').filter(o=>o.id==='paul').length,1);
 assert.ok(vietyAnswerOptions(s,'officerGiven').some(o=>o.id==='matthew'));
 assert.deepEqual(ANNIE_QUESTIONS.map(q=>q.id),[1,2,3,4,5,6,7,8,9,10,11]);assert.equal(NORA_QUESTIONS.filter(q=>q.fields.length).length,4);
});
test('available answers need no additional reading; the fifth waits for the homicide and drafts require submission',()=>{
 let s=chapterFourState();Object.assign(s.viety.draft,answers);const opening=submitViety(s);assert.equal(opening.ok,false);assert.deepEqual(opening.errors,[]);assert.equal(Object.keys(opening.state.viety.reviews).length,4);s=openDocument(s,'CH4-13');Object.assign(s.viety.draft,answers);assert.equal(vietyComplete(s),false);assert.equal(vietyComplete(roundtrip(s)),false);
 const fields=VIETY_QUESTIONS.flatMap(q=>q.fields);
 for(const field of fields){const bad=structuredClone(s);bad.viety.draft[field]='incorrect';assert.equal(submitViety(bad).ok,false,field);}
 const result=submitViety(s);assert.equal(result.ok,true);assert.equal(result.milestones.length,5);s=result.state;assert.equal(vietyComplete(s),true);assert.equal(availableChapter(s),5);
 assert.deepEqual(s.read.filter(id=>id.startsWith('CH4-')),['CH4-13']);assert.equal(submitViety(s).milestones.length,0);
 const en=openDocument(chapterFourState(),'CH4-13');Object.assign(en.viety.draft,{initiation:'First Meeting Rite',recording:'Testimony Recording',archive:'Lake District Records Preservation Center',programme:'New Life Program',officerSurname:'Reed',officerGiven:'Matthew'});assert.equal(submitViety(en).ok,true);assert.equal(vietyChoiceId(en,'programme'),'新生计划');
});
test('chapter-four answers, independent app reading positions and real sources survive saves and shuffled read arrays',()=>{
 let s=openDocument(chapterFourState(),'CH4-13');Object.assign(s.viety.draft,answers);s=submitViety(s).state;s.viety.launchSeen=true;s.query='保罗米勒';s.searchShown=true;s.viety.query='初识礼';s.viety.searchShown=true;
 s=openDocument(s,'CH4-07','viety');s=rememberReadingView(s,210);s=openDocument(s,'CH4-13');s=rememberReadingView(s,330);s.read.reverse();s=roundtrip(s);
 assert.equal(vietyComplete(s),true);assert.ok(s.read.includes('CH4-13'));assert.ok(s.read.includes('CH4-07'));assert.equal(s.doc,'CH4-13');assert.equal(readingPosition(s),330);
 s=switchReadingApp(s,'viety');assert.equal(s.doc,'CH4-07');assert.equal(readingPosition(s),210);assert.equal(s.query,'保罗米勒');assert.equal('query' in s.viety,false);assert.equal('searchShown' in s.viety,false);assert.equal(s.viety.launchSeen,true);
 for(const id of ['NEWS-085','NEWS-102','human-resources','kitchen-video','CH6-01'])assert.equal(canRead(s,id),false);
});
test('Annie’s newest approved 2012 interview keeps the deletion in both languages',()=>{
 assert.doesNotMatch(BY_ID['NEWS-024'].paragraphs.zh.join(''),/记者帮我联系上他的母亲|她也在找儿子/);
 assert.doesNotMatch(BY_ID['NEWS-024'].paragraphs.en.join(''),/get in touch with his mother|She was looking for him, too/);
 assert.match(BY_ID['NEWS-024'].paragraphs.zh[2],/我后来一直记得他。$/);
});
