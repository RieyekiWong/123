import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BY_ID,DOCUMENTS,ASSETS,ENDING} from './chapter-data.js';
import {CHAPTER_TWO_DOCUMENTS} from './chapter-two-data.js';
import {INTRO_ID,discoveryStage} from './chapter-access.js';
import {fresh,openDocument,search,canRead,sourceUnlocked,fileDocuments,hydrate,submitChoices} from './chapter-model.js';
import {ANNIE_QUESTIONS,visibleAnnieQuestions,annieNameOptions,annieAnswerOptions,annieChoiceId,unmappedAnnieDraft,submitAnnie,annieQuestionVerified,annieComplete,unlockedChapter} from './annie-model.js';
import {announceChapter} from './chapter-mail.js';
const first=()=>openDocument(fresh(),'note');
const verified=()=>submitChoices({...first(),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
const second=()=>openDocument(verified(),INTRO_ID);
const evidence=()=>['NEWS-007','NEWS-017','NEWS-018'].reduce((s,id)=>openDocument(s,id),second());
const fullEvidence=()=>['NEWS-034','NEWS-024'].reduce((s,id)=>openDocument(s,id),evidence());
const answers={surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'};
const third=()=>{const s=fullEvidence();Object.assign(s.annie.draft,answers);return submitAnnie(s).state;};
test('core Chinese body matches the confirmed PDF and latest author-approved interview',()=>{
 const approved=JSON.parse(readFileSync(new URL('handoff/chapter-02/approved-core.zh.json',import.meta.url)));
 for(const [id,paragraphs] of Object.entries(approved)) assert.deepEqual(BY_ID[id].paragraphs.zh,paragraphs,id);
 assert.match(BY_ID['NEWS-018'].paragraphs.zh.join(''),/但还是每个星期日都到我家来吃晚饭/);
 assert.equal(BY_ID['NEWS-024'].paragraphs.zh.at(-1),'采访结束时，安妮看了一眼时间，说自己还得赶回橡树街的店里帮忙。');
 assert.equal(BY_ID['NEWS-024'].paragraphs.en.at(-1),'At the end of the interview, Annie glanced at the time and said she had to get back to the shop on Oak Street to help out.');
 assert.match(BY_ID['NEWS-034'].paragraphs.zh.at(-1),/留下许多留言卡片/);
 assert.doesNotMatch(JSON.stringify(BY_ID['NEWS-034']),/安妮|Annie/);
 assert.match(BY_ID['NEWS-004'].paragraphs.zh.join(''),/好像就是/);
 assert.doesNotMatch(JSON.stringify(CHAPTER_TWO_DOCUMENTS),/NULL|诺拉|Nora|马修|Matthew/);
 for(const doc of CHAPTER_TWO_DOCUMENTS)assert.equal(doc.paragraphs.zh.length,doc.paragraphs.en.length,doc.id);
 assert.ok(BY_ID['NEWS-007'].paragraphs.zh.join('').includes(BY_ID['NEWS-017'].author.zh));
});
test('chapter one verification exposes only the ordinary local file, then web discovery follows actual reads',()=>{
 const s=verified();assert.equal(discoveryStage(s),1);assert.equal(canRead(s,INTRO_ID),true);
 assert.equal(BY_ID[INTRO_ID].sourceType,'local_file');assert.equal(BY_ID[INTRO_ID].folderId,'unsorted');
 assert.equal(BY_ID[INTRO_ID].paragraphs.zh.join('\n\n'),readFileSync(new URL('handoff/progressive-discovery/author-note.txt',import.meta.url),'utf8').trim());
 for(const q of ['NEWS-007','2007 河湾社区中心','招聘'])assert.ok(!search(s,q).some(d=>d.chapter===2));
 const started=second();assert.equal(discoveryStage(started),2);assert.deepEqual(search(started,''),[]);
 for(const q of ['2007 河湾社区中心','招聘巴士','社区中心 巴士','2007年4月 河湾社区中心'])assert.deepEqual(search(started,q).filter(d=>d.chapter===2).map(d=>d.id),['NEWS-007'],q);
 for(const doc of CHAPTER_TWO_DOCUMENTS)assert.equal(canRead(started,doc.id),doc.id==='NEWS-007');
 const bus=openDocument(started,'NEWS-007');assert.equal(discoveryStage(bus),3);
 for(const id of ['NEWS-017','NEWS-018'])assert.equal(canRead(bus,id),true);
 for(const id of ['NEWS-004','NEWS-024','NEWS-034'])assert.equal(canRead(bus,id),false);
 assert.equal(discoveryStage(openDocument(bus,'NEWS-018')),4);
});
test('hard chapter and discovery gates apply equally to IDs, titles, files, body text and direct opens',()=>{
 for(const state of [first(),verified()])for(const doc of CHAPTER_TWO_DOCUMENTS) {
  for(const q of [doc.id,doc.file,doc.title.zh,doc.title.en])assert.ok(!search(state,q).some(d=>d.chapter===2),q);
  assert.equal(canRead(state,doc.id),false);assert.equal(openDocument(state,doc.id),state);
 }
 const spoof=hydrate({...first(),doc:'NEWS-018',read:['note','NEWS-018'],app:'browser',casebookChapter:2,unlockedChapter:8});
 assert.equal(spoof.doc,null);assert.deepEqual(spoof.read,['note']);assert.equal(spoof.casebookChapter,1);assert.equal(unlockedChapter(spoof),1);
 const started=second();for(const id of ['NEWS-018','NEWS-017','NEWS-024'])for(const q of [id,BY_ID[id].title.zh,BY_ID[id].title.en,BY_ID[id].file])assert.ok(!search(started,q).some(d=>d.id===id));
 for(const doc of CHAPTER_TWO_DOCUMENTS)assert.equal(canRead(evidence(),doc.id),true);
});
test('private sources never enter web results after either chapter opens; mail is read through a local program',()=>{
 for(const s of [first(),second(),evidence()])for(const query of ['王楚人','W.C.','photo-notes.txt','wcr-diary-2023-10-03.txt','June_Ward_reply_2023-10-15.eml'])assert.deepEqual(search(s,query),[],query);
 assert.equal(BY_ID.reply.entryPoint,'mail');assert.equal(openDocument(first(),'reply').app,'mail');
 assert.ok(!fileDocuments(first()).some(d=>d.id==='reply'));
 assert.ok(fileDocuments(openDocument(first(),'reply')).some(d=>d.id==='reply'));
 assert.match(BY_ID.reply.paragraphs.zh.join(''),/纸质照片和原底片都还在/);
 assert.match(BY_ID.reply.paragraphs.zh.join(''),/下午三点/);
 assert.match(BY_ID.reply.status.zh,/没有 10 月 16 日的到访确认/);
});
test('the removed scan cannot survive in sources, images, chat ending, saved readers, clippings or scroll',()=>{
 assert.equal(BY_ID.back,undefined);assert.equal(ASSETS['photo-back'],undefined);assert.equal(ENDING.length,1);
 assert.doesNotMatch(JSON.stringify([DOCUMENTS.filter(d=>d.chapter<=2),ASSETS,ENDING]),/照片背面|photo-back|stillwater_anniversary_back_scan|Nora Bell/);
 const old={...second(),app:'files',doc:'back',read:['note','back'],folder:'scan',noteSource:'back',noteDraft:'obsolete source',clippings:[{text:'obsolete',source:'back'},{text:'keep this',source:'note'}],scroll:{back:80,note:15}};
 const s=hydrate(old);assert.equal(s.completed,true);assert.equal(s.doc,null);assert.equal(s.folder,'');assert.deepEqual(s.read,['note']);assert.equal(s.noteSource,null);assert.equal(s.noteDraft,'');assert.deepEqual(s.clippings,[{text:'keep this',source:'note'}]);assert.deepEqual(s.scroll,{note:15});
});
test('the Annie design retains eleven slots and stages later questions behind chapter three',()=>{
 assert.equal(ANNIE_QUESTIONS.length,11);assert.deepEqual(visibleAnnieQuestions(first()),[]);assert.deepEqual(visibleAnnieQuestions(verified()),[]);
 assert.deepEqual(visibleAnnieQuestions(second()).map(q=>q.id),[1,2,3,4]);
 assert.deepEqual(visibleAnnieQuestions(third()).map(q=>q.id),[1,2,3,4,5,6,7,8,9]);
 assert.deepEqual(annieNameOptions(fresh(),'given'),[]);
 assert.ok(!annieNameOptions(first(),'given').some(o=>o.id==='lucy'));
 assert.ok(annieNameOptions(evidence(),'given').some(o=>o.id==='lucy'));
});
test('correct drafts and forged verification flags never unlock chapter three without a formal review',()=>{
 const s=fullEvidence();s.annie.draft={...s.annie.draft,...answers};
 assert.equal(annieComplete(s),false);assert.equal(unlockedChapter(s),2);
 const restored=hydrate({...s,annie:{...s.annie,verified:[1,2,3,4]},unlockedChapter:8});
 assert.equal(annieComplete(restored),false);assert.equal(unlockedChapter(restored),2);
 assert.deepEqual(restored.annie.draft,s.annie.draft);
 const withoutSources=second();withoutSources.annie.draft={...withoutSources.annie.draft,...answers};
 assert.equal(submitAnnie(withoutSources).ok,true);
});
test('one verified answer sends its milestone; all four formally reviewed answers unlock chapter three',()=>{
 let s=evidence();s.annie.draft.surname='walker';s.annie.draft.given='lucy';
 let r=submitAnnie(s);s=r.state;assert.equal(r.ok,false);assert.equal(unlockedChapter(s),2);assert.equal(annieQuestionVerified(s,1),true);assert.equal(r.milestones.length,1);
 assert.equal(submitAnnie(s).milestones.length,0);
 s.annie.draft.company=answers.company;r=submitAnnie(s);s=r.state;assert.equal(r.ok,false);assert.equal(unlockedChapter(s),2);
 s.annie.draft.tenure=answers.tenure;r=submitAnnie(s);s=r.state;assert.equal(r.ok,false);assert.deepEqual(r.errors,[4]);assert.equal(unlockedChapter(s),2);
 assert.equal(announceChapter(s,'chapter-02'),false);
 s.annie.draft.occupation=answers.occupation;r=submitAnnie(s);s=r.state;assert.equal(r.ok,true);assert.equal(unlockedChapter(s),3);assert.equal(annieQuestionVerified(s,4),true);
 assert.ok([5,6,7,8,9].every(id=>!annieQuestionVerified(s,id)));
 assert.equal(announceChapter(s,'chapter-02'),true);assert.equal(announceChapter(s,'chapter-02'),false);
 assert.equal(unlockedChapter(hydrate(JSON.parse(JSON.stringify(s)))),3);
});
test('later drafts survive across chapters and never block four correctly reviewed answers',()=>{
 let s=fullEvidence();s.annie.draft={...s.annie.draft,...answers,dormitory:'玩家待查记录',controller:'留待以后',destination:'尚无证据',officer:'待查',records:'自己的推测'};
 s=submitAnnie(s).state;assert.equal(unlockedChapter(s),3);assert.equal(annieQuestionVerified(s,4),true);
 const saved=hydrate(JSON.parse(JSON.stringify(s)));assert.deepEqual(saved.annie.draft,s.annie.draft);assert.equal(visibleAnnieQuestions(saved).length,9);
 for(const id of [5,6,7,8,9])assert.equal(annieQuestionVerified(saved,id),false);
});
test('sixth-chapter and final archives remain inaccessible even after chapter two is verified',()=>{
 const done=third();
 for(const id of ['NEWS-085','NEWS-102']){assert.equal(BY_ID[id],undefined);assert.equal(canRead(done,id),false);assert.equal(openDocument(done,id).doc,done.doc);assert.deepEqual(search(done,id),[]);}
 assert.equal(sourceUnlocked(done,{id:'NEWS-085',sourceType:'public_web',chapter:6,unlockRule:'always'}),false);
 assert.equal(sourceUnlocked(done,{id:'NEWS-102',sourceType:'public_web',chapter:8,unlockRule:'always'}),false);
 assert.equal(sourceUnlocked(done,{id:'unknown',sourceType:'public_web',unlockRule:'always'}),false);
});

test('all nine Annie questions have selectable fields and both name questions split surname and given name',()=>{
 const s=third(),questions=visibleAnnieQuestions(s);
 assert.equal(questions.flatMap(q=>q.fields).length,11);
 assert.deepEqual(questions.find(q=>q.id===8).fields,['officerSurname','officerGiven']);
 assert.ok(questions.flatMap(q=>q.fields).every(f=>Array.isArray(annieAnswerOptions(s,f))));
 assert.deepEqual(annieAnswerOptions(first(),'company'),[]);
 assert.ok(annieAnswerOptions(second(),'company').some(o=>o.id==='湖区设施管理公司'));
 assert.ok(annieAnswerOptions(s,'company').some(o=>o.id==='湖区设施管理公司'));
 assert.ok(annieAnswerOptions(s,'tenure').some(o=>o.id==='约半年'));
});
test('choice options stay available without opening evidence while excluding future identities',()=>{
 const s=second();assert.ok(annieAnswerOptions(s,'occupation').some(o=>o.id==='面包店经营者'));
 const more=['NEWS-007','NEWS-018','NEWS-034','NEWS-024'].reduce((state,id)=>openDocument(state,id),s);
 for(const field of ['surname','given','company','tenure','occupation'])assert.deepEqual(annieAnswerOptions(s,field),annieAnswerOptions(more,field));
 assert.ok(annieAnswerOptions(more,'occupation').some(o=>o.id==='面包店经营者'));
 assert.ok(annieAnswerOptions(s,'occupation').length>=10);
 const options=JSON.stringify(visibleAnnieQuestions(more).flatMap(q=>q.fields.flatMap(f=>annieAnswerOptions(more,f))));
 assert.doesNotMatch(options,/马修|Matthew|Nora|诺拉|NULL|人体资源/);
 assert.ok(annieAnswerOptions(third(),'officerGiven').some(o=>o.id==='lucy'));
});
test('previous English answers and custom writing are retained without silently selecting a new answer',()=>{
 let s=third();
 Object.assign(s.annie.draft,{company:'Lake District Facilities Management Company',tenure:'about six months',dormitory:'旧版待查记录',officer:'此前写下的推测'});
 const before=JSON.stringify(s.annie),r=hydrate(JSON.parse(JSON.stringify(s)));
 assert.equal(annieChoiceId(r,'company'),'湖区设施管理公司');assert.equal(annieChoiceId(r,'tenure'),'约半年');
 assert.equal(annieChoiceId(r,'dormitory'),'');
 assert.ok(unmappedAnnieDraft(r).some(([field,value])=>field==='dormitory'&&value==='旧版待查记录'));
 assert.ok(unmappedAnnieDraft(r).some(([field,value])=>field==='officer'&&value==='此前写下的推测'));
 assert.equal(JSON.stringify(s.annie),before);assert.equal(unlockedChapter(r),3);
 assert.equal(r.annie.draft.company,'Lake District Facilities Management Company');assert.equal(r.annie.draft.tenure,'about six months');
});
test('choosing four answers saves a draft but only formal review can unlock chapter three',()=>{
 let s=fullEvidence();Object.assign(s.annie.draft,answers,{dormitory:'雪梨镇旧湖区',controller:'湖区设施管理公司',destination:'河湾社区中心',officerSurname:'walker',officerGiven:'lucy',records:'招聘广告'});
 assert.equal(unlockedChapter(s),2);assert.equal(unlockedChapter(hydrate(s)),2);
 const r=submitAnnie(s);assert.equal(r.ok,true);assert.equal(unlockedChapter(r.state),3);
 for(const id of [5,6,7,8,9])assert.equal(annieQuestionVerified(r.state,id),false);
 assert.deepEqual(r.state.annie.draft,s.annie.draft);
});

test('hidden later questions preserve old drafts until all four required reviews are complete',()=>{
 let s=fullEvidence();Object.assign(s.annie.draft,{dormitory:'旧地点推测',officer:'旧警员推测',records:'旧记录推测'});
 s=hydrate(JSON.parse(JSON.stringify(s)));assert.deepEqual(visibleAnnieQuestions(s).map(q=>q.id),[1,2,3,4]);assert.deepEqual(unmappedAnnieDraft(s),[]);
 for(const field of ['dormitory','controller','destination','officerSurname','officerGiven','records'])assert.deepEqual(annieAnswerOptions(s,field),[]);
 Object.assign(s.annie.draft,answers);assert.equal(visibleAnnieQuestions(s).length,4);
 const next=submitAnnie(s).state;assert.equal(visibleAnnieQuestions(next).length,9);assert.equal(next.annie.draft.dormitory,'旧地点推测');
 assert.ok(unmappedAnnieDraft(next).some(([f])=>f==='officer'));
});
test('each required answer, including a missing or incorrect occupation, blocks completion on its own',()=>{
 for(const field of ['surname','company','tenure','occupation']) {
  const s=fullEvidence();Object.assign(s.annie.draft,answers,{[field]:''});const r=submitAnnie(s);
  assert.equal(r.ok,false,field);assert.equal(unlockedChapter(r.state),2);assert.equal(announceChapter(r.state,'chapter-02'),false);
 }
 const s=fullEvidence();Object.assign(s.annie.draft,answers,{occupation:'新闻记者'});const r=submitAnnie(s);
 assert.deepEqual(r.errors,[4]);assert.equal(r.ok,false);assert.equal(unlockedChapter(r.state),2);
});
test('old three-answer saves return to chapter two with earned reviews and drafts intact',()=>{
 const old=third();delete old.annie.reviews[4];old.annie.draft.occupation='以前的职业推测';old.annie.draft.dormitory='留给后续章节的记录';old.casebookChapter=3;
 old.chapterMail={'chapter-02':{announced:true,read:false}};
 const saved=hydrate(JSON.parse(JSON.stringify(old)));
 assert.equal(unlockedChapter(saved),2);assert.equal(saved.casebookChapter,2);assert.deepEqual(Object.keys(saved.annie.reviews),['1','2','3']);
 assert.equal(saved.chapterMail['chapter-02'],undefined);assert.equal(saved.annie.draft.occupation,'以前的职业推测');assert.equal(saved.annie.draft.dormitory,'留给后续章节的记录');
 assert.deepEqual(saved.read,old.read);assert.equal(submitAnnie(saved).ok,false);
 saved.annie.draft.occupation=answers.occupation;const r=submitAnnie(saved);assert.equal(r.ok,true);assert.equal(unlockedChapter(r.state),3);
});
test('old saves that already earned all four reviews retain chapter three and its announcement',()=>{
 const old=third();old.casebookChapter=3;announceChapter(old,'chapter-02');old.chapterMail['chapter-02'].read=true;
 const saved=hydrate(JSON.parse(JSON.stringify(old)));assert.equal(unlockedChapter(saved),3);assert.equal(saved.casebookChapter,3);
 assert.deepEqual(saved.chapterMail,old.chapterMail);assert.equal(announceChapter(saved,'chapter-02'),false);
});

test('the existing Bluebird directory bridges the Oak Street interview to Annie question four',()=>{
 const directory=BY_ID.directory;
 assert.equal(directory.title.zh,'桦树街和橡树街商户目录');
 assert.equal(directory.title.en,'Birch Street and Oak Street Business Directory');
 assert.equal(directory.contentId,'P0-SHOP-01');assert.equal(directory.file,'birch-street-autumn-2023.html');
 const zh=directory.paragraphs.zh,en=directory.paragraphs.en;
 assert.equal(zh.slice(2,6).length,4);for(const shop of ['青鸟照相馆','Maggie’s Diner','阿尔自行车修理','Second Turn Books'])assert.ok(zh.slice(2,6).some(p=>p.includes(shop)));
 const oakZh=zh.slice(zh.indexOf('橡树街商家')+1,-1),oakEn=en.slice(en.indexOf('Oak Street')+1,-1);
 assert.equal(oakZh.length,6);assert.equal(oakEn.length,6);assert.equal(oakZh.filter(p=>/20\d\d年(?:停业|关闭)/.test(p)).length,3);assert.equal(oakEn.filter(p=>/Closed in 20\d\d/.test(p)).length,3);
 assert.match(oakZh[0],/经营者：安妮·沃克/);assert.match(oakEn[0],/Owner: Annie Walker/);
 assert.ok(search(first(),'青鸟照相馆').some(d=>d.id==='directory'));assert.deepEqual(search(first(),'沃克面包店'),[]);assert.deepEqual(search(first(),'橡树街'),[]);
 let s=openDocument(openDocument(evidence(),'NEWS-024'),'directory');Object.assign(s.annie.draft,answers);
 assert.equal(submitAnnie(s).errors.includes(4),false);assert.ok(annieAnswerOptions(s,'occupation').some(o=>o.id==='面包店经营者'));
 assert.deepEqual(search(s,'沃克面包店').map(d=>d.id),['NEWS-034']);assert.deepEqual(search(s,'Walker Bakery').map(d=>d.id),['NEWS-034']);
 s=openDocument(s,'NEWS-034');const reviewed=submitAnnie(s).state;assert.equal(annieQuestionVerified(reviewed,4),true);assert.equal(unlockedChapter(reviewed),3);
});

test('Annie full-name variants find NEWS-004 only after its existing discovery gate',()=>{
 const names=['安妮沃克','安妮 沃克','安妮·沃克','Annie Walker'];
 for(const s of [first(),verified(),second(),openDocument(second(),'NEWS-007')])for(const name of names)assert.ok(!search(s,name).some(d=>d.id==='NEWS-004'),name);
 const s=evidence();assert.equal(canRead(s,'NEWS-004'),true);
 for(const name of names){const result=search(s,name).find(d=>d.id==='NEWS-004');assert.ok(result,name);assert.equal(result.title.zh,'小镇录像竟牵出四年前的失踪案！');assert.equal(openDocument(s,result.id).doc,'NEWS-004');}
 for(const term of ['记忆星期日','Memory Sunday','安妮沃克 录像','Annie Walker video'])assert.ok(search(s,term).some(d=>d.id==='NEWS-004'),term);
 const saved=hydrate(JSON.parse(JSON.stringify(s)));for(const name of names)assert.ok(search(saved,name).some(d=>d.id==='NEWS-004'),name);
});
