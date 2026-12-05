import './chapter-eight-copy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {fresh,search,openDocument,hydrate} from './chapter-model.js';
import {BY_ID} from './chapter-data.js';
import {chapterSixFixture,correctHotelAnswers} from './chapter-six-fixtures.mjs';
import {submitChapterSix} from './chapter-six-model.js';
import {chapterSevenTrailFixture,chapterSevenFixtureTime as at} from './chapter-seven-fixtures.mjs';
import * as S from './chapter-seven-model.js';
const finalLines=['你还在吗','太好了','终于能联系上你了','听着','他刚才为了控制这台电脑，自大的打开了一个通往内部系统的入口','那个入口短时间内不会关闭','或许我们能找到什么打败他的线索','现在好了','快拯救我......他们吧'];
const ids=(s,q)=>search(s,q).map(doc=>doc.id).sort();
function messenger(){const context=vm.createContext({});for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','chapter-eight-copy.js','messenger-story.js'])vm.runInContext(readFileSync(new URL(file,import.meta.url),'utf8'),context);return context;}
test('the editable copy retains all nine exact authored lines, including 的 and six periods',()=>{
 assert.deepEqual(S.CHAPTER_SEVEN_RECONNECT_LINES.zh,finalLines);
 const context=messenger(),data=context.StillwaterStoryData,batch=data.batches['xueli.chapter-08-reconnect'];
 assert.deepEqual(Array.from(batch.keys,key=>data.messages[key].text[0]),finalLines);
 assert.equal(globalThis.SnowleyChapterEightCopy.browserName.zh,'无敌搜索');
});
test('only timeout recovery waits for the reconnect batch; previous chapters and the join branch do not acquire this gate',()=>{
 const before=chapterSevenTrailFixture(),recovered=S.recoverChapterSevenControl(before,at+S.CHAPTER_SEVEN_DURATION);
 assert.equal(S.chapterEightReconnectPending(fresh()),false);assert.equal(S.chapterEightReconnectPending(before),false);
 assert.equal(S.chapterEightReconnectPending(recovered),true);assert.equal(S.chapterEightReconnectPending(recovered,['xueli.chapter-07-opening']),true);
 assert.equal(S.chapterEightReconnectPending(recovered,['xueli.chapter-08-reconnect']),false);
 assert.equal(S.chapterEightReconnectPending({...recovered,chapterSeven:{...recovered.chapterSeven,resolution:'bad'}}),false);
});
test('a previous completed seven-line save retains its existing message IDs and receives only the two missing lines once',()=>{
 const context=messenger(),M=context.StillwaterChatModel,id='xueli.chapter-08-reconnect';let s=M.fresh();s.story.request='accepted';M.deliver(s,id);for(let i=0;i<500;i++)M.advance(s,100,{chatActive:true});
 s.messages=s.messages.filter(message=>message.key!==id+'.7'&&message.key!==id+'.8');assert.ok(s.story.delivered.includes(id));const first=Array.from(s.messages.filter(message=>message.key?.startsWith(id+'.')),message=>message.id);
 s=M.hydrate(JSON.parse(JSON.stringify(s)));assert.equal(s.story.delivered.includes(id),false);assert.ok(s.story.opening.queue.includes(id));
 for(let i=0;i<500;i++)M.advance(s,100,{chatActive:true});assert.equal(s.messages.filter(message=>message.key?.startsWith(id+'.')).length,9);
 assert.deepEqual(Array.from(s.messages.filter(message=>message.key?.startsWith(id+'.')).slice(0,7),message=>message.id),first);
 s=M.hydrate(JSON.parse(JSON.stringify(s)));M.deliver(s,id);for(let i=0;i<500;i++)M.advance(s,100,{chatActive:true});assert.equal(s.messages.filter(message=>message.key?.startsWith(id+'.')).length,9);
});
test('chapter seven Black Pine queries search only its unlocked farm source, while chapter six keeps both company articles',()=>{
 const sixth=chapterSixFixture();for(const query of ['黑松','Black Pine'])assert.deepEqual(ids(sixth,query),['CH6-NEWS-02','CH6-SIDE-BLACK-PINE']);
 let s=chapterSixFixture();Object.assign(s.chapterSix.draft,correctHotelAnswers);s=submitChapterSix(s).state;s=S.revealChapterSevenApps(S.startChapterSevenCountdown(S.enterChapterSeven(s,at),at),at);
 assert.deepEqual(ids(s,'黑松'),[]);s=openDocument(s,'CH7-NEWS-METEORITE');
 for(const query of ['黑松','黑松农场','Black Pine','BLACK PINE FARM'])assert.deepEqual(ids(s,query),['CH7-NEWS-FARM']);
 const restored=hydrate(JSON.parse(JSON.stringify(chapterSevenTrailFixture())));for(const query of ['黑松','Black Pine'])assert.deepEqual(ids(restored,query),['CH7-NEWS-FARM']);
 const eighth=S.recoverChapterSevenControl(restored,at+S.CHAPTER_SEVEN_DURATION);for(const query of ['黑松','Black Pine'])assert.deepEqual(ids(eighth,query),[]);
});
test('full Black Pine farm titles and clue combinations never fall back to chapter-six company news in chapter seven',()=>{
 const trail=chapterSevenTrailFixture(),restored=hydrate(JSON.parse(JSON.stringify(trail)));
 for(const s of [trail,restored])for(const query of ['黑松农场地下设施的秘密','黑松农场 地下设施 秘密',BY_ID['CH7-NEWS-FARM-SECRETS'].title.en,'BLACK PINE FARM UNDERGROUND FACILITY']){
  const results=search(s,query);assert.ok(results.length,query);assert.ok(results.every(doc=>doc.chapter===7),query);
  if(query===BY_ID['CH7-NEWS-FARM-SECRETS'].title.zh||query===BY_ID['CH7-NEWS-FARM-SECRETS'].title.en)assert.equal(results[0].id,'CH7-NEWS-FARM-SECRETS');
 }
 for(const query of ['黑松信息服务公司','Black Pine Information Services','纸质档案太占地方？黑松公司帮你整理！'])assert.deepEqual(search(trail,query),[],query);
 for(const query of ['黑松信息服务公司','Black Pine Information Services'])assert.ok(search(chapterSixFixture(),query).some(doc=>doc.id==='CH6-SIDE-BLACK-PINE'),query);
 const locked={...trail,read:trail.read.filter(id=>!['CH7-NEWS-MATTHEW-ARREST','CH7-NEWS-FARM-SECRETS'].includes(id))};
 assert.ok(!search(locked,'黑松农场地下设施的秘密').some(doc=>doc.id==='CH7-NEWS-FARM-SECRETS'));
});
