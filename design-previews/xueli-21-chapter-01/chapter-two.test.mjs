import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BY_ID,DOCUMENTS,ASSETS,ENDING} from './chapter-data.js';
import {CHAPTER_TWO_DOCUMENTS} from './chapter-two-data.js';
import {OLD_LAKE_BOOKMARKS} from './local-bookmarks.js';
import {fresh,openDocument,search,canRead,sourceUnlocked,fileDocuments,hydrate,submitChoices} from './chapter-model.js';
import {ANNIE_QUESTIONS,visibleAnnieQuestions,annieNameOptions,annieAnswerOptions,annieChoiceId,unmappedAnnieDraft,submitAnnie,annieQuestionVerified,annieComplete,unlockedChapter} from './annie-model.js';
import {announceChapter} from './chapter-mail.js';
const first=()=>openDocument(fresh(),'note');
const second=()=>submitChoices({...first(),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
const evidence=()=>['NEWS-007','NEWS-017','NEWS-018'].reduce((s,id)=>openDocument(s,id),second());
const answers={surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年'};
test('core Chinese body text exactly matches the confirmed PDF extraction, including revised differences',()=>{
 const approved=JSON.parse(readFileSync(new URL('handoff/chapter-02/approved-core.zh.json',import.meta.url)));
 for(const [id,paragraphs] of Object.entries(approved)) assert.deepEqual(BY_ID[id].paragraphs.zh,paragraphs,id);
 assert.match(BY_ID['NEWS-018'].paragraphs.zh.join(''),/但还是每个星期日都到我家来吃晚饭/);
 assert.match(BY_ID['NEWS-024'].paragraphs.zh.at(-1),/她终于正经一次/);
 assert.match(BY_ID['NEWS-034'].paragraphs.zh.at(-1),/留下许多留言卡片/);
 assert.doesNotMatch(JSON.stringify(BY_ID['NEWS-034']),/安妮|Annie/);
 assert.match(BY_ID['NEWS-004'].paragraphs.zh.join(''),/好像就是/);
 assert.doesNotMatch(JSON.stringify(CHAPTER_TWO_DOCUMENTS),/NULL|诺拉|Nora|马修|Matthew/);
 for(const doc of CHAPTER_TWO_DOCUMENTS)assert.equal(doc.paragraphs.zh.length,doc.paragraphs.en.length,doc.id);
 assert.ok(BY_ID['NEWS-007'].paragraphs.zh.join('').includes(BY_ID['NEWS-017'].author.zh));
});
test('bookmarks are local metadata, not searchable documents, and reveal no full missing-person name',()=>{
 assert.equal(OLD_LAKE_BOOKMARKS.sourceType,'local_file');
 assert.equal(BY_ID[OLD_LAKE_BOOKMARKS.id],undefined);
 assert.doesNotMatch(JSON.stringify(OLD_LAKE_BOOKMARKS),/露西|Lucy|NULL|Nora|诺拉/);
 assert.deepEqual(OLD_LAKE_BOOKMARKS.links.map(d=>d.id),['NEWS-007','NEWS-017','NEWS-018']);
 for(const link of OLD_LAKE_BOOKMARKS.links){assert.equal(canRead(first(),link.id),false);assert.equal(openDocument(first(),link.id).doc,'note');assert.equal(canRead(second(),link.id),true);}
 assert.deepEqual(search(second(),'Favorites/old-lake-district.html'),[]);
});
test('chapter lock applies to names, filenames, body words, years and direct opens',()=>{
 for(const query of ['露西·沃克','Lucy Walker','1996','2007','记忆星期日','NEWS-007','news-018.html','起薪每月2500美元']) {
  assert.ok(!search(first(),query).some(d=>d.chapter===2),query);
  assert.ok(search(second(),query).some(d=>d.chapter===2),query);
 }
 for(const doc of CHAPTER_TWO_DOCUMENTS){assert.equal(openDocument(first(),doc.id).doc,'note');assert.equal(canRead(first(),doc.id),false);assert.equal(canRead(second(),doc.id),true);}
 const spoof=hydrate({...first(),doc:'NEWS-018',read:['note','NEWS-018'],app:'browser',casebookChapter:2,unlockedChapter:8});
 assert.equal(spoof.doc,null);assert.deepEqual(spoof.read,['note']);assert.equal(spoof.casebookChapter,1);assert.equal(unlockedChapter(spoof),1);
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
 assert.doesNotMatch(JSON.stringify([DOCUMENTS,ASSETS,ENDING]),/照片背面|photo-back|stillwater_anniversary_back_scan|Nora Bell/);
 const old={...second(),app:'files',doc:'back',read:['note','back'],folder:'scan',noteSource:'back',noteDraft:'obsolete source',clippings:[{text:'obsolete',source:'back'},{text:'keep this',source:'note'}],scroll:{back:80,note:15}};
 const s=hydrate(old);assert.equal(s.completed,true);assert.equal(s.doc,null);assert.equal(s.folder,'');assert.deepEqual(s.read,['note']);assert.equal(s.noteSource,null);assert.equal(s.noteDraft,'');assert.deepEqual(s.clippings,[{text:'keep this',source:'note'}]);assert.deepEqual(s.scroll,{note:15});
});
test('the Annie design retains eleven slots and renders only questions one to nine',()=>{
 assert.equal(ANNIE_QUESTIONS.length,11);assert.deepEqual(visibleAnnieQuestions(first()),[]);
 assert.deepEqual(visibleAnnieQuestions(second()).map(q=>q.id),[1,2,3,4,5,6,7,8,9]);
 assert.deepEqual(annieNameOptions(fresh(),'given'),[]);
 assert.ok(!annieNameOptions(first(),'given').some(o=>o.id==='lucy'));
 assert.ok(annieNameOptions(evidence(),'given').some(o=>o.id==='lucy'));
});
test('correct drafts and forged verification flags never unlock chapter three without a formal review',()=>{
 const s=evidence();s.annie.draft={...s.annie.draft,...answers};
 assert.equal(annieComplete(s),false);assert.equal(unlockedChapter(s),2);
 const restored=hydrate({...s,annie:{...s.annie,verified:[1,2,3]},unlockedChapter:8});
 assert.equal(annieComplete(restored),false);assert.equal(unlockedChapter(restored),2);
 assert.deepEqual(restored.annie.draft,s.annie.draft);
 const withoutSources=second();withoutSources.annie.draft={...withoutSources.annie.draft,...answers};
 assert.equal(submitAnnie(withoutSources).ok,false);
});
test('one verified answer sends its milestone but all first three are required to unlock the third chapter',()=>{
 let s=evidence();s.annie.draft.surname='walker';s.annie.draft.given='lucy';
 let r=submitAnnie(s);s=r.state;assert.equal(r.ok,false);assert.equal(unlockedChapter(s),2);assert.equal(annieQuestionVerified(s,1),true);assert.equal(r.milestones.length,1);
 assert.equal(submitAnnie(s).milestones.length,0);
 s.annie.draft.company=answers.company;r=submitAnnie(s);s=r.state;assert.equal(r.ok,false);assert.equal(unlockedChapter(s),2);
 s.annie.draft.tenure=answers.tenure;r=submitAnnie(s);s=r.state;assert.equal(r.ok,true);assert.equal(unlockedChapter(s),3);
 assert.ok([4,5,6,7,8,9].every(id=>!annieQuestionVerified(s,id)));
 assert.equal(announceChapter(s,'chapter-02'),true);assert.equal(announceChapter(s,'chapter-02'),false);
 assert.equal(unlockedChapter(hydrate(JSON.parse(JSON.stringify(s)))),3);
});
test('later questions save across chapters and blank or incorrect optional drafts never block progression',()=>{
 let s=evidence();s.annie.draft={...s.annie.draft,...answers,occupation:'面包店经营者',dormitory:'玩家待查记录',controller:'留待以后',destination:'尚无证据',officer:'待查',records:'自己的推测'};
 s=submitAnnie(s).state;assert.equal(unlockedChapter(s),3);assert.equal(annieQuestionVerified(s,4),false);
 const saved=hydrate(JSON.parse(JSON.stringify(s)));assert.deepEqual(saved.annie.draft,s.annie.draft);assert.equal(visibleAnnieQuestions(saved).length,9);
 s=openDocument(openDocument(s,'NEWS-034'),'NEWS-024');s=submitAnnie(s).state;assert.equal(annieQuestionVerified(s,4),true);
 for(const id of [5,6,7,8,9])assert.equal(annieQuestionVerified(s,id),false);
});
test('sixth-chapter and final archives remain inaccessible even after chapter two is verified',()=>{
 const s=evidence();s.annie.draft={...s.annie.draft,...answers};const done=submitAnnie(s).state;
 for(const id of ['NEWS-085','NEWS-102']){assert.equal(BY_ID[id],undefined);assert.equal(canRead(done,id),false);assert.equal(openDocument(done,id).doc,done.doc);assert.deepEqual(search(done,id),[]);}
 assert.equal(sourceUnlocked(done,{id:'NEWS-085',sourceType:'public_web',chapter:6,unlockRule:'always'}),false);
 assert.equal(sourceUnlocked(done,{id:'NEWS-102',sourceType:'public_web',chapter:8,unlockRule:'always'}),false);
 assert.equal(sourceUnlocked(done,{id:'unknown',sourceType:'public_web',unlockRule:'always'}),false);
});

test('all nine Annie questions have selectable fields and both name questions split surname and given name',()=>{
 const s=evidence(),questions=visibleAnnieQuestions(s);
 assert.equal(questions.flatMap(q=>q.fields).length,11);
 assert.deepEqual(questions.find(q=>q.id===8).fields,['officerSurname','officerGiven']);
 assert.ok(questions.flatMap(q=>q.fields).every(f=>Array.isArray(annieAnswerOptions(s,f))));
 assert.deepEqual(annieAnswerOptions(first(),'company'),[]);
 assert.deepEqual(annieAnswerOptions(second(),'company'),[]);
 assert.ok(annieAnswerOptions(s,'company').some(o=>o.id==='湖区设施管理公司'));
 assert.ok(annieAnswerOptions(s,'tenure').some(o=>o.id==='约半年'));
});
test('choice options require encountered evidence and exclude later identities, addresses and records',()=>{
 const s=evidence();assert.ok(!annieAnswerOptions(s,'occupation').some(o=>o.id==='面包店经营者'));
 const more=openDocument(openDocument(s,'NEWS-034'),'NEWS-024');
 assert.ok(annieAnswerOptions(more,'occupation').some(o=>o.id==='面包店经营者'));
 const options=JSON.stringify(visibleAnnieQuestions(more).flatMap(q=>q.fields.flatMap(f=>annieAnswerOptions(more,f))));
 assert.doesNotMatch(options,/马修|Matthew|Nora|诺拉|NULL|人体资源/);
 assert.ok(annieAnswerOptions(s,'officerGiven').some(o=>o.id==='lucy'));
});
test('previous English answers and custom writing are retained without silently selecting a new answer',()=>{
 let s=evidence();s.annie.draft={...s.annie.draft,...answers};s=submitAnnie(s).state;
 Object.assign(s.annie.draft,{company:'Lake District Facilities Management Company',tenure:'about six months',dormitory:'旧版待查记录',officer:'此前写下的推测'});
 const before=JSON.stringify(s.annie),r=hydrate(JSON.parse(JSON.stringify(s)));
 assert.equal(annieChoiceId(r,'company'),'湖区设施管理公司');assert.equal(annieChoiceId(r,'tenure'),'约半年');
 assert.equal(annieChoiceId(r,'dormitory'),'');
 assert.ok(unmappedAnnieDraft(r).some(([field,value])=>field==='dormitory'&&value==='旧版待查记录'));
 assert.ok(unmappedAnnieDraft(r).some(([field,value])=>field==='officer'&&value==='此前写下的推测'));
 assert.equal(JSON.stringify(s.annie),before);assert.equal(unlockedChapter(r),3);
 assert.equal(r.annie.draft.company,'Lake District Facilities Management Company');assert.equal(r.annie.draft.tenure,'about six months');
});
test('choosing dropdown answers saves a draft but only submitting the first three can unlock chapter three',()=>{
 let s=evidence();Object.assign(s.annie.draft,answers,{dormitory:'雪梨镇旧湖区',controller:'湖区设施管理公司',destination:'河湾社区中心',officerSurname:'walker',officerGiven:'lucy',records:'招聘广告'});
 assert.equal(unlockedChapter(s),2);assert.equal(unlockedChapter(hydrate(s)),2);
 const r=submitAnnie(s);assert.equal(r.ok,true);assert.equal(unlockedChapter(r.state),3);
 for(const id of [5,6,7,8,9])assert.equal(annieQuestionVerified(r.state,id),false);
 assert.deepEqual(r.state.annie.draft,s.annie.draft);
});
