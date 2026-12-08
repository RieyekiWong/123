import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,openDocument,submitChoices,search,hydrate} from './chapter-model.js';
import {chapterFourFixture,terminalFixture} from './chapter-five-fixtures.mjs';
import {chapterSixFixture} from './chapter-six-fixtures.mjs';
import {chapterSevenArchiveFixture} from './chapter-seven-fixtures.mjs';
import {chapterSevenSpecialText,advanceChapterSevenTyping,finishChapterSevenTyping} from './chapter-seven-model.js';
import {chapterEightFixture,chapterEightQueries} from './chapter-eight-fixtures.mjs';
import {enterChapterSix} from './chapter-six-model.js';
import {searchPoliceDocuments} from './matthew-model.js';
import {CHAPTER_EIGHT_DOCUMENTS} from './chapter-eight-data.js';
import {recordChapterEightSearch} from './chapter-eight-model.js';
const ids=results=>results.map(doc=>doc.id).sort();
function compare(state,rows,lookup=search){
 for(const [zh,en]of rows){
  const expected=ids(lookup({...state,lang:'zh'},zh));assert.ok(expected.length,zh+' exists at this investigation step');
  for(const lang of ['zh','en'])for(const current of [{...state,lang},hydrate({...state,lang})])for(const query of [zh,en])assert.deepEqual(ids(lookup(current,query)),expected,lang+': '+query);
 }
}
test('Chapter One complete subjects return the same sources through Chinese or English queries',()=>{
 compare(openDocument(fresh(),'note'),[['静水旅馆','Stillwater Hotel'],['青鸟照相馆','Bluebird Photo'],['朱恩沃德','June Ward'],['河边长椅','riverside bench']]);
});
test('Chapter Two recruitment, sisters, interview and bakery topics have bilingual parity',()=>{
 let state=submitChoices({...openDocument(fresh(),'note'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
 for(const id of ['local-investigation-note','NEWS-007','NEWS-018'])state=openDocument(state,id);
 compare(state,[['河湾社区中心','Riverbend Community Center'],['湖区设施管理公司','Lake District Facilities Management Company'],['露西沃克','Lucy Walker'],['安妮沃克','Annie Walker'],['沃克面包店','Walker Bakery'],['记忆星期日','Memory Sunday']]);
});
test('Chapter Three hotel, blog URL compatibility, contest and author topics have bilingual parity',()=>{
 let state=chapterFourFixture();for(const id of ['hotel-open-day','BLOG-04'])state=openDocument(state,id);
 compare(state,[['静水旅馆','Stillwater Hotel'],['诺拉贝尔','Nora Bell'],['诺尔帕克','Noel Parker'],['金苹果派烘焙大赛','Golden Apple Pie Baking Competition'],['范迪塞尔龙','Vin Diesel Long']]);
 const old=ids(search(state,'http://outside-window.blog.test/')),current=ids(search(state,'http://laowang.blog.test/'));assert.ok(current.length);assert.deepEqual(current,old);
});
test('all fourth-chapter clue topics retain the same results and legacy English spellings',()=>{
 compare(chapterFourFixture(),[['位体教','Viety Church'],['初识礼','The First Meeting Rite'],['坦言礼','The Confession Rite'],['见证录音','Testimony Recording'],['记忆星期日','Memory Sunday'],['湖区资料保存中心','Lake District Records Preservation Center'],['托马斯哈德森','Thomas Hudson'],['丹尼尔默瑟','Daniel Mercer'],['新生计划','New Life Program'],['保罗米勒','Paul Miller'],['湖区就业援助基金会','Lake District Employment Assistance Foundation'],['湖区设施管理公司','Lake District Facilities Management Company']]);
});
test('fifth-chapter mainline and optional public news are equally searchable in both languages',()=>{
 compare(terminalFixture(),[['保罗米勒','Paul Miller'],['银色袖珍录音机','silver pocket recorder'],['橡树街旧货店','Oak Street Secondhand Shop'],['弗兰克戴维斯','Frank Davis'],['雪梨镇警察局','Snowley Police Department'],['为民除害','Public Service'],['马修里德','Matthew Reed'],['科技洗礼','Technological Baptism'],['爱丽皮特','Ellie Pitt'],['找猫','Finding cats'],['猫咪大盗','Cat burglar'],['宠物猫失踪','Missing pet cats'],['乔治亚詹姆斯','Georgia James'],['加油站负责人失踪','Gas station manager missing']]);
});
test('existing police cases, evidence and the two 0711 messages have bilingual parity',()=>{
 const state=terminalFixture();
 compare(state,[['保罗米勒','Paul Miller'],['马修里德','Matthew Reed'],['艾伦普莱斯','Alan Price'],['布莱恩科尔','Brian Cole'],['白色巴士','white bus']],(s,q)=>searchPoliceDocuments(s,'cases',q));
 compare(state,[['黑色钱包','Black wallet'],['汽车钥匙','Car keys'],['加油站监控录像带','Gas station surveillance videotape'],['银色袖珍录音机','Silver pocket recorder']],(s,q)=>searchPoliceDocuments(s,'evidence',q));
 compare(state,[['为民除害','Public Service'],['内部工作通知','internal work notice']],(s,q)=>searchPoliceDocuments(s,'mail',q));
 assert.deepEqual(ids(searchPoliceDocuments(state,'mail','0711')),['CH5-MAIL-0711','CH5-NOTICE-0711']);
});
test('sixth-chapter parallel leads and the shared mailbox work without Chinese input',()=>{
 const state=enterChapterSix(chapterSixFixture());
 compare(state,[['白桦街17号','17 White Birch Street'],['灰鸦调查事务所','Grey Crow Investigation Agency'],['黑松信息服务公司','Black Pine Information Services'],['黑松','Black Pine'],['彼得哈里斯','Peter Harris'],['维拉陈','Vera Chen'],['静水旅馆地下室','Stillwater Hotel basement'],['斯蒂芬迪伦','Stephen Dylan'],['菊花侠','Chrysanthemum Hero']]);
 compare(state,[['安妮沃克','Annie Walker'],['诺拉贝尔','Nora Bell'],['蓝色行李箱','Blue suitcase']],(s,q)=>searchPoliceDocuments(s,'mail',q));
 for(const lang of ['zh','en']){assert.ok(searchPoliceDocuments({...state,lang},'cases','MP-1999-041').length);assert.ok(searchPoliceDocuments({...state,lang},'cases','018').length);assert.equal(searchPoliceDocuments({...state,lang},'cases','Peter Harris').length,0);}
});
test('controlled Chapter Seven preserves the exact Black Pine/Dylan restrictions in both languages',()=>{
 const state=chapterSevenArchiveFixture();
 compare(state,[['雪梨镇陨石','Snowley meteorite'],['黑松','Black Pine'],['北岭土地管理公司','North Ridge Land Management Company'],['斯蒂芬迪伦','Stephen Dylan'],['迪伦 2007','Dylan 2007'],['升位','Ascension'],['诺拉贝尔','Nora Bell'],['马修里德','Matthew Reed'],['维拉陈','Vera Chen'],['位铁','Vitie']]);
 for(const query of ['黑松','Black Pine'])assert.deepEqual(ids(search(state,query)),['CH7-NEWS-FARM']);
});
test('changing language and refreshing never replays a completed cursor scene or strands partially typed text',()=>{
 for(const originalLanguage of ['zh','en']){
  const state=chapterSevenArchiveFixture(originalLanguage),lang=originalLanguage==='zh'?'en':'zh',restored=hydrate({...state,lang});
  assert.equal(restored.chapterSeven.phase,'complete');assert.equal(restored.chapterSeven.typingComplete,true);assert.equal(restored.chapterSeven.typedCharacters,chapterSevenSpecialText(lang).answer.length);assert.equal(restored.chapterSeven.deadlineAt,state.chapterSeven.deadlineAt);assert.deepEqual(restored.read,state.read);assert.equal(restored.chapterSeven.vitie.archiveUnlocked,true);
 }
 const state=chapterSevenArchiveFixture('en');Object.assign(state.chapterSeven,{phase:'question-2',typingComplete:false,typedCharacters:12,typingFocused:true});state.lang='zh';const restored=hydrate(state),next=advanceChapterSevenTyping(restored,{automatic:true});assert.equal(next.chapterSeven.typingComplete,true);assert.equal(finishChapterSevenTyping(next,{automatic:true}).chapterSeven.phase,'complete');
});
test('all fourteen archives accept English full/given/surnames with a complete code in either order',()=>{
 let state=chapterEightFixture('en');
 for(const [zh,id]of chapterEightQueries){
  const doc=CHAPTER_EIGHT_DOCUMENTS.find(d=>d.id===id),expected=[id];
  for(const subject of doc.subjectAliases.filter(value=>/[a-z]/i.test(value)))for(const query of [subject+' '+doc.code,doc.code+' '+subject])for(const lang of ['zh','en'])assert.deepEqual(ids(search({...state,lang},query)),expected,query);
  state=openDocument(recordChapterEightSearch(state,zh),id);
 }
 for(const query of ['Vitie','Wang Churen','Annie Walker','VT-107','VT-4-OBS','SYS-1022','Black Pine'])assert.deepEqual(search(state,query),[],query);
 assert.deepEqual(ids(search(state,'Wang Churen VT-017')),['CH8-VT-107']);
});
