import './chapter-eight-copy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {CHAPTER_EIGHT_DOCUMENTS as docs} from './chapter-eight-data.js';
import {CHAPTER_SEVEN_DOCUMENTS} from './chapter-seven-data.js';
import {fresh,search,openDocument,canRead,fileDocuments,publicSearchDocuments,hydrate,availableChapter} from './chapter-model.js';
import {PUBLIC_WEB_DOCUMENTS} from './chapter-data.js';
import {chapterSevenArchiveFixture} from './chapter-seven-fixtures.mjs';
import * as Seven from './chapter-seven-model.js';
import * as Eight from './chapter-eight-model.js';
import {chapterEightNotebookView,chapterEightResultsView} from './chapter-eight-view.js';
import {chapterEightChatBatchAllowed,rewindChapterEightChat} from './chapter-eight-chat.js';
import {chapterVerified,announceChapter,restoreChapterMail} from './chapter-mail.js';
import {chapterEightFixture,chapterEightQueries,chapterEightLetterFixture,readChapterEightQuery,chapterEightFixtureTime as at} from './chapter-eight-fixtures.mjs';
const restore=s=>hydrate(JSON.parse(JSON.stringify(s)));
const ids=(s,q)=>search(s,q).map(doc=>doc.id);
const view=(state,lang='zh')=>chapterEightNotebookView({state,t:(zh,en)=>lang==='en'?en:zh,local:v=>v[lang],escape:v=>v});
const finished=()=>Eight.finishChapterEightLetter(chapterEightLetterFixture(),{visible:true,atEnd:true});
test('all fourteen exact approved Chinese records and paired English paragraphs are preserved',()=>{
 const approved=JSON.parse(readFileSync(new URL('handoff/chapter-08/approved-copy.zh.json',import.meta.url)));
 assert.equal(docs.length,14);assert.equal(approved.length,14);
 docs.forEach((doc,i)=>{
  assert.equal(doc.title.zh,approved[i].title);assert.deepEqual(doc.paragraphs.zh,approved[i].paragraphs);
  assert.equal(doc.paragraphs.zh.length,doc.paragraphs.en.length);assert.ok(doc.paragraphs.en.every(Boolean));
  assert.ok(!PUBLIC_WEB_DOCUMENTS.some(source=>source.id===doc.id));
  assert.equal(doc.sourceType,doc.id===Eight.CHAPTER_EIGHT_LETTER?'private_message':'internal_archive');
 });
 const combined=docs.map(doc=>doc.paragraphs.zh.join('\n')).join('\n');
 assert.doesNotMatch(combined,/相机袋|旧存储卡|VT-107-LINK|VT-107-A|海伦|Codex/);
 assert.match(docs[2].paragraphs.zh.join('\n'),/关联检索：安妮·沃克 AW-0722；维拉·陈 VC-0916/);
 assert.equal(docs.at(-1).origin.zh,'？？？');
});
test('only genuine chapter-seven recovery enters eight, without resetting previous progress or the deadline',()=>{
 const before=chapterSevenArchiveFixture();assert.equal(Eight.enterChapterEight(before),before);const initial=fresh();assert.equal(Eight.enterChapterEight(initial),initial);
 const state=chapterEightFixture();assert.equal(availableChapter(state),8);assert.equal(state.casebookChapter,8);assert.equal(state.app,'desktop');
 assert.deepEqual(state.annie,before.annie);assert.deepEqual(state.nora,before.nora);assert.deepEqual(state.chapterSix,before.chapterSix);
 assert.equal(state.chapterSeven.deadlineAt,before.chapterSeven.deadlineAt);assert.equal(Eight.enterChapterEight(state),state);
 const saved=restore(state);assert.equal(saved.chapterEight.enteredAt,at);assert.equal(saved.chapterSeven.resolution,'recovered');
});
test('chapter-eight search excludes every earlier chapter and bare nouns, names, IDs and numbers',()=>{
 const state=chapterEightFixture();assert.deepEqual(publicSearchDocuments(state),[]);
 for(const query of ['位铁','Vitie','王楚人','Annie','Walker','维拉·陈','静水旅馆','Black Pine','黑松','2007','VT-107','VT-4-OBS','PD-1018','SYS-1022','CH8-VT-107','http://laowang.blog.test/'])assert.deepEqual(ids(state,query),[],query);
 assert.equal(openDocument(state,'CH8-VT-107'),state);
 assert.deepEqual(ids(chapterSevenArchiveFixture(),'王楚人 VT-107'),[]);
});
test('every actual search-and-open advances only its own earned link and survives reversed read-order saves',()=>{
 let state=chapterEightFixture();
 for(const [query,id]of chapterEightQueries){
  assert.equal(view(state),'');assert.equal(canRead(state,id),false);
  assert.deepEqual(ids(state,query),[id],query);
  const count=state.chapterEight.searchCount;state=Eight.recordChapterEightSearch(state,query);
  assert.equal(state.chapterEight.searchCount,count+1);assert.equal(canRead(state,id),true);
  assert.equal(state.read.includes(id),false);state=openDocument(state,id);assert.equal(state.doc,id);
  state=restore({...state,read:[...state.read].reverse()});assert.ok(state.read.includes(id));assert.equal(view(state),'');
 }
 assert.equal(state.chapterEight.discovered.length,14);assert.equal(state.chapterEight.letterRead,false);
});
test('full names, given names and surnames work in both orders, with case and punctuation tolerance',()=>{
 const state=chapterEightLetterFixture();
 for(const doc of docs)for(const alias of doc.subjectAliases){
  for(const code of doc.searchCodes)for(const query of [`${alias} ${code}`,`${code} ${alias}`,`${code.toLowerCase().replaceAll('-','_')}${alias}`,`${alias}${code.toLowerCase().replaceAll('-',' ')}`]){
   assert.deepEqual(ids(state,query),[doc.id],query);
  }
 }
 for(const query of ['王楚人 VT-107-A','Wang VT-107-LINK','王楚人 VT-10','王楚人 VT-1079','unknown VT-107'])assert.deepEqual(ids(state,query),[],query);
});
test('the four observation records remain separate, with separate torture copy and PD fragments',()=>{
 const state=chapterEightLetterFixture(),observations=docs.filter(doc=>doc.code==='VT-4-OBS');assert.equal(observations.length,4);
 assert.equal(new Set(observations.map(doc=>doc.paragraphs.zh.join('\n'))).size,4);
 observations.forEach((doc,i)=>assert.match(doc.paragraphs.zh.join('\n'),new RegExp(['PD-1XXX','PD-X0XX','PD-XX1X','PD-XXX8'][i])));
 assert.deepEqual(ids(state,'VT-4-OBS'),[]);
 let incomplete=chapterEightFixture();for(const [q,id]of chapterEightQueries.slice(0,9))incomplete=readChapterEightQuery(incomplete,q,id);
 assert.deepEqual(ids(incomplete,'王楚人 PD-1018'),[]);
});
test('Important files supplies every approved chapter-seven archive without leaking the final letter',()=>{
 const state=chapterEightFixture(),files=fileDocuments(state),important=files.filter(doc=>doc.folderId==='important');
 assert.equal(files[0].folderId,'important');assert.deepEqual(important.map(doc=>doc.id),CHAPTER_SEVEN_DOCUMENTS.filter(doc=>doc.id!=='CH7-URGENT').map(doc=>doc.id));
 for(const doc of important){assert.equal(openDocument(state,doc.id,'files').doc,doc.id);assert.equal(openDocument(state,doc.id,'files').app,'files');}
 assert.equal(fileDocuments(chapterEightLetterFixture()).filter(doc=>doc.chapter===8).length,13);assert.ok(!fileDocuments(chapterEightLetterFixture()).some(doc=>doc.id===Eight.CHAPTER_EIGHT_LETTER));
 assert.deepEqual(ids(state,'王楚人 VT-017'),['CH8-VT-107']);assert.deepEqual(ids(state,'VT-017'),[]);
});
test('chapter-eight folders contain only actually opened records, preserving source type and saved file-reader positions',()=>{
 let state=chapterEightFixture();assert.ok(!fileDocuments(state).some(doc=>doc.chapter===8));
 state=Eight.recordChapterEightSearch(state,'王楚人 VT-107');assert.ok(!fileDocuments(state).some(doc=>doc.chapter===8));
 state=openDocument(state,'CH8-VT-107');let records=fileDocuments(state).filter(doc=>doc.chapter===8);assert.deepEqual(records.map(doc=>doc.id),['CH8-VT-107']);assert.equal(records[0].folderId,'internal-archive');assert.equal(records[0].sourceType,'internal_archive');
 state={...state,folder:'internal-archive'};state=openDocument(state,'CH8-VT-107','files');assert.equal(state.app,'files');assert.equal(state.doc,'CH8-VT-107');
 state.appViews.files.scroll['doc:CH8-VT-107']=287;state=restore(state);assert.equal(state.folder,'internal-archive');assert.equal(state.app,'files');assert.equal(state.doc,'CH8-VT-107');assert.equal(state.appViews.files.scroll['doc:CH8-VT-107'],287);assert.equal(state.chapterEight.searchCount,1);
 assert.equal(fileDocuments(state)[0].folderId,'important');assert.ok(!PUBLIC_WEB_DOCUMENTS.some(doc=>doc.id==='CH8-VT-107'));assert.equal(view(state),'');
});
test('the final letter enters Private letters only after its final paragraph is read and can then be reread from Files',()=>{
 let state=chapterEightLetterFixture();assert.ok(!fileDocuments(state).some(doc=>doc.id===Eight.CHAPTER_EIGHT_LETTER||doc.folderId==='private-letters'));
 state=Eight.finishChapterEightLetter(state,{visible:true,atEnd:true});const letter=fileDocuments(state).find(doc=>doc.id===Eight.CHAPTER_EIGHT_LETTER);assert.ok(letter);assert.equal(letter.folderId,'private-letters');assert.equal(letter.sourceType,'private_message');assert.equal(letter.origin.zh,'？？？');
 state=Eight.toggleChapterEightIdentity(state,'annie');state={...state,folder:'private-letters'};state=openDocument(state,Eight.CHAPTER_EIGHT_LETTER,'files');state=restore(state);
 assert.equal(state.app,'files');assert.equal(state.folder,'private-letters');assert.equal(state.doc,Eight.CHAPTER_EIGHT_LETTER);assert.deepEqual(state.chapterEight.selection,['annie']);assert.equal(fileDocuments(state).filter(doc=>doc.chapter===8).length,14);
});
test('search results and an opened letter reveal no identity question until its visible last paragraph',()=>{
 let state=chapterEightLetterFixture();assert.equal(view(state),'');assert.equal(view(state,'en'),'');
 const markup=chapterEightResultsView({state:{...state,query:'王楚人 SYS-1022'},results:[docs.at(-1)],t:(zh)=>zh,local:v=>v.zh,escape:v=>v});
 assert.doesNotMatch(markup,/如果你能看到|安妮|维拉|诺拉|马修|<p>.*?/);assert.match(markup,/给你的一封信/);
 for(const [visible,atEnd]of [[false,false],[false,true],[true,false]])assert.equal(Eight.finishChapterEightLetter(state,{visible,atEnd}),state);
 assert.equal(Eight.finishChapterEightLetter({...state,workspace:'chat'},{visible:true,atEnd:true}).chapterEight.letterRead,false);
 state=Eight.finishChapterEightLetter(state,{visible:true,atEnd:true});assert.equal(state.notebookOpen,true);assert.equal(state.casebookChapter,8);
 assert.match(view(state),/？？？的真实身份究竟是谁？/);assert.match(view(state,'en'),/Who is \?\?\? really/);assert.equal((view(state).match(/type="checkbox"/g)||[]).length,5);assert.doesNotMatch(view(state),/多选|multiple.choice/i);
 assert.equal(Eight.finishChapterEightLetter(state,{visible:true,atEnd:true}),state);assert.equal(restore(state).chapterEight.letterRead,true);
});
test('all 31 nonempty identity combinations have the exact ending, and zero cannot submit',()=>{
 const initial=finished();assert.equal(Eight.confirmChapterEightIdentity(initial,at),initial);
 for(let mask=1;mask<32;mask++){
  let state=initial;Eight.CHAPTER_EIGHT_IDENTITIES.forEach((person,i)=>{if(mask&(1<<i))state=Eight.toggleChapterEightIdentity(state,person.id);});
  assert.equal(state.chapterEight.selection.length,mask.toString(2).replaceAll('0','').length);
  state=Eight.confirmChapterEightIdentity(state,at);assert.equal(state.chapterEight.decision,mask===31?'true':'bad2');
  assert.equal(state.workspace,'chat');assert.equal(state.notebookOpen,false);assert.equal(Eight.confirmChapterEightIdentity(state,at+1),state);
  assert.equal(Eight.toggleChapterEightIdentity(state,'annie'),state);assert.equal(restore(state).chapterEight.decision,state.chapterEight.decision);
 }
 let toggled=Eight.toggleChapterEightIdentity(Eight.toggleChapterEightIdentity(initial,'annie'),'nora');
 assert.deepEqual(toggled.chapterEight.selection,['annie','nora']);toggled=Eight.toggleChapterEightIdentity(toggled,'annie');assert.deepEqual(toggled.chapterEight.selection,['nora']);
});
test('bad ending dialogue, disconnect, black screen and explicit retry preserve evidence and selections',()=>{
 let state=Eight.confirmChapterEightIdentity(Eight.toggleChapterEightIdentity(finished(),'annie'),at);assert.equal(state.chapterEight.endingPhase,'messages');
 assert.equal(Eight.returnChapterEightIdentity(state),state);state=Eight.finishChapterEightMessages(state,at+1);assert.equal(state.chapterEight.endingPhase,'cut');
 assert.equal(Eight.finishChapterEightCut(state,at+800),state);state=Eight.finishChapterEightCut(state,at+801);assert.equal(state.chapterEight.endingPhase,'done');
 const reads=[...state.read];state=restore(state);state=Eight.returnChapterEightIdentity(state);assert.equal(state.chapterEight.decision,null);assert.equal(state.notebookOpen,true);assert.equal(state.doc,Eight.CHAPTER_EIGHT_LETTER);assert.deepEqual(state.read,reads);assert.deepEqual(state.chapterEight.selection,['annie']);assert.equal(state.chapterEight.attempts,1);
 for(const person of Eight.CHAPTER_EIGHT_IDENTITIES.slice(1))state=Eight.toggleChapterEightIdentity(state,person.id);
 state=Eight.confirmChapterEightIdentity(state,at+1000);state=Eight.finishChapterEightMessages(state,at+1001);assert.equal(state.chapterEight.decision,'true');assert.equal(state.chapterEight.endingPhase,'done');assert.equal(Eight.returnChapterEightIdentity(state),state);
});
test('Bad End 1 returns to the invitation checkpoint with saved time and no repeated voice',()=>{
 let state=chapterSevenArchiveFixture();state=Seven.finishChapterSevenArchive(state,{visible:true,atEnd:true});state.doc=null;
 state=Seven.finishChapterSevenInvitationVoice(Seven.claimChapterSevenInvitationVoice(state));
 const joinedAt=state.chapterSeven.startedAt+600000;state=Seven.acceptChapterSevenInvitation(state,joinedAt);assert.equal(state.chapterSeven.invitation.returnRemaining,600000);
 state=Seven.returnChapterSevenInvitation(restore(state),joinedAt+3600000);assert.equal(state.chapterSeven.resolution,'controlled');assert.equal(Seven.chapterSevenRemaining(state,joinedAt+3600000),600000);assert.equal(state.chapterSeven.invitation.voiceFinished,true);assert.equal(Seven.claimChapterSevenInvitationVoice(state),state);
 assert.equal(Seven.recoverChapterSevenControl(state,joinedAt+3600000),state);
});
test('only the first direct canonical full-name success earns praise; ordinary tutorial never follows it',()=>{
 let state=chapterEightFixture();state.searches=['位铁','王楚人'];state=Eight.recordChapterEightSearch(state,'王楚人 VT-107');assert.equal(state.chapterEight.guidance,'praise');
 assert.equal(chapterVerified(state,'chapter-08-praise'),true);assert.equal(chapterVerified(state,'chapter-08-tutorial'),false);
 assert.equal(announceChapter(state,'chapter-08-praise'),true);assert.equal(announceChapter(state,'chapter-08-praise'),false);
 state=restore(state);assert.equal(announceChapter(state,'chapter-08-praise'),false);
 state=restore(Eight.recordChapterEightSearch(state,'位铁'));assert.equal(state.chapterEight.guidance,'praise');assert.equal(chapterVerified(state,'chapter-08-tutorial'),false);assert.equal(announceChapter(state,'chapter-08-praise'),false);
 for(const query of ['位铁','Vitie','王楚人','Wang VT-107','王楚人 VT-017']){
  const first=Eight.recordChapterEightSearch(chapterEightFixture(),query),next=Eight.recordChapterEightSearch(first,'王楚人 VT-107');assert.equal(next.chapterEight.guidance,'tutorial',query);
 }
 assert.equal(Eight.recordChapterEightSearch(chapterEightFixture(),'vt107 Churen Wang').chapterEight.guidance,'praise');
 assert.deepEqual(restoreChapterMail({'chapter-08-praise':{announced:true}},fresh()),{});
});
test('chat batch gating and retry remove only Bad End 2 while retaining other received messages and drafts',()=>{
 const record={messages:[{id:'m1',key:'xueli.chapter-08-praise.0',conversation:'wcr_new'},{id:'m2',key:'xueli.chapter-08-bad2.0',conversation:'wcr_new'}],counter:2,story:{delivered:['xueli.chapter-08-praise','xueli.chapter-08-bad2'],opening:{queue:['xueli.chapter-08-bad2','xueli.chapter-05']}},ui:{drafts:{gg:'hi'},unread:{wcr_new:1}}};
 const next=rewindChapterEightChat(record);assert.equal(record.messages.length,2);assert.deepEqual(next.messages,[record.messages[0]]);assert.deepEqual(next.ui.drafts,record.ui.drafts);assert.equal(next.counter,2);assert.deepEqual(next.story.delivered,['xueli.chapter-08-praise']);assert.deepEqual(next.story.opening.queue,['xueli.chapter-05']);
 const state=Eight.confirmChapterEightIdentity(Eight.toggleChapterEightIdentity(finished(),'annie'),at);assert.equal(chapterEightChatBatchAllowed(state,'xueli.chapter-08-praise'),false);assert.equal(chapterEightChatBatchAllowed(state,'xueli.chapter-08-bad2'),true);
});
test('all exact ending and hidden dialogue lines use the existing message queue once across reloads',()=>{
 const context=vm.createContext({});for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','chapter-eight-copy.js','messenger-story.js'])vm.runInContext(readFileSync(new URL(file,import.meta.url),'utf8'),context);
 const M=context.StillwaterChatModel;
 for(const [name,property,count]of [['tutorial','tutorial',9],['praise','praise',8],['true','trueEnding',4],['bad2','badEnding',18]]){
  const id='xueli.chapter-08-'+name,batch=context.StillwaterStoryData.batches[id];assert.equal(batch.keys.length,count);assert.deepEqual(Array.from(batch.keys,key=>context.StillwaterStoryData.messages[key].text[0]),globalThis.SnowleyChapterEightCopy[property].zh);
  let state=M.fresh();M.deliver(state,id);for(let i=0;i<1200;i++)M.advance(state,100,{chatActive:true});assert.ok(state.story.delivered.includes(id));assert.equal(state.messages.filter(m=>m.key?.startsWith(id+'.')).length,count);
  state=M.hydrate(JSON.parse(JSON.stringify(state)));M.deliver(state,id);for(let i=0;i<1200;i++)M.advance(state,100,{chatActive:true});assert.equal(state.messages.filter(m=>m.key?.startsWith(id+'.')).length,count);
 }
});
