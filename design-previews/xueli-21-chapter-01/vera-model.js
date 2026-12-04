import {matthewComplete,policeInstalled} from './matthew-model.js';
import {globalPersonNameOptions} from './person-name-options.js';
const text=(zh,en)=>({zh,en}),norm=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
export const veraStarted=state=>matthewComplete(state);
// Lines share the chapter entry condition, never another line's completion.
export const CHAPTER_SIX_LINES=[{id:'vera',title:text('维拉·陈','Vera Chen')},{id:'hotel',title:text('静水旅馆','Stillwater Hotel')}];
export const chapterSixAvailableLines=state=>veraStarted(state)?CHAPTER_SIX_LINES:[];
export const VERA_QUESTIONS=[
 {id:1,fields:['company','personSurname','personGiven'],prompt:text('2007年7月，哪家公司向《雪梨镇晚报》转交了谁的自拍视频？','In July 2007, which company passed whose self-recorded video to Snowley Evening News?')},
 {id:2,fields:['helperSurname','helperGiven'],prompt:text('谁在暗中帮助维拉·陈调查彼得·哈里斯的失踪案？','Who was secretly helping Vera Chen investigate Peter Harris’s disappearance?')},
 {id:3,fields:['approverSurname','approverGiven'],prompt:text('是谁一直拒绝重新调查彼得·哈里斯的失踪案？','Who kept refusing to reopen the investigation into Peter Harris’s disappearance?')},
];
const fields=VERA_QUESTIONS.flatMap(q=>q.fields);
export const freshVera=()=>({draft:Object.fromEntries(fields.map(f=>[f,''])),reviews:{},siteUnlocked:false});
const option=(id,zh,en)=>({id,label:text(zh,en),aliases:[zh,en]});
const companies=[option('black-pine','黑松信息服务公司','Black Pine Information Services'),option('grey-crow','灰鸦调查事务所','Grey Crow Investigation Agency'),option('lake-facilities','湖区设施管理公司','Lake District Facilities Management Company'),option('lake-foundation','湖区就业援助基金会','Lake District Employment Assistance Foundation')];
export const veraAnswerOptions=(state,field)=>!veraStarted(state)?[]:field==='company'?companies:globalPersonNameOptions(field);
export const veraChoiceId=(state,field,raw=state.vera?.draft?.[field])=>veraAnswerOptions(state,field).find(o=>[o.id,...o.aliases].some(v=>norm(v)===norm(raw)))?.id||'';
const accepted={company:['black-pine','黑松信息服务公司','Black Pine Information Services'],personSurname:['harris','哈里斯'],personGiven:['peter','彼得'],helperSurname:['reed','里德'],helperGiven:['matthew','马修'],approverSurname:['price','普莱斯'],approverGiven:['alan','艾伦']};
const keys=Object.fromEntries(Object.entries(accepted).map(([f,values])=>[f,new Set(values.map(norm))]));
const correct=(answer,id)=>VERA_QUESTIONS.find(q=>q.id===id)?.fields.every(f=>keys[f].has(norm(answer?.[f])))===true;
const draft=raw=>Object.fromEntries(fields.map(f=>[f,typeof raw?.[f]==='string'?raw[f].slice(0,500):'']));
export const veraQuestionVerified=(state,id)=>veraStarted(state)&&correct(state.vera?.reviews?.[id],id);
export const veraComplete=state=>VERA_QUESTIONS.every(q=>veraQuestionVerified(state,q.id));
export const veraSiteAvailable=state=>veraStarted(state)&&state.read.includes('CH6-NEWS-02');
export const veraSiteAuthenticated=state=>veraSiteAvailable(state)&&state.vera?.siteUnlocked===true;
export const veraWarningAvailable=state=>veraStarted(state)&&policeInstalled(state)&&state.read.includes('CH6-POLICE-MP-1999-041')&&state.read.includes('CH6-POLICE-018');
export function restoreVera(raw,state){
 const out={...freshVera(),draft:draft(raw?.draft)};if(!veraStarted(state))return out;
 for(const q of VERA_QUESTIONS)if(correct(raw?.reviews?.[q.id],q.id))out.reviews[q.id]=Object.fromEntries(q.fields.map(f=>[f,raw.reviews[q.id][f]]));
 out.siteUnlocked=veraSiteAvailable(state)&&raw?.siteUnlocked===true;return out;
}
export function submitVera(state){
 if(!veraStarted(state))return {state,ok:false,errors:[1,2,3]};
 const vera=restoreVera(state.vera,state),next={...state,vera},errors=[];
 for(const q of VERA_QUESTIONS){if(correct(vera.draft,q.id))vera.reviews[q.id]=Object.fromEntries(q.fields.map(f=>[f,vera.draft[f]]));else errors.push(q.id);}
 return {state:next,ok:veraComplete(next),errors};
}
export function unlockVeraSite(state,password){
 const normalized=String(password??'').normalize('NFKC').toLowerCase().replace(/\s+/gu,'');
 if(!veraSiteAvailable(state)||normalized!=='chrysanthemumheroandthepeachblossombeast')return {state,ok:false};
 return {state:{...state,vera:{...state.vera,siteUnlocked:true}},ok:true};
}
