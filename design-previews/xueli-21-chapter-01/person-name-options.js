import {CHOICE_OPTIONS} from './notebook-choices.js';
// One complete person library for cross-chapter officer and Matthew questions.
// Existing chapter-specific choice lists and every previous answer remain intact.
const people=[
 ['walker','沃克','Walker','annie','安妮','Annie'],['walker','沃克','Walker','lucy','露西','Lucy'],
 ['miller','米勒','Miller','paul','保罗','Paul'],['cole','科尔','Cole','margaret','玛格丽特','Margaret'],
 ['green','格林','Green','martha','玛莎','Martha'],['ward','沃德','Ward','june','朱恩','June'],
 ['reed','里德','Reed','ada','艾达','Ada'],['hill','希尔','Hill','margaret','玛格丽特','Margaret'],
 [null,null,null,'ruth','露丝','Ruth'],['porter','波特','Porter','james','詹姆斯','James'],
 ['bell','贝尔','Bell','nora','诺拉','Nora'],['brooks','布鲁克斯','Brooks','daniel','丹尼尔','Daniel'],
 ['parker','帕克','Parker','noel','诺尔','Noel'],['long','龙','Long','vin-diesel','范迪塞尔','Vin Diesel'],
 ['reed','里德','Reed','matthew','马修','Matthew'],['hudson','哈德森','Hudson','thomas','托马斯','Thomas'],
 ['mercer','默瑟','Mercer','daniel','丹尼尔','Daniel'],['price','普莱斯','Price','alan','艾伦','Alan'],
 ['cole','科尔','Cole','brian','布莱恩','Brian'],['davis','戴维斯','Davis','frank','弗兰克','Frank'],
 ['pitt','皮特','Pitt','ellie','爱丽','Ellie'],['james','詹姆斯','James','georgia','乔治亚','Georgia'],
 ['chen','陈','Chen','vera','维拉','Vera'],['harris','哈里斯','Harris','peter','彼得','Peter'],['dylan','迪伦','Dylan','stephen','斯蒂芬','Stephen'],
];
const make=surname=>{
 const pool=new Map(CHOICE_OPTIONS[surname?'surname':'given'].map(o=>[o.id,o]));
 for(const [sid,sz,se,gid,gz,ge]of people){const id=surname?sid:gid;if(id){const label={zh:surname?sz:gz,en:surname?se:ge};pool.set(id,{id,label,aliases:[label.zh,label.en]});}}
 return [...pool.values()].sort((a,b)=>a.label.en.localeCompare(b.label.en,'en',{sensitivity:'base'}));
};
const pools={surname:make(true),given:make(false)};
export const globalPersonNameOptions=field=>pools[field==='surname'||field.endsWith('Surname')?'surname':'given'];
