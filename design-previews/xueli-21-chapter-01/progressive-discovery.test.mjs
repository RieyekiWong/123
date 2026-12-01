import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,hydrate,openDocument,search,fileDocuments,canRead,submitChoices,publicSearchDocuments} from './chapter-model.js';
import {INTRO_ID,discoveryStage} from './chapter-access.js';
import {unlockedChapter,visibleAnnieQuestions,submitAnnie} from './annie-model.js';
const reviewed=()=>submitChoices({...openDocument(fresh(),'note'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
const ids=s=>publicSearchDocuments(s).filter(d=>d.chapter===2).map(d=>d.id).sort();
const roundtrip=s=>hydrate(JSON.parse(JSON.stringify(s)));
test('fresh, two correct fields and correct-but-unsubmitted choices cannot unlock the local clue or chapter two',()=>{
 for(const choices of [{surname:'ward',given:'june'},{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}]) {
  const s=roundtrip({...openDocument(fresh(),'note'),choices});
  assert.equal(discoveryStage(s),0);assert.equal(canRead(s,INTRO_ID),false);assert.deepEqual(ids(s),[]);assert.deepEqual(visibleAnnieQuestions(s),[]);
  assert.ok(!fileDocuments(s).some(d=>d.id===INTRO_ID));
 }
});
test('all four stages survive refresh, returning to WeChat and reconnecting without fabricating reads',()=>{
 let s=reviewed();
 for(const [id,stage,expected]of [[null,1,[]],[INTRO_ID,2,['NEWS-007']],['NEWS-007',3,['NEWS-007','NEWS-017','NEWS-018']],['NEWS-018',4,['NEWS-004','NEWS-007','NEWS-011','NEWS-012','NEWS-017','NEWS-018','NEWS-024','NEWS-034']]]) {
  if(id)s=openDocument(s,id);
  assert.equal(discoveryStage(s),stage);assert.deepEqual(ids(s),expected);
  s.query='玩家的搜索';s.searchShown=true;s.workspace='chat';s=roundtrip(s);
  assert.equal(discoveryStage(s),stage);assert.equal(s.query,'玩家的搜索');assert.deepEqual(ids(s),expected);
  s.workspace='computer';s=roundtrip(s);assert.equal(discoveryStage(s),stage);assert.deepEqual(ids(s),expected);
 }
});
test('opening the local clue never supplies a result, search term, web document or notebook route',()=>{
 const s=reviewed();Object.assign(s,{query:'旧缓存',searchShown:true,casebookChapter:1});
 const next=openDocument(s,INTRO_ID);
 assert.equal(next.app,'files');assert.equal(next.doc,INTRO_ID);assert.equal(next.casebookChapter,1);
 assert.equal(next.query,'');assert.equal(next.searchShown,false);assert.deepEqual(search(next,next.query),[]);
 assert.deepEqual(next.read,['note',INTRO_ID]);
});
test('old leaked chapter-two read flags and excerpts are retained offscreen without bypassing rediscovery',()=>{
 const old={...reviewed(),app:'browser',doc:'NEWS-024',casebookChapter:2,read:['note','NEWS-007','NEWS-017','NEWS-018','NEWS-024'],query:'沃克',searchShown:true,
 clippings:[{source:'NEWS-018',text:'旧摘录'}],noteDraft:'未写完的摘录',noteSource:'NEWS-024'};
 delete old.accessRevision;
 let s=roundtrip(old);
 assert.equal(discoveryStage(s),1);assert.equal(s.doc,null);assert.equal(s.casebookChapter,1);assert.equal(s.query,'');assert.equal(s.searchShown,false);
 assert.deepEqual(s.read,['note']);assert.equal(s.deferredRead.length,4);assert.deepEqual(s.clippings,[]);assert.equal(s.deferredClippings[0].text,'旧摘录');assert.equal(s.noteDraft,'');
 s=openDocument(s,INTRO_ID);assert.deepEqual(ids(s),['NEWS-007']);
 assert.equal(s.deferredClippings.length,1);assert.deepEqual(s.read,['note',INTRO_ID]);
 s=openDocument(s,'NEWS-007');assert.equal(discoveryStage(s),3);s=openDocument(s,'NEWS-018');assert.equal(discoveryStage(s),4);
 assert.deepEqual(s.clippings,[{source:'NEWS-018',text:'旧摘录'}]);assert.equal(s.noteDraft,'');
 s=openDocument(s,'NEWS-024');assert.equal(s.noteDraft,'未写完的摘录');assert.equal(s.noteSource,'NEWS-024');
 assert.equal(discoveryStage(roundtrip(s)),4);
});
test('old formal Annie reviews return only with the newly required reads; ordinary drafts never certify themselves',()=>{
 let earned=['NEWS-007','NEWS-017','NEWS-018','NEWS-034','NEWS-024'].reduce((s,id)=>openDocument(s,id),openDocument(reviewed(),INTRO_ID));
 Object.assign(earned.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});
 earned=submitAnnie(earned).state;assert.equal(unlockedChapter(earned),3);
 earned.read=earned.read.filter(id=>id!==INTRO_ID);delete earned.accessRevision;
 let s=roundtrip(earned);assert.equal(unlockedChapter(s),1);assert.equal(Object.keys(s.annie.reviews).length,0);assert.equal(Object.keys(s.deferredAnnieReviews).length,4);
 s=openDocument(s,INTRO_ID);assert.equal(unlockedChapter(s),2);s=openDocument(s,'NEWS-007');s=openDocument(s,'NEWS-018');assert.equal(unlockedChapter(s),2);
 s=openDocument(s,'NEWS-017');assert.equal(unlockedChapter(s),2);s=openDocument(s,'NEWS-024');assert.equal(unlockedChapter(s),2);s=openDocument(s,'NEWS-034');assert.equal(unlockedChapter(s),3);
});
test('restoration ignores malformed deferred metadata while preserving valid first-chapter records',()=>{
 const s=hydrate({...reviewed(),deferredRead:7,deferredClippings:{},deferredNote:'bad',deferredAnnieReviews:0});
 assert.equal(discoveryStage(s),1);assert.deepEqual(s.deferredRead,[]);assert.deepEqual(s.deferredClippings,[]);
});
