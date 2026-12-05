import {GUIDE_STEPS as STEPS,GUIDE_STEP_COUNTS as COUNTS} from './investigation-guide-data.js';
import {BY_ID} from './chapter-data.js';
import {availableChapter,canRead,search} from './chapter-model.js';
import {ANNIE_QUESTIONS,visibleAnnieQuestions,annieQuestionVerified} from './annie-model.js';
import {NORA_QUESTIONS,noraQuestionVerified,noraComplete} from './nora-model.js';
import {VIETY_QUESTIONS,visibleVietyQuestions,vietyQuestionVerified,vietyStarted,vietyComplete} from './viety-model.js';
import {MATTHEW_QUESTIONS,matthewQuestionVerified,policeInstalled,searchPoliceDocuments} from './matthew-model.js';
import {CHAPTER_SIX_QUESTIONS,chapterSixQuestionVerified} from './chapter-six-model.js';
import {veraSiteAuthenticated,veraSiteAvailable} from './vera-model.js';
import {chapterLabel} from './chapter-names.js';
export const GUIDE_STEPS=STEPS;
export const GUIDE_STEP_COUNTS=COUNTS;
export const GUIDE_KEY='stillwater-xueli-guide:v1';
export const EYE_INTRODUCTION_DURATION=3600;
export const freshGuide=()=>({schema:1,open:false,selection:'current',line:'vera',recentDoc:null,tracks:{},found:{},chapterSevenDialogue:[],eyeIntroduction:{ready:false,elapsed:0,done:false}});
export function restoreGuide(raw){
 const out=freshGuide();if(raw?.schema!==1)return out;
 if(raw.eyeIntroduction?.ready===true){const elapsed=Number(raw.eyeIntroduction.elapsed);out.eyeIntroduction={ready:true,elapsed:Number.isFinite(elapsed)?Math.max(0,Math.min(EYE_INTRODUCTION_DURATION,elapsed)):0,done:raw.eyeIntroduction.done===true||elapsed>=EYE_INTRODUCTION_DURATION};if(out.eyeIntroduction.done)out.eyeIntroduction.elapsed=EYE_INTRODUCTION_DURATION;}
 out.recentDoc=BY_ID[raw.recentDoc]?raw.recentDoc:null;
 out.chapterSevenDialogue=(Array.isArray(raw.chapterSevenDialogue)?raw.chapterSevenDialogue:[]).filter(v=>typeof v?.id==='string').slice(-12).map(v=>({id:v.id.slice(0,80),shown:Math.max(0,Math.min(20,Math.trunc(Number(v.shown)||0))),lastAt:Number.isFinite(v.lastAt)?v.lastAt:0}));
 out.open=raw.open===true;out.selection=raw.selection==='current'||[1,2,3,4,5,6,7].includes(Number(raw.selection))?String(raw.selection):'current';out.line=raw.line==='hotel'?'hotel':'vera';
 for(const [track,value]of Object.entries(raw.tracks||{}))if(/^([1-5]:main|6:(vera|hotel))$/.test(track)&&GUIDE_STEPS.some(s=>s.id===value?.step))out.tracks[track]={step:value.step,level:Math.max(1,Math.min(3,Number(value.level)||1))};
 for(const id of Object.keys(raw.found||{}))if(BY_ID[id]&&raw.found[id]===true)out.found[id]=true;
 return out;
}
export function advanceEyeIntroduction(memo,{delivered=false,visible=false,ms=0}={}){
 const eye=memo.eyeIntroduction;
 if(!eye.ready){if(!delivered)return false;eye.ready=true;return true;}
 if(eye.done||!visible||!Number.isFinite(ms)||ms<=0)return false;
 eye.elapsed=Math.min(EYE_INTRODUCTION_DURATION,eye.elapsed+ms);eye.done=eye.elapsed===EYE_INTRODUCTION_DURATION;return true;
}
export const eyeIntroductionWhite=memo=>memo.eyeIntroduction.ready&&!memo.eyeIntroduction.done&&Math.floor(memo.eyeIntroduction.elapsed/600)%2===1;
export function guideQuestionVerified(state,family,id){
 if(family==='churen')return state.completed===true;
 if(family==='annie')return annieQuestionVerified(state,id);
 if(family==='nora')return noraQuestionVerified(state,id);
 if(family==='viety')return vietyQuestionVerified(state,id);
 if(family==='matthew')return matthewQuestionVerified(state,id);
 return chapterSixQuestionVerified(state,id);
}
const question=(state,op)=>op.family==='churen'?{id:1}:({annie:visibleAnnieQuestions(state),nora:NORA_QUESTIONS,viety:visibleVietyQuestions(state),matthew:MATTHEW_QUESTIONS,vera:CHAPTER_SIX_QUESTIONS,hotel:CHAPTER_SIX_QUESTIONS})[op.family]?.find(q=>q.id===op.question);
const scopedDone=(state,step)=>step.review?.ids.every(id=>guideQuestionVerified(state,step.review.family,id))===true;
export function guideStepDone(state,memo,step){
 const op=step.operation;
 if(step.chapter===1&&state.completed&&!step.afterReview)return true;
 if(scopedDone(state,step))return true;
 if(op.kind==='read')return state.read.includes(op.target)||(step.leadTo||[]).some(id=>state.read.includes(id)||memo.found[id]);
 if(op.kind==='file')return state.matthew.filedSources.includes(op.target);
 if(op.kind==='review')return guideQuestionVerified(state,op.family,op.question);
 if(op.kind==='install')return op.app==='viety'?vietyStarted(state):policeInstalled(state);
 if(op.kind==='password')return veraSiteAuthenticated(state);
 return state.chapterSix?.entered===true;
}
export function guideStepAvailable(state,step){
 const op=step.operation;
 if(step.chapter>availableChapter(state))return false;
 if((step.requires||[]).some(id=>!state.read.includes(id)))return false;
 if(op.kind==='read')return canRead(state,op.target);
 if(op.kind==='file')return canRead(state,op.target)&&state.read.includes(op.target);
 if(op.kind==='review')return !!question(state,op)&&op.sources.every(id=>canRead(state,id));
 if(op.kind==='install')return op.app==='viety'?noraComplete(state):vietyComplete(state);
 if(op.kind==='password')return veraSiteAvailable(state)&&state.read.includes('CH6-NEWS-03');
 return availableChapter(state)===6;
}
export function nextGuideStep(state,memo,chapter=availableChapter(state),line='main'){
 const wanted=chapter===6?line==='hotel'?'hotel':'vera':'main';
 const pending=GUIDE_STEPS.filter(step=>step.chapter===chapter&&(step.line===wanted||step.line==='entry')&&!guideStepDone(state,memo,step)&&guideStepAvailable(state,step));
 const recent=state.doc&&state.read.includes(state.doc)?state.doc:memo.recentDoc;
 const ready=step=>step.operation.kind==='review'&&step.operation.sources.every(id=>state.read.includes(id));
 const nextFrom=pending.find(step=>(Array.isArray(step.from)?step.from:[step.from]).includes(recent)||step.operation.kind==='file'&&step.operation.target===recent);if(nextFrom)return nextFrom;
 const nearbyReview=pending.find(step=>ready(step)&&step.operation.sources.includes(recent));if(nearbyReview)return nearbyReview;
 const review=pending.find(step=>step.operation.kind==='review');
 if(review&&review.operation.sources.every(id=>state.read.includes(id)))return review;
 return pending[0]||null;
}
export function guideTrack(state,memo){
 const maximum=availableChapter(state),chapter=memo.selection==='current'?maximum:Math.min(maximum,Number(memo.selection)||maximum),line=chapter===6?memo.line:'main',key=chapter+':'+line;
 const step=nextGuideStep(state,memo,chapter,line),saved=memo.tracks[key];
 return {chapter,line,key,step,level:step&&saved?.step===step.id?saved.level:1};
}
export function syncGuideProgress(state,memo){
 let changed=false;
 if(!state.doc&&state.app==='browser'&&state.searchShown)changed=recordGuideSearch(state,memo,'web',state.query)||changed;
 if(!state.doc&&state.app==='police'&&state.matthew?.searchShown)changed=recordGuideSearch(state,memo,'police',state.matthew.query,state.matthew.section)||changed;
 if(state.doc&&state.read.includes(state.doc)&&memo.recentDoc!==state.doc){memo.recentDoc=state.doc;changed=true;}
 const track=guideTrack(state,memo);if(!track.step)return changed;
 if(memo.tracks[track.key]?.step===track.step.id)return changed;
 memo.tracks[track.key]={step:track.step.id,level:1};return true;
}
export function recordGuideSearch(state,memo,system,query,section='cases'){
 const results=system==='web'?search(state,query):searchPoliceDocuments(state,section,query);let changed=false;
 for(const doc of results)if(!memo.found[doc.id]){memo.found[doc.id]=true;changed=true;}
 return changed;
}
const appLabel=(system,lang)=>({web:['资料搜索','Source search'],police:['警局内部终端','Police terminal'],viety:['VIETY','VIETY'],local:['文件','Files'],link:['网站','the website']})[system]?.[lang==='en'?1:0]||'';
const title=(id,lang)=>BY_ID[id]?.title[lang]||'';
export function guideCopy(state,memo,step,lang='zh'){
 const en=lang==='en',op=step.operation,heading=chapterLabel(step.chapter,lang);
 if(op.kind==='read'){
  const name=title(op.target,lang),app=op.system==='local'&&BY_ID[op.target].entryPoint==='mail'?(en?'Mail':'邮件'):appLabel(op.system,lang);
  let explicit;
  if(op.query){const query=op.query[lang],section=op.section?({cases:['案件档案','Case files'],evidence:['证物记录','Evidence records'],mail:['内部邮件','Internal mail']})[op.section][en?1:0]:'';
   explicit=en?`Open ${app}${section?', '+section:''}, search “${query}” and read “${name}”.`:`打开${app}${section?'，进入'+section:''}，搜索「${query}」，阅读《${name}》。`;
   if(memo.found[op.target])explicit=(en?`You have already found this result. Open “${name}” in ${app}${section?', '+section:''}; use “${query}” again only if you need to locate it.`:`你已经搜到过这份资料。回到${app}${section?'的'+section:''}结果中打开《${name}》；若结果已切走，可用「${query}」重新定位。`);
  }else if(op.system==='link')explicit=en?`On the unlocked website, open “${name}” from its own list of posts or notes.`:`在已打开的网站内，从文章或笔记列表选择《${name}》。`;
  else if(op.system==='viety')explicit=en?`Open VIETY and read “${name}” in Public information. Use Source search for further queries.`:`打开VIETY，在公开介绍中阅读《${name}》。后续检索仍使用「资料搜索」。`;
  else explicit=en?`Open ${app}${op.target==='local-investigation-note'?', My Documents, Unsorted':''} and read “${name}”.`:`打开${app}${op.target==='local-investigation-note'?' → 我的文档 → 未整理':''}，阅读《${name}》。`;
  const origin=(Array.isArray(step.from)?step.from:[step.from]).find(id=>state.read.includes(id));
  if(origin)explicit=(en?`You have read “${title(origin,lang)}”. Revisit its clue if you missed the name or reference. `:`你已打开过《${title(origin,lang)}》。如果漏看了名称或编号，可以回到对应段落重新查看。`)+explicit;
  return [...step.copy.map(copy=>copy[lang]),explicit];
 }
 if(op.kind==='file')return en?['Keep this report somewhere you can find it again.','The contact asked you to keep the report in a particular local folder.','Open the report about the missing homicide evidence, click Place in folder at its bottom, choose My Documents, Unresolved cases, and confirm. This hint does not file it for you.']:['把这份报道留在之后还能找到的地方。','联系人要求你把报道存到一个指定的本地文件夹。','打开警方弄丢命案证物的报道，点击文末的放入文件夹，选择我的文档里的未结案件，再确认。提示不会替你归档。'];
 if(op.kind==='review'){
  const sources=op.sources.map(id=>en?`“${title(id,lang)}”`:`《${title(id,lang)}》`).join(en?', ':'、'),q=question(state,op),prompt=q?.prompt?.[lang];
  return en?['The evidence can now be compared with an unanswered question.',`Review ${sources}. ${op.focus.en}`,`Open Casebook, ${heading}${op.family==='churen'?'':', question '+op.question}. ${prompt?prompt+' ':''}${op.focus.en} Choose your answers and click Submit for review; viewing this hint does not submit anything.`]:['可以把手里的证据与尚未核对的问题对应起来。',`回看${sources}。${op.focus.zh}`,`打开调查笔记，选择${heading}${op.family==='churen'?'':'的第'+op.question+'题'}。${op.focus.zh}手动选择答案，再点提交核对；查看提示不会代为提交。`];
 }
 if(op.kind==='install')return en?['The next stage needs its desktop program.',`The ${op.app==='viety'?'VIETY':'Police terminal'} download is unlocked. Check its existing pixel download window.`,`Resume the ${op.app==='viety'?'VIETY download from the completed chapter-three Casebook':'Police terminal download from the chapter-five Casebook or its program attachment in WeChat'}. Keep the remote PC open until the bar reaches 100%, then open its desktop icon.`]:['下一段调查需要相应的桌面软件。',`${op.app==='viety'?'VIETY':'警局内部终端'}下载已经解锁，查看原来的像素下载窗口。`,`从${op.app==='viety'?'「调查笔记」已完成的第三章继续VIETY下载':'「调查笔记」的第五章或「微信」中的程序附件继续警局内部终端下载'}，保持远程电脑开启直到进度100%，再打开桌面图标。`];
 if(op.kind==='password')return en?['The password refers to something she told the public.', 'Revisit Vera’s interview and her favourite film. Use the original film, not its sequel.', 'At Vera’s private website, enter the original English title: Chrysanthemum Hero and the Peach Blossom Beast. Spaces and letter case are ignored. Unlock the site yourself; this hint does not enter a password.']:['密码与她公开提到的爱好有关。','重看维拉采访里最喜欢的电影，使用原作，不是后来重映的续作。','在维拉私人网站输入原作英文片名：Chrysanthemum Hero and the Peach Blossom Beast。空格和大小写不影响验证；提示不会自动输入或解锁。'];
 return en?['A new investigation has become available.','The six chapter-five questions have been reviewed. Open the next chapter from Casebook.',`Open Casebook and select ${heading}. This enables the existing new-mail access and notice; viewing this hint alone does not enter the chapter.`]:['新的调查已经可以开始。','第五章六题已核对，可以从调查笔记进入下一章。',`打开调查笔记，选择${heading}。进入后会开放原有的新邮件权限；查看提示本身不会进入章节。`];
}
