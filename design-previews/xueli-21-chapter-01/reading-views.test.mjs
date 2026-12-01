import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,hydrate,openDocument,rememberReadingView,readingPosition,switchReadingApp} from './chapter-model.js';

test('browser, files and mail restore independent readers and positions across switches and hydration',()=>{
  let s=openDocument(fresh(),'note');s.folder='personal';s=rememberReadingView(s,120);
  s=openDocument(s,'weekly');s.query='静水旅馆';s.searchShown=true;s=rememberReadingView(s,420);
  s=switchReadingApp(s,'files');assert.equal(s.doc,'note');assert.equal(s.folder,'personal');assert.equal(readingPosition(s),120);
  s=openDocument(s,'diary');s=rememberReadingView(s,240);
  s=openDocument(s,'reply');s=rememberReadingView(s,180);
  const reads=[...s.read];
  s=hydrate(JSON.parse(JSON.stringify({...s,remoteConnected:true,workspace:'chat'})));
  for(const [app,doc,top] of [['browser','weekly',420],['files','diary',240],['mail','reply',180]]) {
    s=switchReadingApp(s,app);assert.equal(s.doc,doc);assert.equal(readingPosition(s),top);
  }
  assert.equal(s.query,'静水旅馆');assert.deepEqual(s.read,reads);
  s=switchReadingApp(s,'desktop');assert.equal(s.doc,null);
  s=switchReadingApp(s,'files');assert.equal(s.doc,'diary');assert.equal(readingPosition(s),240);
});

test('a filed public article stays in Files without replacing the browser copy or its position',()=>{
  let s=openDocument(openDocument(fresh(),'note'),'weekly');s=rememberReadingView(s,430);
  s=openDocument(s,'weekly','files');s=rememberReadingView(s,75);
  assert.equal(s.app,'files');assert.equal(s.doc,'weekly');
  s=hydrate(JSON.parse(JSON.stringify(s)));assert.equal(s.app,'files');assert.equal(readingPosition(s),75);
  s=switchReadingApp(s,'browser');assert.equal(s.doc,'weekly');assert.equal(readingPosition(s),430);
  s=switchReadingApp(s,'files');assert.equal(readingPosition(s),75);
  const privateFile=openDocument(s,'diary','browser');assert.equal(privateFile.app,'files');
});

test('folder lists and search results keep their own positions alongside article positions',()=>{
  let s=switchReadingApp(fresh(),'files');s.folder='personal';s=rememberReadingView(s,54);
  s=openDocument(s,'note');s=rememberReadingView(s,200);
  s={...s,doc:null};assert.equal(readingPosition(s),54);s=rememberReadingView(s);
  s=switchReadingApp(s,'browser');s.query='静水旅馆';s.searchShown=true;s=rememberReadingView(s,81);
  s=openDocument(s,'weekly');s=rememberReadingView(s,360);
  s={...s,doc:null};assert.equal(readingPosition(s),81);s=rememberReadingView(s);
  s=hydrate(JSON.parse(JSON.stringify(s)));assert.equal(readingPosition(s),81);
  s=switchReadingApp(s,'files');assert.equal(s.doc,null);assert.equal(readingPosition(s),54);
});

test('legacy shared readers migrate without changing reads, notes or progress',()=>{
  const old=openDocument(openDocument(fresh(),'note'),'weekly');delete old.appViews;
  Object.assign(old,{scroll:{note:95,weekly:410},query:'静水旅馆',noteDraft:'原摘录',noteSource:'weekly'});
  let s=hydrate(old);assert.equal(readingPosition(s),410);assert.equal(s.appViews.browser.doc,'weekly');
  s=switchReadingApp(s,'files');assert.equal(s.doc,null);
  s=openDocument(s,'note');assert.equal(readingPosition(s),95);
  assert.deepEqual(s.read,old.read);assert.equal(s.noteDraft,old.noteDraft);assert.equal(s.noteSource,old.noteSource);
  const archived=hydrate({...old,app:'files',folder:'weekly'});
  assert.equal(archived.doc,'weekly');assert.equal(readingPosition(archived),410);
});

test('restored inactive readers cannot bypass source boundaries, chapter gates or removed sources',()=>{
  const old=openDocument(fresh(),'note');old.app='desktop';old.doc=null;
  old.appViews={browser:{doc:'diary',scroll:{'doc:diary':80,'doc:NEWS-018':400,'doc:back':40}},files:{doc:'NEWS-018',scroll:{'doc:NEWS-018':400}},mail:{doc:'weekly',scroll:{'doc:weekly':90}}};
  const saved=hydrate(old);
  for(const app of ['browser','files','mail']) {
    const s=switchReadingApp(saved,app);assert.equal(s.doc,null);assert.deepEqual(s.appViews[app].scroll,{});
  }
  assert.deepEqual(saved.read,['note']);
});
