import test from 'node:test';
import assert from 'node:assert/strict';
import {BY_ID,DOCUMENTS,PUBLIC_WEB_DOCUMENTS,PRIVATE_DOCUMENTS,RETIRED_SOURCES} from './chapter-data.js';
import {fresh,openDocument,search,canRead,sourceUnlocked,fileDocuments,hydrate,submitChoices} from './chapter-model.js';
const ready=()=>openDocument(fresh(),'note');
const queries=['王楚人','Wang Churen','W.C.','photo-notes.txt','王楚人 日记','wcr-diary-2023-10-03.txt','June_Ward_reply_2023-10-15.eml'];
test('A/D: public registry never indexes local names, filenames or local private email',()=>{
 assert.deepEqual(PUBLIC_WEB_DOCUMENTS.filter(d=>d.chapter===1).map(d=>d.id).sort(),['directory','letter','profile','weekly']);
 assert.equal(PUBLIC_WEB_DOCUMENTS.filter(d=>d.chapter===2).length,8);
 assert.deepEqual(PRIVATE_DOCUMENTS.filter(d=>d.chapter<6).map(d=>d.id).sort(),['diary','local-investigation-note','note','reply']);
 for(const state of [fresh(),ready(),{...ready(),read:['note','diary','weekly','reply'],completed:true}])
  for(const q of queries) assert.deepEqual(search(state,q),[],q);
 for(const doc of DOCUMENTS) assert.ok(doc.sourceType && doc.entryPoint && doc.folderId && doc.unlockRule);
 assert.equal(BY_ID.reply.sourceType,'local_file');assert.equal(BY_ID.reply.entryPoint,'mail');assert.equal(BY_ID.back,undefined);
});
test('B: diary remains discoverable in personal files without first being read or searched',()=>{
 const s=ready(); assert.ok(!s.read.includes('diary'));
 assert.ok(fileDocuments(s).some(d=>d.id==='diary'&&d.folderId==='personal'));
 const read=openDocument(s,'diary');assert.equal(read.app,'files');assert.equal(read.doc,'diary');
 assert.ok(BY_ID.diary.paragraphs.zh.join(' ').includes('相机包'));
 assert.deepEqual(search(read,'相机包'),[]);
});
test('C/E: local notes unlock public news, preserving both origins through repeated navigation',()=>{
 const note=ready();assert.equal(note.app,'files');assert.deepEqual(search(fresh(),'静水旅馆'),[]);
 assert.ok(search(note,'静水旅馆').some(d=>d.id==='weekly'));
 const web=openDocument(note,'weekly');assert.equal(web.app,'browser');
 const local=openDocument(web,'diary');assert.equal(local.app,'files');
 assert.equal(BY_ID.diary.sourceType,'local_file');assert.ok(search(local,'青鸟照相馆').every(d=>d.sourceType==='public_web'));
 assert.ok(!fileDocuments(note).some(d=>d.id==='profile'));
 assert.ok(fileDocuments(web).some(d=>d.id==='weekly'));
});
test('F: removed sources, future human-resource archive and undeclared gates fail closed',()=>{
 for(const s of [fresh(),ready(),{...ready(),completed:true}]) {
  for(const q of ['人体资源档案','human resource archive','Nora Bell','stillwater_anniversary_back_scan.png']) assert.deepEqual(search(s,q),[]);
  assert.equal(sourceUnlocked(s,{id:'human-resources',sourceType:'locked',unlockRule:'always'}),false);
  assert.equal(sourceUnlocked(s,{id:'human-resources',sourceType:'public_web',unlockRule:'chapter-08-complete'}),false);
  assert.equal(sourceUnlocked(s,{id:'unknown',unlockRule:'always'}),false);
 }
 assert.equal(canRead(ready(),'back'),false);
 assert.equal(openDocument(ready(),'back').doc,'note');
 assert.equal(canRead({...ready(),completed:true},'back'),false);
});
test('legacy browser/private state is rerouted and old notes, choices and origins survive migration',()=>{
 const old={...ready(),workspace:'computer',app:'browser',doc:'diary',folder:'mail',read:['note','reply','diary'],
  choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'},
  clippings:[{text:'Previously saved private excerpt',source:'reply'},{text:'Diary excerpt',source:'diary'}],
  noteDraft:'Unfinished note',noteSource:'reply',scroll:{diary:125,reply:80}};
 const s=hydrate(JSON.parse(JSON.stringify(old)));
 assert.equal(s.app,'files');assert.equal(s.doc,'diary');assert.equal(s.folder,'mail');
 assert.deepEqual(s.clippings,old.clippings);assert.equal(s.noteDraft,old.noteDraft);assert.equal(s.noteSource,'reply');
 assert.deepEqual(s.choices,old.choices);assert.equal(s.scroll.diary,125);assert.equal(s.scroll.reply,80);
 assert.equal(canRead(s,'reply'),true);
 const result=submitChoices(s);assert.equal(result.ok,true);assert.equal(result.state.completed,true);
});

test('opening Files exposes only existing personal files without reading them or unlocking web sources',()=>{
 const s=fresh(),before=JSON.stringify(s),docs=fileDocuments(s);
 assert.deepEqual(docs.map(d=>d.id).sort(),['diary','note']);
 assert.ok(docs.every(d=>d.folderId==='personal'&&d.sourceType==='local_file'));
 assert.equal(JSON.stringify(s),before);assert.deepEqual(search(s,'静水旅馆'),[]);
 assert.equal(canRead(s,'NEWS-007'),false);assert.equal(canRead(s,'reply'),false);
});
