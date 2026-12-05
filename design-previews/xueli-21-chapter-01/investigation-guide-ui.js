import {GUIDE_KEY,freshGuide,restoreGuide,guideTrack,syncGuideProgress,recordGuideSearch,guideCopy,advanceEyeIntroduction,eyeIntroductionWhite} from './investigation-guide-model.js';
import {chapterEightStarted} from './chapter-eight-model.js';
import {availableChapter} from './chapter-model.js';
import {chapterLabel} from './chapter-names.js';
import {CHAPTER_SEVEN_EYE_OPENING} from './chapter-seven-data.js';
import {chapterSevenEyeBlink,chapterSevenHint,chapterSevenEntered,chapterSevenAppsRevealed,chapterSevenHintCopy,CHAPTER_SEVEN_HINT_IDS} from './chapter-seven-model.js';
export const HINT_EYE_FILE='desktop-icons/silk/eye.png';
export function createInvestigationGuide({getState,onChapterSevenEyeClick=()=>{},eyeIntroductionReady=()=>false,onEyeIntroductionReady=()=>{}}){
 let memo=freshGuide(),stamp='';try{memo=restoreGuide(JSON.parse(localStorage.getItem(GUIDE_KEY)));}catch{}
 const launcher=document.createElement('button');launcher.className='guide-launcher';launcher.dataset.guideOpen='';launcher.type='button';launcher.setAttribute('aria-haspopup','dialog');
 const panel=document.createElement('section');panel.className='investigation-guide';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','false');panel.setAttribute('aria-labelledby','investigation-guide-title');panel.hidden=true;
 document.body.append(launcher,panel);
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const t=(zh,en)=>getState().lang==='en'?en:zh;
 const save=()=>{try{localStorage.setItem(GUIDE_KEY,JSON.stringify(memo));}catch{}};
 let eyeTimer=null,lastEyeTick=null,eyeWasVisible=false;
 const stopEyeTimer=()=>{if(eyeTimer!==null)clearInterval(eyeTimer);eyeTimer=null;lastEyeTick=null;eyeWasVisible=false;};
 function syncEyeIntroduction(){
  const state=getState(),visible=!launcher.hidden&&!document.hidden&&!chapterSevenEntered(state)&&!chapterEightStarted(state)&&state.workspace==='computer'&&!!launcher.getClientRects().length&&!document.querySelector('dialog[open]');
  const now=Date.now(),ms=visible&&eyeWasVisible&&lastEyeTick!==null?Math.min(250,Math.max(0,now-lastEyeTick)):0;
  const before={...memo.eyeIntroduction};lastEyeTick=now;eyeWasVisible=visible;
  advanceEyeIntroduction(memo,{delivered:eyeIntroductionReady(),visible,ms});
  const eye=memo.eyeIntroduction;
  if(before.ready!==eye.ready||before.done!==eye.done||Math.floor(before.elapsed/600)!==Math.floor(eye.elapsed/600))save();
  if(!before.ready&&eye.ready)queueMicrotask(onEyeIntroductionReady);
  launcher.classList.toggle('eye-introduction-white',visible&&eyeIntroductionWhite(memo));
  if(eye.ready&&!eye.done&&visible){if(eyeTimer===null)eyeTimer=setInterval(syncEyeIntroduction,100);}
  else stopEyeTimer();
 }
 function placeLauncher(){
  const objective=document.querySelector('.objective');
  if(objective?.getClientRects().length){
   if(launcher.parentElement!==objective)objective.prepend(launcher);
   launcher.style.position='absolute';launcher.style.left='calc(100% + 16px)';launcher.style.top='50%';launcher.style.bottom='auto';launcher.style.transform='translateY(-50%)';
  }else{
   if(launcher.parentElement!==document.body)document.body.append(launcher);
   launcher.style.position='fixed';launcher.style.left='20px';launcher.style.top='72px';launcher.style.bottom='auto';launcher.style.transform='none';
  }
 }
 function sync(){
  if(chapterEightStarted(getState())){launcher.hidden=true;panel.hidden=true;stopEyeTimer();launcher.classList.remove('eye-introduction-white');return;}
  const state=getState(),visible=state.introSeen&&state.workspace==='computer'&&document.body.dataset.site!=='intro';launcher.hidden=!visible;panel.hidden=!visible||!memo.open||(chapterSevenEntered(state)&&!chapterSevenAppsRevealed(state));
  const label=chapterSevenEntered(state)?CHAPTER_SEVEN_EYE_OPENING.title[state.lang]:t('下一步是什么！',"What's next!");launcher.setAttribute('aria-label',label);launcher.title=label;
  const icon=globalThis.XueliAssets?.[HINT_EYE_FILE]||HINT_EYE_FILE;
  if(launcher.dataset.language!==getState().lang){launcher.dataset.language=getState().lang;launcher.innerHTML=`<img src="${esc(icon)}" width="64" height="64" alt=""><span>${label}</span>`;}
  if(visible)placeLauncher();
  syncEyeIntroduction();
  launcher.classList.toggle('needs-chapter-seven-hint',visible&&chapterSevenEyeBlink(state));
  if(syncGuideProgress(state,memo))save();if(panel.hidden)return;
  if(chapterSevenEntered(state)){
   const hint=chapterSevenHint(state,state.lang),rank=hint?CHAPTER_SEVEN_HINT_IDS.indexOf(hint.id):CHAPTER_SEVEN_HINT_IDS.length,now=Date.now();
   memo.chapterSevenDialogue=memo.chapterSevenDialogue.filter(v=>CHAPTER_SEVEN_HINT_IDS.indexOf(v.id)>=0&&CHAPTER_SEVEN_HINT_IDS.indexOf(v.id)<=rank);
   if(hint&&!memo.chapterSevenDialogue.some(v=>v.id===hint.id)){memo.chapterSevenDialogue.push({id:hint.id,shown:1,lastAt:now});save();}
   const linesFor=v=>{const copy=chapterSevenHintCopy(v.id,state.lang);return copy.lines||[...copy.quote.split(/\n+/).filter(Boolean),copy.keyword];};
   const latest=memo.chapterSevenDialogue.at(-1),pending=latest&&latest.shown<linesFor(latest).length;
   if(pending&&now-latest.lastAt>=900){latest.shown++;latest.lastAt=now;save();}
   const next='chapter7-dialogue:'+state.lang+':'+memo.chapterSevenDialogue.map(v=>v.id+':'+v.shown).join(',');if(stamp===next)return;stamp=next;
   const old=panel.querySelector('.chapter-seven-guide-log'),follow=!old||old.scrollHeight-old.scrollTop-old.clientHeight<60;
   panel.innerHTML=`<header class="guide-titlebar"><strong id="investigation-guide-title">${label}</strong><button type="button" data-guide-close aria-label="${t('关闭提示','Close guide')}">×</button></header><div class="guide-content chapter-seven-guide-log" role="log" aria-live="polite">${memo.chapterSevenDialogue.map(v=>{const lines=linesFor(v),copy=chapterSevenHintCopy(v.id,state.lang);return lines.slice(0,v.shown).map((line,index)=>`<p class="chapter-seven-guide-bubble ${!copy.lines&&index===lines.length-1?'chapter-seven-hint-keyword':''}">${esc(line)}</p>`).join('');}).join('')}${latest&&latest.shown<linesFor(latest).length?'<span class="chapter-seven-guide-typing" aria-hidden="true"><i></i><i></i><i></i></span>':''}</div>`;
   if(follow){const log=panel.querySelector('.chapter-seven-guide-log');log.scrollTop=log.scrollHeight;}
   return;
  }
  const track=guideTrack(state,memo),lang=state.lang==='en'?'en':'zh',maximum=availableChapter(state),nextStamp=[lang,maximum,memo.selection,memo.line,track.step?.id,track.level,track.step?.operation.target&&memo.found[track.step.operation.target]].join(':');
  if(stamp===nextStamp)return;stamp=nextStamp;
  const copy=track.step?guideCopy(state,memo,track.step,lang):[],grades=[t('一级 模糊提示','Level 1: A nudge'),t('二级 方向提示','Level 2: Direction'),t('三级 明确提示','Level 3: Specific steps')];
  panel.innerHTML=`<header class="guide-titlebar"><strong id="investigation-guide-title">${label}</strong><button type="button" data-guide-close aria-label="${t('关闭提示','Close guide')}">×</button></header><div class="guide-content"><label for="guide-chapter">${t('调查进度','Investigation')}</label><select id="guide-chapter"><option value="current" ${memo.selection==='current'?'selected':''}>${t('当前调查','Current investigation')}</option>${Array.from({length:maximum},(_,i)=>i+1).map(id=>`<option value="${id}" ${Number(memo.selection)===id?'selected':''}>${esc(chapterLabel(id,lang))}</option>`).join('')}</select><h2>${esc(chapterLabel(track.chapter,lang))}</h2>${track.chapter===6?`<nav class="guide-lines" aria-label="${t('选择调查线','Choose an investigation line')}"><button type="button" data-guide-line="vera" aria-pressed="${memo.line==='vera'}">${t('继续调查维拉','Continue investigating Vera')}</button><button type="button" data-guide-line="hotel" aria-pressed="${memo.line==='hotel'}">${t('继续调查静水旅馆','Continue investigating Stillwater Hotel')}</button></nav>`:''}${track.step?`<div data-guide-step="${esc(track.step.id)}">${copy.slice(0,track.level).map((text,index)=>`<section class="guide-level" data-guide-level="${index+1}"><h3>${grades[index]}</h3><p>${esc(text)}</p></section>`).join('')}</div><button type="button" class="primary" data-guide-more ${track.level===3?'disabled':''}>${track.level===3?t('已显示明确提示','Specific steps shown'):t('再明确一点','Show a clearer hint')}</button>`:`<p class="guide-complete">${t('当前已开放的这部分调查已完成。你可以选择另一条线，或回看之前尚未核对的调查。','This part of the available investigation is complete. You can choose another line or revisit an earlier unfinished investigation.')}</p>`}</div>`;
 }
 launcher.addEventListener('click',()=>{memo.open=true;save();if(chapterSevenEntered(getState()))onChapterSevenEyeClick();stamp='';sync();panel.querySelector('[data-guide-close]')?.focus({preventScroll:true});});
 panel.addEventListener('click',event=>{
  if(event.target.closest('[data-guide-close]')){memo.open=false;save();sync();launcher.focus({preventScroll:true});return;}
  const line=event.target.closest('[data-guide-line]')?.dataset.guideLine;if(line){memo.line=line;save();stamp='';sync();return;}
  if(event.target.closest('[data-guide-more]')){const track=guideTrack(getState(),memo);if(track.step){memo.tracks[track.key]={step:track.step.id,level:Math.min(3,track.level+1)};save();stamp='';sync();}}
 });
 panel.addEventListener('change',event=>{if(event.target.id==='guide-chapter'){memo.selection=event.target.value;save();stamp='';sync();}});
 panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();memo.open=false;save();sync();launcher.focus({preventScroll:true});}});
 // Observe the real submitted searches before the app replaces their form nodes.
 document.addEventListener('submit',event=>{
  const form=event.target;if(!['search-form','police-search-form'].includes(form.id))return;
  const state=getState(),data=new FormData(form),system=form.id==='search-form'?'web':'police',query=String(data.get(system==='web'?'query':'policeQuery')||'').trim();
  if(recordGuideSearch(state,memo,system,query,state.matthew?.section)){save();stamp='';}
  queueMicrotask(sync);
 },true);
 const timer=setInterval(sync,500);globalThis.addEventListener('pagehide',save);globalThis.addEventListener('pagehide',()=>{clearInterval(timer);stopEyeTimer();},{once:true});
 return {sync,reset(){stopEyeTimer();memo=freshGuide();stamp='';launcher.classList.remove('eye-introduction-white');try{localStorage.removeItem(GUIDE_KEY);}catch{}sync();}};
}
