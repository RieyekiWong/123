import {CHAPTER_SEVEN_OPENING,CHAPTER_SEVEN_DOCUMENTS} from './chapter-seven-data.js';
import {chapterLabel,chapterTitle} from './chapter-names.js';
import {enterChapterSeven,startChapterSevenCountdown,chapterSevenEventActive,chapterSevenEntered,chapterSevenCountdownStarted,chapterSevenRemaining,chapterSevenClock,automaticChapterSevenChoice,SECOND_CURSOR_FILE,CHAPTER_SEVEN_QUESTIONS,CHAPTER_SEVEN_OPTIONS,chapterSevenQuestionVerified,chapterSevenSpecialText,openChapterSevenDropdown,focusChapterSevenTyping,advanceChapterSevenTyping,finishChapterSevenTyping} from './chapter-seven-model.js';

export const CHAPTER_SEVEN_SCENE_TIMING=Object.freeze({move:1000,clickWait:500,character:220,englishScale:0.7,promptHold:1200,answerHold:2500,update:50});
export function chapterSevenCharacterDelay(text,index,lang='zh',answer=false){
 const base=CHAPTER_SEVEN_SCENE_TIMING.character*(lang==='en'?CHAPTER_SEVEN_SCENE_TIMING.englishScale:1)+(answer?30:0);
 const variation=[-20,15,30,-5,0,25,10,-15][(index+(answer?3:0))%8];
 const punctuation=/[,!?，。！？;；:：]/;
 let delay=base+variation;
 if(lang==='en'&&/\s/.test(text[index]||''))delay*=0.65;
 if(index>0&&(index+(answer?2:0))%7===4)delay+=120;
 if(punctuation.test(text[index]||''))delay+=140;
 if(index>0&&punctuation.test(text[index-1]))delay+=160;
 return Math.round(Math.max(70,delay));
}

export function emergencyFileView(doc,{t,local,escape}){
 const keyword=t('雪梨镇陨石','Snowley meteorite');
 const text=local(doc.text).split(keyword).map(escape).join(`<strong>${keyword}</strong>`);
 return `<nav class="browser-nav"><button class="text-button" data-action="back-to-index">${t('← 文件夹','← Files')}</button></nav><article class="reader emergency-note" data-document="CH7-URGENT"><h1 tabindex="-1">${escape(local(doc.title))}</h1><pre class="emergency-copy">${text}</pre></article>`;
}
export function chapterSevenNotebookView({state,t,local,escape,feedback}){
 return `<section class="casebook"><h1 tabindex="-1">${t(chapterLabel(7),chapterLabel(7,'en'))}</h1><form id="chapter-seven-form" novalidate>${CHAPTER_SEVEN_QUESTIONS.map(q=>`<fieldset class="annie-question" data-question="${q.id}"><legend>${String(q.id).padStart(2,'0')} ${escape(local(q.prompt))}</legend><label class="sr-only" for="chapter-seven-${q.field}">${escape(local(q.prompt))}</label><select id="chapter-seven-${q.field}" data-chapter-seven-field="${q.field}"><option value="">${t('请选择','Choose…')}</option>${CHAPTER_SEVEN_OPTIONS[q.field].map(([id,zh,en])=>`<option value="${id}" ${state.chapterSeven.draft[q.field]===id?'selected':''}>${escape(t(zh,en))}</option>`).join('')}</select>${chapterSevenQuestionVerified(state,q.id)?`<span class="reviewed-answer">${t('已核对','Reviewed')}</span>`:''}</fieldset>`).join('')}<button class="primary" type="submit">${t('提交核对','Submit for review')}</button>${feedback?`<p id="chapter-seven-feedback" role="status">${feedback.errors.length?t('本次提交还需查证的题目：','Questions to investigate further: ')+feedback.errors.map(id=>String(id).padStart(2,'0')).join(t('、',', ')):t('当前题目已核对。','The current questions have been reviewed.')}</p>`:''}</form></section>`;
}

export function createChapterSevenUI({getState,setState,persist,openSource,showComputer,opening,presentOpening,announceCountdown,onAutomaticClick=()=>{},onAutomaticTyping=()=>{},casebookNavigation=()=>''}){
 const timer=document.createElement('aside');timer.className='chapter-seven-clock';timer.hidden=true;timer.setAttribute('role','timer');timer.setAttribute('aria-live','off');
 const scene=document.createElement('aside');scene.className='notebook-panel chapter-seven-scene';scene.hidden=true;scene.setAttribute('role','dialog');scene.setAttribute('aria-modal','true');
 const pointer=document.createElement('img');pointer.className='chapter-seven-second-cursor';pointer.hidden=true;pointer.alt='';pointer.width=20;pointer.height=28;pointer.draggable=false;pointer.setAttribute('aria-hidden','true');
 document.body.append(timer,pointer);
 let syncing=false,phaseKey='',automatic=false,controlled=false,priorRootInert=false,priorTabsInert=false,lastFrameAt=null,lastSavedAt=0,pointerFrame=null;
 // A tab-local presentation checkpoint; the investigation save schema stays intact.
 // Review builders replace this existing game-key prefix along with the other keys.
 const timingKey='stillwater-xueli-sample:v1:chapter-seven-scene-timing';
 const progress=s=>{const d=s.chapterSeven;return {phase:d.phase,dropdownOpened:d.dropdownOpened,promptCharacters:d.promptCharacters,typedCharacters:d.typedCharacters,typingFocused:d.typingFocused,typingComplete:d.typingComplete};};
 const token=s=>s.chapterSeven.enteredAt+':'+s.chapterSeven.startedAt;
 const stages=new Set(['','move-open','wait-open','move-choose','wait-choose','prompt','prompt-hold','move-focus','wait-focus','answer','answer-hold']);
 const freshFrame=()=>({version:1,token:token(getState()),lang:getState().lang,progress:progress(getState()),stage:'',elapsed:0,from:null,target:null,point:null});
 let frame=freshFrame();
 try{
  const saved=JSON.parse(sessionStorage.getItem(timingKey)||'null'),s=getState(),p=progress(s);
  if(saved?.version===1&&saved.token===token(s)&&stages.has(saved.stage)&&Number.isFinite(saved.elapsed)&&saved.elapsed>=0&&saved.elapsed<10000&&saved.progress?.phase===p.phase&&saved.progress.dropdownOpened===p.dropdownOpened&&saved.progress.typingFocused===p.typingFocused&&(['zh','en'].includes(saved.lang))&&(saved.lang!==s.lang||JSON.stringify(saved.progress)===JSON.stringify(p)))frame=saved;
 }catch{}
 if(frame.point){pointer.style.left=frame.point.x+'px';pointer.style.top=frame.point.y+'px';}
 const patch=changes=>{setState({...getState(),chapterSeven:{...getState().chapterSeven,...changes}});persist();};
 const t=(zh,en)=>getState().lang==='en'?en:zh;
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function controlPlayer(active){
  const root=document.querySelector('#root'),tabs=document.querySelector('#workspace-tabs');
  if(active===controlled)return;
  if(active){priorRootInert=root.inert;priorTabsInert=tabs.inert;root.inert=true;tabs.inert=true;}
  else{root.inert=priorRootInert;tabs.inert=priorTabsInert;}
  controlled=active;
 }
 function saveFrame(force=false){
  if(!['question-1','question-2'].includes(getState().chapterSeven.phase))return;
  const now=Date.now();frame.token=token(getState());frame.lang=getState().lang;frame.progress=progress(getState());
  if(!force&&now-lastSavedAt<200)return;
  try{sessionStorage.setItem(timingKey,JSON.stringify(frame));lastSavedAt=now;}catch{}
 }
 function paintPointer(){
  pointerFrame=null;if(!frame.stage.startsWith('move-')||scene.hidden||document.hidden||!frame.from||!frame.target)return;
  const elapsed=frame.elapsed+(lastFrameAt===null?0:Math.max(0,Math.min(100,Date.now()-lastFrameAt)));
  const fraction=Math.min(1,elapsed/CHAPTER_SEVEN_SCENE_TIMING.move),ease=fraction*fraction*(3-2*fraction);
  position({x:frame.from.x+(frame.target.x-frame.from.x)*ease,y:frame.from.y+(frame.target.y-frame.from.y)*ease});
  if(fraction<1)pointerFrame=requestAnimationFrame(paintPointer);
 }
 function startStage(stage,now){frame.stage=stage;frame.elapsed=0;lastFrameAt=now;saveFrame(true);if(stage.startsWith('move-')&&pointerFrame===null)pointerFrame=requestAnimationFrame(paintPointer);}
 function pointAt(target){const r=target.getBoundingClientRect();return {x:r.left+18,y:r.top+r.height/2-4};}
 function position(point){frame.point={x:Math.round(point.x),y:Math.round(point.y)};pointer.style.left=frame.point.x+'px';pointer.style.top=frame.point.y+'px';}
 function moveTo(target,key,now){
  if(!['move-'+key,'wait-'+key].includes(frame.stage)){
   target.scrollIntoView({block:'nearest'});frame.from=frame.point||{x:window.innerWidth-70,y:180};frame.target=pointAt(target);startStage('move-'+key,now);
  }
  const destination=pointAt(target),changed=frame.target&&(Math.abs(destination.x-frame.target.x)>1||Math.abs(destination.y-frame.target.y)>1);
  if(frame.stage==='wait-'+key){
   if(changed){frame.from=frame.point;frame.target=destination;startStage('move-'+key,now);return false;}
   return frame.elapsed>=CHAPTER_SEVEN_SCENE_TIMING.clickWait&&!document.hidden;
  }
  const fraction=Math.min(1,frame.elapsed/CHAPTER_SEVEN_SCENE_TIMING.move),ease=fraction*fraction*(3-2*fraction);
  if(changed&&ease<1&&frame.point){frame.from={x:(frame.point.x-destination.x*ease)/(1-ease),y:(frame.point.y-destination.y*ease)/(1-ease)};}
  frame.target=destination;
  if(pointerFrame===null)pointerFrame=requestAnimationFrame(paintPointer);
  position({x:frame.from.x+(destination.x-frame.from.x)*ease,y:frame.from.y+(destination.y-frame.from.y)*ease});
  if(fraction===1)startStage('wait-'+key,now);
  return false;
 }
 function clickAsCursor(target){if(document.hidden)return;automatic=true;target.click();automatic=false;}
 function commit(next,sound,stage=''){if(next===getState())return;setState(next);persist();startStage(stage,Date.now());if(sound)sound();}
 function alignLanguage(){
  const s=getState();if(frame.lang===s.lang)return;
  if(s.chapterSeven.phase==='question-2'&&frame.progress.phase==='question-2'){
   const previous=chapterSevenSpecialText(frame.lang),text=chapterSevenSpecialText(s.lang),p=frame.progress;
   const mapped=(count,oldText,newText,done)=>done?newText.length:Math.min(newText.length-1,Math.floor(count/oldText.length*newText.length));
   const promptCharacters=mapped(p.promptCharacters,previous.prompt,text.prompt,p.typingFocused||p.promptCharacters===previous.prompt.length);
   const finished=p.typingComplete&&p.typedCharacters===previous.answer.length;
   const typedCharacters=mapped(p.typedCharacters,previous.answer,text.answer,finished);
   patch({promptCharacters,typedCharacters,typingComplete:finished});
   if(frame.stage==='prompt'||frame.stage==='answer')frame.elapsed=0;
  }
  frame.lang=s.lang;frame.progress=progress(getState());saveFrame(true);
 }
 function renderScene(now){
  const s=getState(),second=s.chapterSeven.phase==='question-2',detail=s.chapterSeven,text=chapterSevenSpecialText(s.lang);
  const key=detail.phase+':'+Boolean(detail.dropdownOpened)+':'+s.lang;
  if(key!==phaseKey){
   phaseKey=key;
   const first=t('谁是斯蒂芬迪伦？','Who is Stephen Dylan?'),answer=t('我','Me');
   scene.innerHTML=`<header><strong>${chapterTitle(7,t)}</strong><button type="button" disabled aria-label="${t('关闭调查笔记','Close investigation notes')}">×</button></header>${casebookNavigation()}<section class="casebook annie-casebook"><h1>${chapterTitle(7,t)}</h1><fieldset class="annie-question"><legend>01 <span ${second?'':'id="chapter-seven-special-prompt"'}>${first}</span></legend><div class="chapter-seven-controlled-field"><select data-ch7-dropdown tabindex="-1" aria-label="${first}" aria-expanded="${!second&&detail.dropdownOpened}" ${second?'aria-disabled="true"':''}><option value="">${t('请选择','Choose…')}</option>${Array.from({length:5},(_,i)=>`<option value="${i}" ${second&&i===2?'selected':''}>${answer}</option>`).join('')}</select>${!second&&detail.dropdownOpened?`<div class="chapter-seven-option-list" role="listbox">${Array.from({length:5},(_,i)=>`<button type="button" role="option" tabindex="-1" aria-selected="false" data-ch7-option="${i}">${answer}</button>`).join('')}</div>`:''}</div></fieldset>${second?`<fieldset class="annie-question"><legend>02 <span id="chapter-seven-special-prompt"></span></legend><div class="chapter-seven-typed-field"><input data-ch7-typed-answer readonly tabindex="-1" aria-label="${text.prompt}" autocomplete="off"></div></fieldset>`:''}</section>`;
   scene.setAttribute('aria-labelledby','chapter-seven-special-prompt');
   if(!second&&detail.dropdownOpened)scene.querySelector('.chapter-seven-option-list')?.scrollIntoView({block:'nearest'});
  }
  if(!second){
   const target=scene.querySelector(detail.dropdownOpened?'[data-ch7-option="2"]':'[data-ch7-dropdown]');if(target&&moveTo(target,detail.dropdownOpened?'choose':'open',now))clickAsCursor(target);return;
  }
  const prompt=scene.querySelector('#chapter-seven-special-prompt'),field=scene.querySelector('[data-ch7-typed-answer]');
  if(!frame.point)position(pointAt(scene.querySelector('[data-ch7-dropdown]')));
  prompt.textContent=text.prompt.slice(0,detail.promptCharacters);field.value=text.answer.slice(0,detail.typedCharacters);
  field.parentElement.classList.toggle('typing-active',detail.typingFocused);
  const measure=document.createElement('canvas').getContext('2d');measure.font=getComputedStyle(field).font;field.parentElement.style.setProperty('--typed-width',measure.measureText(field.value).width+'px');
  const typeCharacter=()=>{const next=advanceChapterSevenTyping(s,{automatic:true,now});if(next===s)return;prompt.textContent=text.prompt.slice(0,next.chapterSeven.promptCharacters);field.value=text.answer.slice(0,next.chapterSeven.typedCharacters);field.parentElement.style.setProperty('--typed-width',measure.measureText(field.value).width+'px');commit(next,onAutomaticTyping,next.chapterSeven.typingComplete?'answer-hold':next.chapterSeven.typingFocused?'answer':next.chapterSeven.promptCharacters===text.prompt.length?'prompt-hold':'prompt');};
  if(detail.promptCharacters<text.prompt.length){if(frame.stage!=='prompt')startStage('prompt',now);if(frame.elapsed>=chapterSevenCharacterDelay(text.prompt,detail.promptCharacters,s.lang)&&!document.hidden)typeCharacter();return;}
  if(!detail.typingFocused){
   if(!['prompt-hold','move-focus','wait-focus'].includes(frame.stage))startStage('prompt-hold',now);
   if(frame.stage==='prompt-hold'){if(frame.elapsed>=CHAPTER_SEVEN_SCENE_TIMING.promptHold){field.scrollIntoView({block:'nearest'});frame.from=frame.point;frame.target=pointAt(field);startStage('move-focus',now);}return;}
   if(moveTo(field,'focus',now))clickAsCursor(field);return;
  }
  if(!detail.typingComplete){if(frame.stage!=='answer')startStage('answer',now);if(frame.elapsed>=chapterSevenCharacterDelay(text.answer,detail.typedCharacters,s.lang,true)&&!document.hidden)typeCharacter();return;}
  if(frame.stage!=='answer-hold')startStage('answer-hold',now);
  if(frame.elapsed>=CHAPTER_SEVEN_SCENE_TIMING.answerHold)commit(finishChapterSevenTyping(s,{automatic:true}));
 }
 function sync(){
  if(syncing)return;syncing=true;
  try{
   const now=Date.now(),entered=enterChapterSeven(getState(),now);if(entered!==getState()){setState(entered);persist();}
   const active=chapterSevenEventActive(getState())&&getState().introSeen&&document.body.dataset.site!=='intro';
   if(!active){timer.hidden=true;scene.hidden=true;pointer.hidden=true;controlPlayer(false);phaseKey='';lastFrameAt=null;return;}
   if(!getState().chapterSeven.openingNotified)patch({openingNotified:true});
   const openingState=chapterSevenCountdownStarted(getState())?{delivered:true}:opening?.();
   if(!getState().chapterSeven.openingPresented){patch({openingPresented:true});presentOpening?.();}
   if(!chapterSevenCountdownStarted(getState())&&openingState?.delivered){setState(startChapterSevenCountdown(getState(),now));persist();}
   timer.hidden=!chapterSevenCountdownStarted(getState());
   if(!timer.hidden){timer.textContent=chapterSevenClock(getState(),now);timer.setAttribute('aria-label',t('倒计时 ','Countdown ')+timer.textContent);const remaining=chapterSevenRemaining(getState(),now);timer.classList.toggle('is-critical',remaining>0&&remaining<=5*60*1000);}
   if(chapterSevenCountdownStarted(getState())&&!getState().chapterSeven.ggAnnounced&&now-getState().chapterSeven.startedAt>=2000){patch({ggAnnounced:true,ggPresentedAt:now});announceCountdown?.();}
   if(chapterSevenCountdownStarted(getState())&&getState().chapterSeven.ggAnnounced&&!getState().chapterSeven.desktopPresented&&now-(getState().chapterSeven.ggPresentedAt||getState().chapterSeven.startedAt)>=3500){patch({desktopPresented:true});showComputer('desktop');}
   const s=getState(),visible=['question-1','question-2'].includes(s.chapterSeven.phase)&&s.workspace==='computer';
   if(visible){const layout=document.querySelector('#root .desktop-layout');if(layout&&scene.parentElement!==layout)layout.append(scene);}
   scene.hidden=!visible;pointer.hidden=!visible;controlPlayer(visible);
   if(visible){
    if(frame.token!==token(s))frame=freshFrame();
    if(!document.hidden){alignLanguage();if(lastFrameAt!==null)frame.elapsed+=Math.max(0,Math.min(100,now-lastFrameAt));const file=globalThis.XueliAssets?.[SECOND_CURSOR_FILE]||SECOND_CURSOR_FILE;if(pointer.getAttribute('src')!==file)pointer.src=file;renderScene(now);saveFrame();}
    lastFrameAt=now;
   }else{scene.remove();phaseKey='';lastFrameAt=null;}
   if(getState().chapterSeven.phase==='complete'&&!getState().chapterSeven.biographyOpened){patch({biographyOpened:true});scene.hidden=true;pointer.hidden=true;controlPlayer(false);showComputer();openSource('CH7-DYLAN-BIOGRAPHY');}
  }finally{syncing=false;}
 }
 scene.addEventListener('click',event=>{
  event.preventDefault();event.stopPropagation();if(!automatic)return;
  if(event.target.closest('[data-ch7-dropdown]')){commit(openChapterSevenDropdown(getState(),{automatic:true}),onAutomaticClick);return;}
  const option=event.target.closest('[data-ch7-option]');if(option){commit(automaticChapterSevenChoice(getState(),Number(option.dataset.ch7Option),{automatic:true}),onAutomaticClick);return;}
  if(event.target.closest('[data-ch7-typed-answer]'))commit(focusChapterSevenTyping(getState(),{automatic:true}),onAutomaticClick);
 });
 scene.addEventListener('keydown',event=>{event.preventDefault();event.stopPropagation();});
 const interval=setInterval(sync,CHAPTER_SEVEN_SCENE_TIMING.update);
 document.addEventListener('visibilitychange',()=>{saveFrame(true);lastFrameAt=null;});
 window.addEventListener('pagehide',()=>{saveFrame(true);clearInterval(interval);if(pointerFrame!==null)cancelAnimationFrame(pointerFrame);},{once:true});
 return {sync,reset(){timer.hidden=true;scene.hidden=true;pointer.hidden=true;phaseKey='';lastFrameAt=null;frame=freshFrame();if(pointerFrame!==null)cancelAnimationFrame(pointerFrame);pointerFrame=null;try{sessionStorage.removeItem(timingKey);}catch{}controlPlayer(false);}};
}
