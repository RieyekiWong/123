import {VERA_QUESTIONS,veraStarted,veraQuestionVerified,submitVera,veraAnswerOptions} from './vera-model.js';
import {CHOICE_OPTIONS} from './notebook-choices.js';
import {globalPersonNameOptions} from './person-name-options.js';

const text=(zh,en)=>({zh,en});
const norm=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
export const CHAPTER_SIX_QUESTIONS=[...VERA_QUESTIONS,
 {id:4,fields:['destination'],prompt:text('安妮·沃克最后去了哪里？','Where did Annie Walker last go?')},
 {id:5,fields:['orderSurname','orderGiven'],prompt:text('是谁下令带走了2007年前往静水旅馆的那位女士？','Who ordered the removal of the woman who visited Stillwater Hotel in 2007?')},
 {id:6,fields:['chiefSurname','chiefGiven'],prompt:text('谁是雪梨镇警察局局长？','Who is the chief of the Snowley Police Department?')},
];
const hotelQuestions=CHAPTER_SIX_QUESTIONS.filter(q=>q.id>3),fields=hotelQuestions.flatMap(q=>q.fields);
const accepted={destination:['hotel','静水旅馆','Stillwater Hotel'],orderSurname:['price','普莱斯'],orderGiven:['alan','艾伦'],chiefSurname:['dylan','迪伦'],chiefGiven:['stephen','斯蒂芬']};
const keys=Object.fromEntries(Object.entries(accepted).map(([f,values])=>[f,new Set(values.map(norm))]));
const correct=(answer,id)=>hotelQuestions.find(q=>q.id===id)?.fields.every(f=>keys[f].has(norm(answer?.[f])))===true;
export const freshChapterSix=()=>({draft:Object.fromEntries(fields.map(f=>[f,''])),reviews:{},entered:false,mailQueryNoticeShown:false});
export const chapterSixMailAvailable=state=>veraStarted(state)&&state.chapterSix?.entered===true;
export const chapterSixAnswerOptions=(state,field)=>!veraStarted(state)?[]:VERA_QUESTIONS.some(q=>q.fields.includes(field))?veraAnswerOptions(state,field):field==='destination'?CHOICE_OPTIONS.place:globalPersonNameOptions(field);
export const chapterSixDraft=(state,field)=>VERA_QUESTIONS.some(q=>q.fields.includes(field))?state.vera?.draft?.[field]:state.chapterSix?.draft?.[field];
export const chapterSixChoiceId=(state,field)=>chapterSixAnswerOptions(state,field).find(o=>[o.id,...o.aliases].some(v=>norm(v)===norm(chapterSixDraft(state,field))))?.id||'';
export const chapterSixQuestionVerified=(state,id)=>id<=3?veraQuestionVerified(state,id):veraStarted(state)&&correct(state.chapterSix?.reviews?.[id],id);
export const chapterSixComplete=state=>CHAPTER_SIX_QUESTIONS.every(q=>chapterSixQuestionVerified(state,q.id));
export function restoreChapterSix(raw,state){
 const out=freshChapterSix();
 for(const field of fields)out.draft[field]=typeof raw?.draft?.[field]==='string'?raw.draft[field].slice(0,500):'';
 if(!veraStarted(state))return out;
 out.entered=raw?.entered===true;
 out.mailQueryNoticeShown=out.entered&&raw?.mailQueryNoticeShown===true;
 for(const q of hotelQuestions)if(correct(raw?.reviews?.[q.id],q.id))out.reviews[q.id]=Object.fromEntries(q.fields.map(f=>[f,raw.reviews[q.id][f]]));
 return out;
}
export function enterChapterSix(state){
 if(!veraStarted(state)||state.chapterSix?.entered)return state;
 return {...state,chapterSix:{...restoreChapterSix(state.chapterSix,state),entered:true}};
}
export function acknowledgeChapterSixMailNotice(state){
 if(!chapterSixMailAvailable(state)||state.chapterSix.mailQueryNoticeShown)return state;
 return {...state,chapterSix:{...state.chapterSix,mailQueryNoticeShown:true}};
}
export function submitChapterSix(state){
 if(!veraStarted(state))return {state,ok:false,errors:[1,2,3,4,5,6]};
 const veraResult=submitVera(state),chapterSix=restoreChapterSix(state.chapterSix,state),next={...veraResult.state,chapterSix},errors=[...veraResult.errors];
 for(const q of hotelQuestions){if(correct(chapterSix.draft,q.id))chapterSix.reviews[q.id]=Object.fromEntries(q.fields.map(f=>[f,chapterSix.draft[f]]));else errors.push(q.id);}
 return {state:next,ok:chapterSixComplete(next),errors};
}
