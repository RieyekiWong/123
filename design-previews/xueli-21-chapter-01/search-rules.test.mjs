import test from 'node:test';
import assert from 'node:assert/strict';
import {PUBLIC_WEB_DOCUMENTS,PRIVATE_DOCUMENTS} from './chapter-data.js';
import {fresh,openDocument,search,submitChoices,hydrate} from './chapter-model.js';
import {INTRO_ID} from './chapter-access.js';
import {PUBLIC_SEARCH_RULES,publicQueryScore} from './search-rules.js';
const ready=()=>openDocument(fresh(),'note');
const reviewed=()=>submitChoices({...ready(),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
const started=()=>openDocument(reviewed(),INTRO_ID);
const allWeb=()=>openDocument(openDocument(started(),'NEWS-007'),'NEWS-018');
const found=(state,q)=>search(state,q).map(d=>d.id).sort();

test('bare name fragments, given names, surnames and generic nouns never return public results',()=>{
 const s=allWeb();
 for(const q of ['静水','旅馆','酒店','青鸟','照相馆','照片','旧照片','招聘','巴士','面包店','苹果派','学校','校长','录像','星期日','2006','2007','1996','2500','雪梨镇周刊',
  '朱恩','沃德','露西','安妮','沃克','保罗','米勒','玛格丽特','沃斯','艾达','里德','娜迪娅','克拉克','琳达','奎因','丽贝卡','摩尔','玛莎','格林',
  'Stillwater','hotel','Bluebird','June','Ward','Lucy','Annie','Walker','Paul','Miller','Margaret','Voss','Ada','Reed','Nadia','Clarke','Linda','Quinn','Rebecca','Moore','Martha','Green','J.W.','J. Ward'])assert.deepEqual(found(s,q),[],q);
});
test('complete subjects remain easy to search and do not collect every incidental mention',()=>{
 const s=allWeb();
 for(const [q,expected] of [
  ['静水旅馆',['weekly']],['STILLWATER HOTEL',['weekly']],['青鸟照相馆',['directory','profile']],['Bluebird Photo Studio',['directory','profile']],
  ['朱恩沃德',['directory','profile']],['June Ward',['directory','profile']],['露西沃克',['NEWS-018']],['安妮沃克',['NEWS-004','NEWS-018','NEWS-024']],
  ['河湾社区中心',['NEWS-007']],['湖区设施管理公司',['NEWS-017']],['沃克家族',['NEWS-034']],['沃克面包店',['NEWS-034']],
  ['记忆星期日',['NEWS-004']],['位体教',['NEWS-011']],['雪梨镇小学',['NEWS-011']],['雪梨镇中学',['NEWS-012']],
 ])assert.deepEqual(found(s,q),expected,q);
 assert.ok(!found(s,'安妮沃克').includes('NEWS-034'));
});
test('combined clues work without demanding a memorised headline or an undiscovered shop name',()=>{
 const s=allWeb();
 for(const [q,id] of [['静水 十九周年','weekly'],['旅馆 19周年','weekly'],['青鸟 旧照片','profile'],['长椅 搬迁','letter'],['河边 长椅','letter'],
  ['2007年4月 河湾社区中心','NEWS-007'],['社区中心 巴士','NEWS-007'],['招聘巴士','NEWS-007'],['旧湖区 招聘','NEWS-017'],['1996 招聘 2500','NEWS-017'],
  ['湖区设施管理公司 失踪','NEWS-018'],['沃克 经营的店铺','NEWS-034'],['安妮沃克 寻妹经历','NEWS-004'],['位体教 学校 教材','NEWS-011'],['校长 女伴','NEWS-012']])
  assert.ok(found(s,q).includes(id),q);
 assert.equal(search(s,'玛格丽特沃斯 校长')[0].id,'NEWS-012');
});
test('spaces, punctuation, word order, full-width letters and English aliases preserve the same subject',()=>{
 const s=allWeb();
 for(const q of ['朱恩 沃德','沃德，朱恩','June Ward','Ward, June','JUNEWARD','ＪＵＮＥ　ＷＡＲＤ'])assert.deepEqual(found(s,q),['directory','profile'],q);
 for(const q of ['静水旅馆十九周年','十九周年 静水旅馆','静水旅馆 19 周年','Stillwater Hotel 19th anniversary','Hotel Stillwater nineteenth anniversary'])assert.deepEqual(found(s,q),['weekly'],q);
 for(const q of ['河湾 社区中心 2007','Riverbend Community Centre 2007','2007 Riverbend Community Center','Community Centre Riverbend'])assert.deepEqual(found(s,q),['NEWS-007'],q);
 for(const q of ['June afterwards','bluebirdish photo','Annie Walkerton','notjune ward','Wardrobe June'])assert.deepEqual(found(s,q),[],q);
});
test('chapter and read-stage gates are applied before complete names or precise headlines are matched',()=>{
 for(const s of [ready(),reviewed()])for(const q of ['河湾社区中心','招聘巴士','露西沃克','湖区设施管理公司','记忆星期日','沃克面包店'])assert.deepEqual(found(s,q),[],q);
 const first=started();assert.deepEqual(found(first,'河湾社区中心'),['NEWS-007']);assert.deepEqual(found(first,'湖区设施管理公司'),[]);
 const bus=openDocument(first,'NEWS-007');assert.deepEqual(found(bus,'湖区设施管理公司'),['NEWS-017']);assert.deepEqual(found(bus,'露西沃克'),['NEWS-018']);
 for(const q of ['记忆星期日','沃克面包店','雪梨镇小学'])assert.deepEqual(found(bus,q),[],q);
 assert.deepEqual(found(openDocument(bus,'NEWS-018'),'沃克面包店'),['NEWS-034']);
});
test('search rules cannot index local files, internal source IDs, hidden chapters or unrelated body excerpts',()=>{
 const s=allWeb();
 for(const q of ['王楚人','Wang Churen','W.C.','photo-notes.txt','王楚人 日记','June_Ward_reply_2023-10-15.eml','NEWS-007','news-018.html','NEWS-085','NEWS-102','人体资源档案','Nora Bell','NULL','相机包','原底片也还在','每月2500美元'])assert.deepEqual(found(s,q),[],q);
 for(const doc of PRIVATE_DOCUMENTS)for(const q of [doc.title.zh,doc.file,'静水旅馆'])assert.equal(publicQueryScore(doc,q),0);
});
test('all public sources have an explicit policy and their full titles remain usable after discovery',()=>{
 assert.deepEqual(Object.keys(PUBLIC_SEARCH_RULES).sort(),PUBLIC_WEB_DOCUMENTS.filter(d=>d.searchable!==false).map(d=>d.id).sort());
 for(const d of PUBLIC_WEB_DOCUMENTS.filter(d=>d.chapter<=2))for(const lang of ['zh','en'])assert.ok(found(allWeb(),d.title[lang]).includes(d.id),d.id+':'+lang);
});
test('searching preserves progress and behaves the same after refresh and in either interface language',()=>{
 const s=allWeb(),before=JSON.stringify(s);
 for(const lang of ['zh','en'])for(const q of ['静水旅馆','June Ward','社区中心 巴士','Annie Walker','沃克家族','静水','Ward']) {
  assert.deepEqual(found({...s,lang},q),found(hydrate({...s,lang}),q));
 }
 assert.equal(JSON.stringify(s),before);
});
