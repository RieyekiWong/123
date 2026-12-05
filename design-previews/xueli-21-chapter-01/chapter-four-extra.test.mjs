import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {fresh,openDocument,submitChoices,search,canRead,hydrate} from './chapter-model.js';
import {submitAnnie,annieQuestionVerified,annieAnswerOptions,ANNIE_REQUIRED_IDS} from './annie-model.js';
import {submitNora} from './nora-model.js';
import {BY_ID} from './chapter-data.js';
import {VIETY_QUESTIONS,visibleVietyQuestions,vietyComplete,vietyQuestionVerified,submitViety,advanceVietyGuideClock,vietyGuideReady,VIETY_GUIDE_DELAY} from './viety-model.js';
import {CHAPTER_MAIL,announceChapter,chapterVerified} from './chapter-mail.js';
import {storyImages} from './chapter-images.js';
const text=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const approved=JSON.parse(text('handoff/chapter-04/approved-extra.zh.json'));
const roundtrip=state=>hydrate(JSON.parse(JSON.stringify(state)));
const answers={initiation:'初识礼',recording:'见证录音',archive:'湖区资料保存中心',programme:'新生计划',officerSurname:'reed',officerGiven:'matthew'};
function entered(){
 let s=submitChoices({...openDocument(openDocument(fresh(),'note'),'profile'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
 s=openDocument(s,'local-investigation-note');Object.assign(s.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});s=submitAnnie(s).state;
 Object.assign(s.nora.draft,{employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early',authorSurname:'parker',authorGiven:'noel'});s=submitNora(s).state;
 Object.assign(s,{vietyInstall:{started:true,progress:100,open:false},workspace:'computer',remoteConnected:true});s.viety.launchSeen=true;return s;
}
function messenger(){const context=vm.createContext({});for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','messenger-story.js'])vm.runInContext(text(file),context);return context;}
test('three new articles retain the exact final Markdown wording, dates, sources and original quirks',()=>{
 const raw=text('handoff/chapter-04/author-extra-news-and-dialogue.md');assert.equal(createHash('sha256').update(raw).digest('hex'),approved.sourceSHA256);
 const chunks=raw.trim().split('\n---\n');assert.equal(chunks.length,4);
 for(const [index,id] of ['CH4-14','CH4-15','CH4-16'].entries()){
  const parts=chunks[index].trim().split('\n\n'),title=parts.shift().slice(2),meta=parts.shift();if(index===0)parts.shift();
  const d=BY_ID[id];assert.equal(d.title.zh,title);assert.deepEqual(d.paragraphs.zh,parts.map(p=>p.replaceAll('**','')));assert.deepEqual(d.paragraphs.zh,approved.documents[id].paragraphs);assert.equal(d.paragraphs.zh.length,d.paragraphs.en.length);
  assert.equal(d.sourceType,'public_web');assert.equal(d.chapter,4);assert.equal(d.featured,false);assert.equal(d.publicationType,'independent_news');assert.ok(meta.includes(d.dateLabel.zh));
 }
 assert.match(BY_ID['CH4-14'].paragraphs.zh[5],/离开了酒店。$/);assert.equal(BY_ID['CH4-16'].paragraphs.zh.at(-1),'“难道宗教组织就不能做生意了吗？我们想行善都不可以！”');
 assert.equal(BY_ID['CH4-15'].origin.en,'Snowley Weekly');assert.equal(BY_ID['CH4-16'].paragraphs.zh[3],'湖区设施管理公司78%的投票权由位体教持有。');
});
test('new public reports are searchable by the required topics before any hint or answer and keep the original chain',()=>{
 let s=entered();const find=q=>search(s,q).map(d=>d.id);
 for(const [query,id] of [['新生计划','CH4-14'],['New Life Programme','CH4-14'],['湖区就业援助基金会','CH4-15'],['Lake District Employment Assistance Foundation','CH4-15'],['湖区设施管理公司','CH4-16'],['Lake District Facilities Management Company','CH4-16']])assert.ok(find(query).includes(id),query);
 for(const [q,id] of [['湖区就业援助基金会','CH4-15'],['托马斯·哈德森','CH4-10'],['Thomas Hudson','CH4-11'],['新生计划','CH4-12'],['Paul Miller','CH4-13'],['Daniel Mercer','CH4-10']])assert.ok(find(q).includes(id),q);
 const before=find('湖区设施管理公司');advanceVietyGuideClock(s,1000);advanceVietyGuideClock(s,301000);assert.equal(vietyGuideReady(s),true);assert.deepEqual(find('湖区设施管理公司'),before);
 for(const id of ['CH4-14','CH4-15','CH4-16']){assert.equal(canRead(fresh(),id),false);assert.ok(!search(fresh(),BY_ID[id].title.zh).some(d=>d.id===id));}
 for(const q of ['松林','基金会','设施','托马斯','哈德森','Thomas','Hudson','王楚人','photo-notes.txt','CH4-14','人体资源档案'])assert.deepEqual(find(q),[],q);
});
test('Annie five and six are optional correct-answer reviews with complete choices and survive old saves',()=>{
 let s=entered();assert.deepEqual(ANNIE_REQUIRED_IDS,[1,2,3,4]);assert.equal(annieQuestionVerified(s,5),false);assert.equal(annieQuestionVerified(s,6),false);
 assert.ok(annieAnswerOptions(s,'dormitory').some(o=>o.id==='雪梨镇旧湖区松林路47号'));assert.ok(annieAnswerOptions(s,'controller').some(o=>o.id==='位体教'));
 Object.assign(s.annie.draft,{dormitory:'雪梨镇旧湖区',controller:'湖区设施管理公司'});let result=submitAnnie(s);assert.equal(result.ok,true);assert.deepEqual(result.errors,[5,6]);assert.equal(annieQuestionVerified(result.state,5),false);
 Object.assign(s.annie.draft,{dormitory:'雪梨镇旧湖区松林路47号',controller:'位体教'});result=submitAnnie(s);assert.equal(result.ok,true);s=roundtrip(result.state);assert.equal(annieQuestionVerified(s,5),true);assert.equal(annieQuestionVerified(s,6),true);assert.ok(!s.read.includes('CH4-14'));assert.ok(!s.read.includes('CH4-16'));
 const en=entered();Object.assign(en.annie.draft,{dormitory:'47 Pinewood Road, Old Lake District, Snowley',controller:'Viety Church'});const translated=submitAnnie(en).state;assert.equal(annieQuestionVerified(translated,5),true);assert.equal(annieQuestionVerified(translated,6),true);
});
test('the fifth VIETY question stays absent until the homicide is read and old valid fifth reviews remain valid',()=>{
 let s=entered();Object.assign(s.viety.draft,answers);assert.equal(visibleVietyQuestions(s).length,4);search(s,'Paul Miller');assert.equal(visibleVietyQuestions(s).length,4);
 let result=submitViety(s);assert.deepEqual(result.errors,[]);assert.equal(result.ok,false);assert.equal(vietyQuestionVerified(result.state,5),false);assert.equal(visibleVietyQuestions(roundtrip(result.state)).length,4);
 s=openDocument(result.state,'CH4-13');assert.equal(visibleVietyQuestions(s).length,5);s=submitViety(s).state;assert.equal(vietyComplete(s),true);assert.equal(annieQuestionVerified(s,5),false);assert.equal(annieQuestionVerified(s,6),false);
 const old=entered();old.viety.draft={...answers};old.viety.reviews=Object.fromEntries(VIETY_QUESTIONS.map(q=>[q.id,Object.fromEntries(q.fields.map(f=>[f,answers[f]]))]));const restored=roundtrip(old);assert.equal(vietyComplete(restored),true);assert.equal(visibleVietyQuestions(restored).length,5);assert.ok(!restored.read.includes('CH4-13'));
});
test('the guide is due five minutes after chapter entry, independent of question two, across refresh and workspace switches',()=>{
 let s=entered();const start=10000;assert.equal(VIETY_GUIDE_DELAY,300000);assert.equal(advanceVietyGuideClock(s,start),true);assert.equal(s.viety.enteredAt,start);
 Object.assign(s.viety.draft,{recording:'见证录音'});s=submitViety(s).state;assert.equal(vietyQuestionVerified(s,2),true);assert.equal(vietyGuideReady(s),false);assert.equal(announceChapter(s,'chapter-04-company'),false);
 assert.equal(advanceVietyGuideClock(s,start+299999),false);s=roundtrip(s);assert.equal(s.viety.enteredAt,start);s.workspace='chat';assert.equal(advanceVietyGuideClock(s,start+300000),true);assert.equal(chapterVerified(s,'chapter-04-company'),true);assert.equal(announceChapter(s,'chapter-04-company'),true);assert.equal(announceChapter(s,'chapter-04-company'),false);
 s=roundtrip(s);advanceVietyGuideClock(s,start);assert.equal(vietyGuideReady(s),true);assert.equal(announceChapter(s,'chapter-04-company'),false);
 const unsolved=entered();advanceVietyGuideClock(unsolved,start);advanceVietyGuideClock(unsolved,start+300000);assert.equal(vietyQuestionVerified(unsolved,2),false);assert.equal(vietyGuideReady(unsolved),true);
 const premature={...fresh(),viety:{...s.viety},vietyInstall:{...s.vietyInstall}};assert.equal(advanceVietyGuideClock(premature,start+600000),false);assert.equal(chapterVerified(roundtrip(premature),'chapter-04-company'),false);
});
test('the real messenger sends the unchanged final dialogue as separate messages once and preserves old authored messages',()=>{
 const c=messenger(),D=c.StillwaterStoryData,M=c.StillwaterChatModel,batch=D.batches['xueli.chapter-04-company'];assert.equal(CHAPTER_MAIL['chapter-04-company'].batch,'xueli.chapter-04-company');assert.equal(batch.room,'wcr_new');assert.equal(batch.keys.length,3);
 assert.equal(batch.keys.map(key=>D.messages[key].text[0]).join('\n\n'),approved.dialogue);assert.equal(batch.keys.length,3);assert.ok(!D.messages[batch.keys[0]].text[0].includes('位体教'));
 const changes=JSON.parse(text('handoff/navigation-copy/message-deltas.json'));const normalized=JSON.parse(JSON.stringify(D.messages));for(const change of changes){assert.deepEqual(normalized[change.key].text,change.after);normalized[change.key].text=change.before;}
 const previous=Object.entries(normalized).filter(([id])=>id!=='xueli.accepted.14'&&!id.startsWith('xueli.chapter-01-eye.')&&!id.startsWith('xueli.chapter-04-company.')&&!id.startsWith('xueli.chapter-04-homicide.')&&!id.startsWith('xueli.chapter-05')&&!id.startsWith('xueli.chapter-06')&&!id.startsWith('xueli.chapter-07')&&!id.startsWith('xueli.chapter-08')).sort(([a],[b])=>a<b?-1:a>b?1:0);assert.equal(createHash('sha256').update(JSON.stringify(previous)).digest('hex'),approved.previousMessageCopySHA256);
 let s=M.fresh();s.story.request='accepted';s.story.delivered.push('xueli.accepted');M.deliver(s,'xueli.chapter-04-company');s=M.hydrate(JSON.parse(JSON.stringify(s)));for(let i=0;i<150;i++)M.advance(s,100,{chatActive:false});M.deliver(s,'xueli.chapter-04-company');for(let i=0;i<150;i++)M.advance(s,100,{chatActive:false});assert.equal(s.messages.filter(m=>m.key===batch.keys[0]).length,1);
});
test('three uploaded originals keep their PNG bytes, dimensions and article positions without captions',()=>{
 for(const [id,key,w,h,hash] of [['CH4-13','photo-paul-highway',749,500,'c9b9debfe5cb7e563455cd884262cdc3e88d38ae64d227eb7e2111d2123886ac'],['CH4-14','photo-undercover-dormitory',1100,733,'122d64afa5e1e8f31db76d2575433139b467f575df16b701ec6ecb246ed7c6c5'],['CH4-12','photo-paul-interviewer',3000,2048,'484d464846edfac89b5c131d264990361a920f73426952b695a628036f024993']]){
  assert.equal(BY_ID[id].figure,key);assert.equal(BY_ID[id].caption,undefined);const image=storyImages[key];assert.deepEqual([image.width,image.height],[w,h]);assert.equal(createHash('sha256').update(readFileSync(new URL(image.file,import.meta.url))).digest('hex'),hash);
 }
 assert.equal(BY_ID['CH4-13'].photoAfterParagraph,undefined);assert.equal(BY_ID['CH4-14'].photoAfterParagraph,2);assert.equal(BY_ID['CH4-12'].photoAfterParagraph,4);
});
