import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {DOCUMENTS,BY_ID} from './chapter-data.js';
import {CHAPTER_THREE_DOCUMENTS,BLOG_DOCUMENTS,BLOG_URL,BLOG_LEGACY_URL} from './chapter-three-data.js';
import {fresh,hydrate,openDocument,search,canRead,fileDocuments,submitChoices,rememberReadingView,readingPosition,switchReadingApp} from './chapter-model.js';
import {submitAnnie,annieComplete,unlockedChapter} from './annie-model.js';
import {freshNora,restoreNora,visibleNoraQuestions,noraStarted,noraQuestionVerified,noraOpeningVerified,noraBlogAvailable,noraComplete,noraAnswerOptions,submitNora} from './nora-model.js';
import {CHAPTER_MAIL,announceChapter} from './chapter-mail.js';
import {blogSourceForUrl,openBrowserUrl} from './blog-router.js';
const roundtrip=s=>hydrate(JSON.parse(JSON.stringify(s)));
const first=()=>submitChoices({...openDocument(fresh(),'note'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
function ready(){
 let s=['local-investigation-note','NEWS-007','NEWS-017','NEWS-018','NEWS-024','NEWS-034'].reduce((s,id)=>openDocument(s,id),first());
 Object.assign(s.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});
 return submitAnnie(s).state;
}
const hotel=()=>['hotel-open-day','hotel-fifth-floor','hotel-cleared-room','hotel-free-stay'].reduce((s,id)=>openDocument(s,id),ready());
const answers={employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early',authorSurname:'parker',authorGiven:'noel'};
function three(){const s=hotel();Object.assign(s.nora.draft,{...answers,authorSurname:'',authorGiven:''});return submitNora(s).state;}
function contest(){return openDocument(openDocument(three(),'BLOG-04'),'NEWS-016');}
const done=()=>{const s=contest();Object.assign(s.nora.draft,answers);return submitNora(s).state;};
const found=(s,q)=>search(s,q).map(d=>d.id);

test('Issue #2 Chinese articles, all four blog texts and comments are preserved exactly',()=>{
 const approved=JSON.parse(fs.readFileSync(new URL('handoff/chapter-03/approved-copy.zh.json',import.meta.url)));
 for(const doc of [...CHAPTER_THREE_DOCUMENTS,...BLOG_DOCUMENTS]){
  // The site was explicitly renamed after Issue #2; every post remains final.
  assert.equal(doc.title.zh,doc.id==='blog-home'?'隔壁老王':approved[doc.id].title,doc.id);
  // The anniversary prize was explicitly added by the author after Issue #2.
  const approvedParagraphs=doc.id==='hotel-open-day'
    ? [...approved[doc.id].paragraphs.slice(0,14),'员工周年大奖获得者：诺拉 贝尔',...approved[doc.id].paragraphs.slice(14)]
    : approved[doc.id].paragraphs;
  assert.deepEqual(doc.paragraphs.zh,approvedParagraphs,doc.id);
  if(doc.comments)assert.deepEqual(doc.comments.map(c=>({name:c.name.zh,text:c.text.zh})),approved[doc.id].comments,doc.id);
  assert.equal(doc.paragraphs.zh.length,doc.paragraphs.en.length,doc.id);
  assert.ok(doc.paragraphs.en.every(p=>p&&!/[\p{Script=Han}]/u.test(p)),doc.id);
 }
 const staff=BY_ID['hotel-open-day'].paragraphs.zh.slice(9,14);
 assert.deepEqual(staff,['玛格丽特·希尔','露丝','詹姆斯·波特','诺拉·贝尔','丹尼尔·布鲁克斯']);
 assert.doesNotMatch(staff.join(''),/前台|经理|Ruth|Bell|Hill/);
 assert.match(BY_ID['hotel-cleared-room'].paragraphs.zh[2],/房间竟已被清空/);
 assert.match(BY_ID['NEWS-016'].paragraphs.zh[3],/烘培厨神范迪塞尔 龙/);
 assert.equal(BY_ID['NEWS-031'],undefined);
 assert.equal(new Set(DOCUMENTS.map(d=>d.id)).size,DOCUMENTS.length);
});

test('chapter three reveals its staff programme first, then exactly two Nora reports from the full name',()=>{
 const s=ready();
 assert.deepEqual(found(s,'静水旅馆'),['hotel-open-day']);
 assert.deepEqual(found(s,'Stillwater Hotel'),['hotel-open-day']);
 for(const q of ['诺拉 贝尔','诺拉·贝尔','Nora Bell','Bell Nora'])assert.deepEqual(found(s,q),[],q);
 assert.equal(canRead(s,'hotel-fifth-floor'),false);
 assert.equal(canRead(s,'hotel-cleared-room'),false);
 const after=openDocument(s,'hotel-open-day');
 assert.equal(after.read.includes('hotel-open-day'),true);
 assert.equal(BY_ID['hotel-open-day'].paragraphs.zh[14],'员工周年大奖获得者：诺拉 贝尔');
 assert.equal(BY_ID['hotel-open-day'].paragraphs.en[14],'Anniversary Staff Award Winner: Nora Bell');
 assert.deepEqual(found(after,'静水旅馆'),['hotel-open-day']);
 assert.deepEqual(found(after,'Stillwater Hotel'),['hotel-open-day']);
 for(const q of ['诺拉 贝尔','诺拉·贝尔','Nora Bell','Bell Nora'])
  assert.deepEqual(found(after,q),['hotel-fifth-floor','hotel-cleared-room'],q);
 assert.equal(canRead(after,'hotel-fifth-floor'),true);
 assert.equal(canRead(after,'hotel-cleared-room'),true);
});

test('chapter three needs all four formal Annie reviews; drafts and the old three-answer save do not unlock it',()=>{
 const s=ready();assert.equal(noraStarted(s),true);
 for(const id of [1,2,3,4]){
  const old=structuredClone(s);delete old.annie.reviews[id];old.casebookChapter=3;
  const restored=roundtrip(old);assert.equal(noraStarted(restored),false);assert.ok(restored.casebookChapter<3);
  assert.deepEqual(visibleNoraQuestions(restored),[]);
  for(const doc of [...CHAPTER_THREE_DOCUMENTS,...BLOG_DOCUMENTS]){
   assert.equal(canRead(restored,doc.id),false,doc.id);assert.equal(openDocument(restored,doc.id),restored);
   for(const q of [doc.title.zh,doc.title.en,doc.file,doc.id])assert.ok(!found(restored,q).includes(doc.id));
  }
 }
});

test('all four Nora questions are choices; name questions use diverse, alphabetically sorted shared pools',()=>{
 const s=hotel(),questions=visibleNoraQuestions(s);
 assert.deepEqual(questions.map(q=>q.id),[1,2,3,4]);assert.equal(questions.flatMap(q=>q.fields).length,6);
 for(const field of ['employeeSurname','employeeGiven','authorSurname','authorGiven']){
  const options=noraAnswerOptions(s,field),labels=options.map(o=>o.label.en);
  assert.ok(options.length>5);assert.deepEqual(labels,[...labels].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})));
  assert.ok(options.some(o=>['noel','parker'].includes(o.id)));
 }
 const q3=noraAnswerOptions(s,'observation');
 assert.deepEqual(q3.map(o=>o.label.zh),['A. 客房经常被锁','B. 房间被提前清空','C. 入住名单被修改','D. 游客被随意换房']);
 assert.deepEqual(noraAnswerOptions(fresh(),'employeeGiven'),[]);
 assert.ok(noraAnswerOptions(contest(),'authorGiven').some(o=>o.id==='noel'));
 for(const id of [5,6,7,8,9,10,11])assert.equal(noraQuestionVerified(done(),id),false);
});

test('correct Nora answers pass formal review regardless of read-history, while drafts alone do not',()=>{
 const s=ready();Object.assign(s.nora.draft,answers);
 assert.equal(noraOpeningVerified(roundtrip(s)),false);
 const checked=submitNora(s);assert.equal(checked.ok,true);
 assert.equal(noraOpeningVerified(checked.state),true);
 for(const source of ['hotel-open-day','hotel-fifth-floor','hotel-cleared-room']){
  const without=structuredClone(s);without.read=without.read.filter(id=>id!==source);
  assert.equal(submitNora(without).ok,true,source);
 }
});

test('three correct draft answers unlock the blog once without submission or automatic formal reviews',()=>{
 let s=ready();s.nora.draft.employeeSurname='bell';
 for(const field of ['employeeGiven','position','observation']){
  s.nora.draft[field]=answers[field];s.nora=restoreNora(s.nora,s);
  const open=field==='observation';assert.equal(noraBlogAvailable(s),open);
  assert.equal(announceChapter(s,'chapter-03-blog'),open);
  assert.equal(noraOpeningVerified(s),false);assert.deepEqual(s.nora.reviews,{});
  if(!open){assert.equal(openBrowserUrl(s,BLOG_URL),s);assert.deepEqual(found(s,BLOG_URL),[]);}
 }
 assert.equal(announceChapter(s,'chapter-03-blog'),false);assert.equal(submitNora(s).milestones.length,0);
 assert.equal(roundtrip(s).chapterMail['chapter-03-blog'].read,false);
 assert.equal(openBrowserUrl(s,BLOG_URL),s);
 assert.equal(openDocument(s,search(s,BLOG_URL)[0].id,'browser').doc,'blog-home');
 assert.equal(noraComplete(s),false);
});

test('an earned blog link survives edited answers, refresh and old draft-only saves without bypassing chapters',()=>{
 let s=ready();Object.assign(s.nora.draft,answers);s=roundtrip(s);
 assert.equal(noraBlogAvailable(s),true);assert.deepEqual(s.nora.reviews,{});
 s.nora.draft.observation='locked-rooms';s=roundtrip(s);
 assert.equal(noraBlogAvailable(s),true);assert.deepEqual(found(s,BLOG_URL),['blog-home']);
 assert.equal(noraOpeningVerified(s),false);assert.equal(noraComplete(s),false);
 const wrong=ready();Object.assign(wrong.nora.draft,{...answers,observation:'locked-rooms'});
 assert.equal(noraBlogAvailable(roundtrip(wrong)),false);
 const forged=roundtrip({...first(),nora:s.nora});assert.equal(noraBlogAvailable(forged),false);assert.equal(canRead(forged,'blog-home'),false);
 const flag=ready();flag.nora.blogAnswers=true;assert.equal(noraBlogAvailable(roundtrip(flag)),false);
});

test('blog routes are internal, locked before review, and expose every approved page and post after review',()=>{
 for(const doc of BLOG_DOCUMENTS){
  assert.equal(blogSourceForUrl(doc.url)?.id,doc.id);
  const legacy=doc.url.replace(BLOG_URL,BLOG_LEGACY_URL);
  assert.equal(blogSourceForUrl(legacy)?.id,doc.id);
  assert.equal(openBrowserUrl(ready(),legacy).doc,ready().doc);
  assert.equal(openBrowserUrl(three(),legacy).doc,three().doc);
  assert.equal(openBrowserUrl(openDocument(three(),'blog-home'),legacy).doc,doc.id);
  for(const url of [doc.url,legacy]){
   assert.deepEqual(found(ready(),url),[]);
   assert.deepEqual(found(three(),url),[doc.id]);
  }
  assert.equal(openBrowserUrl(ready(),doc.url).doc,ready().doc);
  assert.equal(openBrowserUrl(three(),doc.url).doc,three().doc);
  const opened=openBrowserUrl(openDocument(three(),'blog-home'),doc.url);assert.equal(opened.doc,doc.id);assert.equal(opened.app,'browser');assert.ok(opened.read.includes(doc.id));
 }
 for(const url of ['https://example.org/','javascript:alert(1)','http://outside-window.blog.test.evil/','http://user@outside-window.blog.test/','http://outside-window.blog.test:444/','http://outside-window.blog.test/future/','http://laowang.blog.test.evil/','http://user@laowang.blog.test/','http://laowang.blog.test:444/','http://laowang.blog.test/future/'])assert.equal(blogSourceForUrl(url),null,url);
 assert.equal(blogSourceForUrl('/about/')?.id,'blog-about');
 assert.equal(blogSourceForUrl('https://outside-window.blog.test/archive/#july')?.id,'blog-archive');
 assert.equal(blogSourceForUrl('https://laowang.blog.test/archive/#july')?.id,'blog-archive');
 assert.equal(BLOG_URL,'http://laowang.blog.test/');
 assert.deepEqual(BY_ID['blog-home'].title,{zh:'隔壁老王',en:'The Wang Next Door'});
 assert.deepEqual(BY_ID['blog-about'].paragraphs.zh,['我是神秘人']);
 assert.ok(!BLOG_DOCUMENTS.some(d=>/诺尔|Noel|帕克|Parker/.test(JSON.stringify(d))));
});

test('competition discovery requires reading the contest post and manually using a specific query',()=>{
 for(const s of [ready(),hotel(),three()])for(const q of ['第十二届雪梨镇金苹果派烘焙大赛','金苹果派烘焙大赛','雪梨镇 烘焙大赛','Noel Parker'])assert.ok(!found(s,q).includes('NEWS-016'));
 const s=openDocument(three(),'BLOG-04');
 assert.ok(!s.read.includes('NEWS-016'));assert.notEqual(s.doc,'NEWS-016');
 for(const q of ['第十二届雪梨镇金苹果派烘焙大赛','金苹果派烘焙大赛','金苹果派大赛','雪梨镇 烘焙大赛','烘焙大赛 雪梨镇','Snowley baking competition','Golden Apple Pie Baking Competition'])assert.deepEqual(found(s,q),['NEWS-016'],q);
 for(const q of ['静水','旅馆','诺拉','贝尔','诺尔','帕克','Nora','Bell','Noel','Parker','June','Ward','露丝','Ruth','范迪塞尔','龙','Vin','Diesel','Long','苹果派','大赛','金苹果派','baking','contest','apple pie','NEWS-016','NEWS-031','news-016.html','photo-notes.txt','June_Ward_reply_2023-10-15.eml','王楚人','王楚人 日记','人体资源档案','NULL'])assert.deepEqual(found(s,q),[],q);
 assert.ok(found(ready(),'范迪塞尔龙').includes('baking-dragon-profile'));
 assert.deepEqual(found(ready(),'Nora Bell'),[]);
 assert.ok(found(openDocument(ready(),'hotel-open-day'),'Nora Bell').includes('hotel-fifth-floor'));
});

test('Q4 checks the author selection rather than mandatory document reads',()=>{
 const s=contest();Object.assign(s.nora.draft,answers);assert.equal(noraComplete(s),false);assert.equal(noraComplete(roundtrip(s)),false);
 for(const id of ['BLOG-04','NEWS-016']){
  const missing=structuredClone(s);missing.read=missing.read.filter(read=>read!==id);
  assert.equal(submitNora(missing).ok,true,id);
 }
 const bad=structuredClone(s);bad.nora.draft.authorSurname='bell';assert.equal(submitNora(bad).ok,false);
 const reviewed=submitNora(s);assert.equal(reviewed.ok,true);assert.equal(noraComplete(reviewed.state),true);
 assert.equal(announceChapter(reviewed.state,'chapter-03'),true);assert.equal(announceChapter(reviewed.state,'chapter-03'),false);
 const restored=roundtrip(reviewed.state);assert.equal(noraComplete(restored),true);assert.equal(annieComplete(restored),true);assert.equal(restored.completed,true);
 assert.equal(unlockedChapter(restored),3);assert.deepEqual(visibleNoraQuestions(restored).map(q=>q.id),[1,2,3,4]);
 for(const id of ['NEWS-085','NEWS-102','human-resources','kitchen-video','back'])assert.equal(canRead(restored,id),false);
});

test('every unlocked public title works, but exact internal source IDs and filenames remain unusable',()=>{
 const s=contest();
 for(const doc of CHAPTER_THREE_DOCUMENTS){
  for(const lang of ['zh','en'])assert.ok(found(s,doc.title[lang]).includes(doc.id),doc.id+':'+lang);
  assert.deepEqual(found(s,doc.id),[],doc.id);assert.deepEqual(found(s,doc.file),[],doc.file);
 }
 assert.ok(found(s,'hotel open day').includes('hotel-open-day'));
});

test('refresh and shuffled read order restore the full chapter dependency chain without exposing an early cached blog',()=>{
 const s=done();s.casebookChapter=3;s.app='browser';s.doc='NEWS-016';
 s.read.reverse();const saved=roundtrip(s);assert.equal(noraComplete(saved),true);assert.deepEqual(saved.read,s.read);assert.equal(saved.doc,'NEWS-016');
 const stale={...first(),nora:s.nora,read:['note','hotel-fifth-floor','BLOG-04','NEWS-016'],doc:'BLOG-04',app:'browser',casebookChapter:3};
 const blocked=roundtrip(stale);assert.equal(blocked.doc,null);assert.equal(blocked.casebookChapter,1);assert.deepEqual(blocked.nora.reviews,{});assert.ok(!blocked.read.includes('BLOG-04'));
 assert.equal(blocked.nora.draft.authorGiven,'noel');assert.ok(Object.keys(blocked.deferredNoraReviews).length>0);
});

test('blog reader, scroll, source clippings and old program views survive language and workspace changes',()=>{
 let s=openDocument(three(),search(three(),BLOG_URL)[0].id,'browser');s=openBrowserUrl(s,BY_ID['BLOG-04'].url);s=rememberReadingView(s,550);
 s.clippings.push({source:'BLOG-04',text:'第十二届雪梨镇金苹果派烘焙大赛'});s.noteDraft='未写完';s.noteSource='BLOG-04';s.clickSound=false;
 s=openDocument(s,'reply');s=rememberReadingView(s,120);s.workspace='chat';s.lang='en';s=roundtrip(s);
 s=switchReadingApp(s,'browser');assert.equal(s.doc,'BLOG-04');assert.equal(readingPosition(s),550);assert.equal(s.query,'');
 assert.equal(s.noteDraft,'未写完');assert.equal(s.noteSource,'BLOG-04');assert.equal(s.clickSound,false);
 assert.deepEqual(s.clippings,[{source:'BLOG-04',text:'第十二届雪梨镇金苹果派烘焙大赛'}]);
 assert.ok(fileDocuments(s).some(d=>d.id==='BLOG-04'));assert.ok(!fileDocuments(s).some(d=>d.id==='NEWS-016'));
 assert.equal(switchReadingApp(s,'mail').doc,'reply');
});

test('the real messenger queues the four exact author lines, persists partial delivery and never repeats the link',()=>{
 const context=vm.createContext({});
 for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','messenger-story.js'])vm.runInContext(fs.readFileSync(new URL(file,import.meta.url),'utf8'),context);
 const M=context.StillwaterChatModel,D=context.StillwaterStoryData;
 assert.equal(CHAPTER_MAIL['chapter-03-blog'].batch,'xueli.nora-blog');
 const batch=D.batches['xueli.nora-blog'];assert.equal(batch.room,'wcr_new');
 assert.deepEqual(Array.from(batch.keys,key=>D.messages[key].text[0]),['你是不是快把镇上的报纸翻烂了？','有些事可没登在报纸上',BLOG_URL,'这人屁话真多']);
 let s=M.fresh();s.story.request='accepted';s.story.delivered.push('xueli.accepted');M.deliver(s,'xueli.nora-blog');
 for(let i=0;i<12;i++)M.advance(s,100,{chatActive:false});
 assert.equal(s.messages.filter(m=>m.key?.startsWith('xueli.nora-blog.')).length,1);
 s=M.hydrate(JSON.parse(JSON.stringify(s)));M.deliver(s,'xueli.nora-blog');
 for(let i=0;i<200;i++)M.advance(s,100,{chatActive:false});
 const messages=s.messages.filter(m=>m.key?.startsWith('xueli.nora-blog.'));
 assert.equal(messages.length,4);assert.ok(messages.every(m=>m.conversation==='wcr_new'));
 assert.equal(s.story.delivered.filter(id=>id==='xueli.nora-blog').length,1);
 M.deliver(s,'xueli.nora-blog');for(let i=0;i<60;i++)M.advance(s,100,{chatActive:false});
 assert.equal(s.messages.filter(m=>m.key==='xueli.nora-blog.2').length,1);
});
