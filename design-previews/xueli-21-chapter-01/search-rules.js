import { CHAPTER_FOUR_SEARCH_RULES } from './chapter-four-data.js';
import { CHAPTER_FIVE_SEARCH_RULES } from './chapter-five-data.js';
import {CHAPTER_SIX_SEARCH_RULES} from './chapter-six-data.js';
import {chapterSevenQueryScore} from './chapter-seven-model.js';
import {CHAPTER_SEVEN_SEARCH_RULES} from './chapter-seven-data.js';
// Public search recognises complete subjects and meaningful clue combinations.
// Article bodies, internal IDs and filenames are not a catch-all search index.
const compact=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
const escape=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const compiled=new Map();
const incompleteNames=new Set();
const broadTerms=new Set(['静水','旅馆','酒店','青鸟','照相馆','照片','旧照片','招聘','巴士','大巴','公司','湖区','面包店','学校','校长','录像','星期日','Stillwater','hotel','Bluebird','photo','photography','recruitment','bus','company','bakery','school','headteacher','principal','video','Sunday','Birch','Maggie','阿尔','Al'].map(compact));
function aliasMatches(query,alias) {
  if(/[\p{Script=Han}]/u.test(alias))return compact(query).includes(compact(alias));
  // White Birch Street is a different authored location from Birch Street.
  // The shared trailing words must not send the English address to the shop directory.
  if(alias==='Birch Street'&&/\bwhite[\s\p{P}\p{S}]+birch[\s\p{P}\p{S}]*street\b/iu.test(query.normalize('NFKC')))return false;
  if(!compiled.has(alias)) {
    const words=alias.normalize('NFKC').toLowerCase().match(/[a-z0-9]+/g)||[];
    compiled.set(alias,words.length?new RegExp(`(^|[^a-z0-9])${words.map(escape).join('[\\s\\p{P}\\p{S}]*')}(?![a-z0-9])`,'iu'):null);
  }
  return compiled.get(alias)?.test(query.normalize('NFKC'))||false;
}
const person=(given,surname,first,last)=>{
  for(const part of [given,surname,first,last])incompleteNames.add(compact(part));
  return [[[given+surname,`${first} ${last}`,`${last} ${first}`]],[[given,first],[surname,last]]];
};
const withContext=(names,context)=>names.map(parts=>[...parts,context]);
const hotel=['静水旅馆','Stillwater Hotel'];
const bluebird=['青鸟照相馆','青鸟摄影店','Bluebird Photo','Bluebird Photo Studio'];
const company=['湖区设施管理公司','湖区设施管理','Lake District Facilities Management Company','Lake District Facilities Management'];
const centre=['河湾社区中心','Riverbend Community Centre','Riverbend Community Center'];
const church=['位体教','Viety Church'];
const june=person('朱恩','沃德','June','Ward');
const annie=person('安妮','沃克','Annie','Walker');
const lucy=person('露西','沃克','Lucy','Walker');
const paul=person('保罗','米勒','Paul','Miller');
const ada=person('艾达','里德','Ada','Reed');
const voss=person('玛格丽特','沃斯','Margaret','Voss');
const photos=['旧照片','老照片','照片','冲印','摄影','照相','店主','old photos','old photographs','photography','photo','owner','prints'];
const recruitment=['招聘','招工','招募','就业','recruitment','recruiting','hiring','jobs'];
const missing=['失踪','寻人','寻妹','missing','disappearance','missing person'];
const nora=person('诺拉','贝尔','Nora','Bell');
const noel=person('诺尔','帕克','Noel','Parker');
const dragon=person('范迪塞尔','龙','Vin Diesel','Long');
const contest=['第十二届雪梨镇金苹果派烘焙大赛','雪梨镇金苹果派烘焙大赛','金苹果派烘焙大赛','金苹果派大赛','Twelfth Snowley Golden Apple Pie Baking Competition','12th Snowley Golden Apple Pie Baking Competition','Golden Apple Pie Baking Competition','Golden Apple Pie contest'];
for(const term of ['苹果派','大赛','比赛','金苹果派','烘焙','博客','义工','前台','诺拉','诺尔','露丝','Ruth','apple pie','contest','competition','baking','blog','volunteer','receptionist','Vin','Diesel'])broadTerms.add(compact(term));

export const PUBLIC_SEARCH_RULES = {
  ...CHAPTER_FOUR_SEARCH_RULES,
  ...CHAPTER_FIVE_SEARCH_RULES,
  ...CHAPTER_SIX_SEARCH_RULES,
  ...CHAPTER_SEVEN_SEARCH_RULES,
  'CH4-14':{
    alternatives:[...CHAPTER_FOUR_SEARCH_RULES['CH4-14'].alternatives,...person('维拉','陈','Vera','Chen')],
    marks:[...CHAPTER_FOUR_SEARCH_RULES['CH4-14'].marks,'维拉陈','Vera Chen'],
  },
  'hotel-open-day':{
    alternatives:[[hotel],[['静水','Stillwater'],['旅馆','hotel']],[['旅馆','hotel'],['周年','开放日','anniversary','open day']]],
    marks:[...hotel,'静水旅馆周年纪念开放日','Stillwater Hotel anniversary open day','诺拉贝尔','Nora Bell'],
  },
  'hotel-fifth-floor':{
    alternatives:[[hotel],[['静水','Stillwater'],['旅馆','hotel']],[['五楼','fifth floor'],['抓奸','跳窗','旅馆','cheating','window','hotel']],...nora],
    marks:[...hotel,'五楼抓奸','fifth floor cheating','诺拉贝尔','Nora Bell'],
  },
  'hotel-cleared-room':{
    alternatives:[[hotel],[['静水','Stillwater'],['旅馆','hotel']],[['旅馆','酒店','hotel'],['男友','行李','清空','boyfriend','luggage','cleared']],...nora],
    marks:[...hotel,'旅馆男友','hotel boyfriend','诺拉贝尔','Nora Bell'],
  },
  'hotel-free-stay':{
    alternatives:[[hotel],[['静水','Stillwater'],['旅馆','hotel']],[['旅馆','住宿','hotel','stay'],['免费','幸运游客','三晚','free','lucky visitor','three nights']]],
    marks:[...hotel,'旅馆免费住宿','hotel free stay'],
  },
  'NEWS-016':{
    alternatives:[[contest],[['雪梨镇','Snowley'],['烘焙大赛','baking competition','baking contest']],[['金苹果派','Golden Apple Pie'],['烘焙大赛','大赛','competition','contest']],...noel],
    marks:[...contest,'雪梨镇烘焙大赛','Snowley baking competition','诺尔帕克','Noel Parker'],
  },
  'baking-dragon-profile':{
    alternatives:[...dragon,[['烘焙厨神','baking god'],['范迪塞尔','Vin Diesel']]],
    marks:['范迪塞尔龙','Vin Diesel Long'],
  },
  weekly:{
    alternatives:[[hotel],[['静水','Stillwater'],['旅馆','酒店','hotel']],[['静水','旅馆','酒店','Stillwater','hotel'],['十九周年','19周年','nineteenth anniversary','19th anniversary']],...ada],
    marks:[...hotel,'静水旅馆十九周年','静水旅馆19周年','艾达里德','Ada Reed'],
  },
  profile:{
    alternatives:[[bluebird],[['青鸟','Bluebird'],photos],...june,...ada],
    marks:[...bluebird,'朱恩沃德','June Ward','艾达里德','Ada Reed'],
  },
  directory:{
    alternatives:[[bluebird],[['青鸟','Bluebird'],['照相','相馆','摄影','地址','营业','photo','photography','address','opening hours']],[['桦树街','Birch Street']],[['阿尔自行车修理','Al’s Bicycle Repair','Maggie’s Diner','Maggies Diner','Second Turn Books']],...june],
    marks:[...bluebird,'朱恩沃德','June Ward','桦树街','Birch Street','阿尔自行车修理','Al’s Bicycle Repair','Maggie’s Diner','Second Turn Books'],
  },
  letter:{
    alternatives:[[['长椅','bench'],['搬迁','移走','维修','河边','河湾路','riverside','riverbank','relocation','move','repair','Riverbend Road']],...person('安妮','贝克','Annie','Baker')],
    marks:['河边长椅搬迁','长椅搬迁','河边长椅','riverside bench','bench relocation','安妮贝克','Annie Baker'],
  },
  'NEWS-007':{
    alternatives:[[centre],[['河湾','Riverbend'],['社区中心','community centre','community center']],[['社区中心','community centre','community center'],['巴士','大巴','bus','2007']],[recruitment,['巴士','大巴','争执','冲突','bus','dispute','confrontation']],[company,['2007','巴士','大巴','bus']],...withContext(annie,['2007','招聘','巴士','recruitment','bus']),...person('娜迪娅','克拉克','Nadia','Clarke')],
    marks:[...centre,'招聘巴士','recruitment bus','娜迪娅克拉克','Nadia Clarke'],
  },
  'NEWS-017':{
    alternatives:[[company],[['旧湖区','Old Lake District'],recruitment],[['1996'],recruitment,['2500','包吃包住','room and board']]],
    marks:[...company,'旧湖区招聘','Old Lake District recruitment'],
  },
  'NEWS-018':{
    alternatives:[...lucy,...annie,[company,missing]],
    marks:['露西沃克','Lucy Walker','安妮沃克','Annie Walker'],
  },
  'NEWS-024':{
    alternatives:[...annie,...paul,...withContext(lucy,['姐姐','寻亲','采访','专访','sister','interview'])],
    marks:['安妮沃克','Annie Walker','保罗米勒','Paul Miller'],
  },
  'NEWS-034':{
    alternatives:[[['沃克面包店','沃克家族','Walker Bakery','Walker family']],[['沃克','Walker'],['面包店','家族','经营','店铺','生意','bakery','family','business','shop']],...ada],
    marks:['沃克面包店','沃克家族','Walker Bakery','Walker family','艾达里德','Ada Reed'],
  },
  'NEWS-004':{
    alternatives:[[['记忆星期日','Memory Sunday']],...annie,...withContext(annie,['录像','磁带','录像带','经历','寻妹','video','videotape','footage','search for her sister','search history']),[church,['录像','记忆','活动','video','memory','event']],...person('玛格丽特','科尔','Margaret','Cole')],
    marks:['记忆星期日','Memory Sunday','玛格丽特科尔','Margaret Cole'],
  },
  'NEWS-011':{
    alternatives:[[['雪梨镇小学','Snowley Primary School']],[church],...voss,...person('琳达','奎因','Linda','Quinn')],
    marks:['雪梨镇小学','Snowley Primary School',...church,'玛格丽特沃斯','Margaret Voss','琳达奎因','Linda Quinn'],
  },
  'NEWS-012':{
    alternatives:[...voss,...withContext(voss,['校长','约会','headteacher','principal','date']),[['雪梨镇中学','Snowley Secondary School']],[['校长','headteacher','principal'],['约会','女伴','亲吻','date','companion','kiss']],...person('丽贝卡','摩尔','Rebecca','Moore')],
    marks:['玛格丽特沃斯','Margaret Voss','雪梨镇中学','Snowley Secondary School','校长约会','headteacher date','丽贝卡摩尔','Rebecca Moore'],
  },
};

export function publicQueryScore(doc,raw) {
  if(doc?.chapter===7)return chapterSevenQueryScore(doc,raw);
  if(doc?.sourceType!=='public_web'||!PUBLIC_SEARCH_RULES[doc.id])return 0;
  const query=String(raw??'').normalize('NFKC').trim(),key=compact(query);
  if(!key||incompleteNames.has(key)||broadTerms.has(key))return 0;
  if(Object.keys(PUBLIC_SEARCH_RULES).some(id=>id.toLowerCase()===query.toLowerCase()))return 0;
  if(/\bNEWS[-_\s]?\d{3}\b/iu.test(query)||/(?:^|[\s/\\])[^\s/\\]+\.(?:txt|eml|msg|json|html?|png|jpe?g|pdf|zip|mp3)(?:$|[\s?])/iu.test(query))return 0;
  if([doc.title?.zh,doc.title?.en].some(title=>title&&aliasMatches(query,title)))return 8;
  let score=0;
  for(const groups of PUBLIC_SEARCH_RULES[doc.id].alternatives) {
    if(groups.every(aliases=>aliases.some(alias=>aliasMatches(query,alias))))score=Math.max(score,2+groups.length);
  }
  return score;
}
export function publicSearchMarks(id) {return ({
  "CH7-NEWS-METEORITE":["雪梨镇陨石","黑松农场","Snowley meteorite","Black Pine Farm"],
  "CH7-NEWS-FARM":["黑松农场","北岭土地管理公司","Black Pine Farm","North Ridge Land Management Company"],
  "CH7-NEWS-NORTH-RIDGE":["北岭土地管理公司","斯蒂芬迪伦","North Ridge Land Management Company","Stephen Dylan"],
  "CH7-DYLAN-BIOGRAPHY":["斯蒂芬迪伦","Stephen Dylan","升位","Ascension"]
})[id]||PUBLIC_SEARCH_RULES[id]?.marks||[];}
export function searchMarkPattern(term) {
  if(/[\p{Script=Han}]/u.test(term))return [...compact(term)].map(escape).join('[\\s\\u00b7]*');
  const words=term.normalize('NFKC').match(/[a-z0-9]+/gi)||[];
  return `\\b${words.map(escape).join('[\\s\\p{P}\\p{S}]*')}\\b`;
}
