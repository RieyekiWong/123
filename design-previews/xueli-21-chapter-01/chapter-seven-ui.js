import {CHAPTER_SEVEN_OPENING,CHAPTER_SEVEN_DOCUMENTS} from './chapter-seven-data.js';
import {chapterLabel,chapterTitle} from './chapter-names.js';
import {enterChapterSeven,startChapterSevenCountdown,chapterSevenEventActive,chapterSevenEntered,chapterSevenCountdownStarted,chapterSevenRemaining,chapterSevenClock,automaticChapterSevenChoice,SECOND_CURSOR_FILE,CHAPTER_SEVEN_QUESTIONS,CHAPTER_SEVEN_OPTIONS,chapterSevenQuestionVerified,chapterSevenSpecialText,openChapterSevenDropdown,focusChapterSevenTyping,advanceChapterSevenTyping,finishChapterSevenTyping} from './chapter-seven-model.js';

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
 let syncing=false,phaseKey='',moveKey='',movingAt=0,cursorFrom={x:0,y:0},automatic=false,controlled=false,priorRootInert=false,priorTabsInert=false;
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
 function moveTo(target,key,now){
  if(moveKey!==key){moveKey=key;movingAt=now;cursorFrom={x:parseFloat(pointer.style.left)||window.innerWidth-70,y:parseFloat(pointer.style.top)||180};target.scrollIntoView({block:'nearest'});}
  const r=target.getBoundingClientRect(),progress=Math.min(1,(now-movingAt)/450);
  pointer.style.left=Math.round(cursorFrom.x+(r.left+18-cursorFrom.x)*progress)+'px';pointer.style.top=Math.round(cursorFrom.y+(r.top+r.height/2-4-cursorFrom.y)*progress)+'px';
  return progress===1&&now-movingAt>=650;
 }
 function clickAsCursor(target){if(document.hidden)return;automatic=true;target.click();automatic=false;}
 function commit(next,sound){if(next===getState())return;setState(next);persist();if(sound)sound();}
 function renderScene(now){
  const s=getState(),second=s.chapterSeven.phase==='question-2',detail=s.chapterSeven,text=chapterSevenSpecialText(s.lang);
  const key=detail.phase+':'+Boolean(detail.dropdownOpened)+':'+s.lang;
  if(key!==phaseKey){
   phaseKey=key;moveKey='';
   const first=t('谁是斯蒂芬迪伦？','Who is Stephen Dylan?'),answer=t('我','Me');
   scene.innerHTML=`<header><strong>${chapterTitle(7,t)}</strong><button type="button" disabled aria-label="${t('关闭调查笔记','Close investigation notes')}">×</button></header>${casebookNavigation()}<section class="casebook annie-casebook"><h1>${chapterTitle(7,t)}</h1><fieldset class="annie-question"><legend>01 <span ${second?'':'id="chapter-seven-special-prompt"'}>${first}</span></legend><div class="chapter-seven-controlled-field"><select data-ch7-dropdown tabindex="-1" aria-label="${first}" aria-expanded="${!second&&detail.dropdownOpened}" ${second?'aria-disabled="true"':''}><option value="">${t('请选择','Choose…')}</option>${Array.from({length:5},(_,i)=>`<option value="${i}" ${second&&i===2?'selected':''}>${answer}</option>`).join('')}</select>${!second&&detail.dropdownOpened?`<div class="chapter-seven-option-list" role="listbox">${Array.from({length:5},(_,i)=>`<button type="button" role="option" tabindex="-1" aria-selected="false" data-ch7-option="${i}">${answer}</button>`).join('')}</div>`:''}</div></fieldset>${second?`<fieldset class="annie-question"><legend>02 <span id="chapter-seven-special-prompt"></span></legend><div class="chapter-seven-typed-field"><input data-ch7-typed-answer readonly tabindex="-1" aria-label="${text.prompt}" autocomplete="off"></div></fieldset>`:''}</section>`;
   scene.setAttribute('aria-labelledby','chapter-seven-special-prompt');
   if(!second&&detail.dropdownOpened)scene.querySelector('.chapter-seven-option-list')?.scrollIntoView({block:'nearest'});
  }
  if(!second){
   const target=scene.querySelector(detail.dropdownOpened?'[data-ch7-option="2"]':'[data-ch7-dropdown]');if(target&&moveTo(target,detail.dropdownOpened?'choose':'open',now))clickAsCursor(target);return;
  }
  const prompt=scene.querySelector('#chapter-seven-special-prompt'),field=scene.querySelector('[data-ch7-typed-answer]');
  prompt.textContent=text.prompt.slice(0,detail.promptCharacters);field.value=text.answer.slice(0,detail.typedCharacters);
  field.parentElement.classList.toggle('typing-active',detail.typingFocused);
  const measure=document.createElement('canvas').getContext('2d');measure.font=getComputedStyle(field).font;field.parentElement.style.setProperty('--typed-width',measure.measureText(field.value).width+'px');
  const typeCharacter=()=>{const next=advanceChapterSevenTyping(s,{automatic:true,now});if(next===s)return;prompt.textContent=text.prompt.slice(0,next.chapterSeven.promptCharacters);field.value=text.answer.slice(0,next.chapterSeven.typedCharacters);field.parentElement.style.setProperty('--typed-width',measure.measureText(field.value).width+'px');commit(next,onAutomaticTyping);};
  if(detail.promptCharacters<text.prompt.length){if(now-(detail.typingUpdatedAt||detail.phaseStartedAt)>=100&&!document.hidden)typeCharacter();return;}
  if(!detail.typingFocused){if(moveTo(field,'focus-answer',now))clickAsCursor(field);return;}
  if(!detail.typingComplete){if(now-detail.typingUpdatedAt>=100&&!document.hidden)typeCharacter();return;}
  if(now-detail.typingUpdatedAt>=1100)commit(finishChapterSevenTyping(s,{automatic:true}));
 }
 function sync(){
  if(syncing)return;syncing=true;
  try{
   const now=Date.now(),entered=enterChapterSeven(getState(),now);if(entered!==getState()){setState(entered);persist();}
   const active=chapterSevenEventActive(getState())&&getState().introSeen&&document.body.dataset.site!=='intro';
   if(!active){timer.hidden=true;scene.hidden=true;pointer.hidden=true;controlPlayer(false);phaseKey='';return;}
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
   if(visible){const file=globalThis.XueliAssets?.[SECOND_CURSOR_FILE]||SECOND_CURSOR_FILE;if(pointer.getAttribute('src')!==file)pointer.src=file;renderScene(now);}else{scene.remove();phaseKey='';moveKey='';}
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
 const interval=setInterval(sync,50);window.addEventListener('pagehide',()=>clearInterval(interval),{once:true});
 return {sync,reset(){timer.hidden=true;scene.hidden=true;pointer.hidden=true;phaseKey='';controlPlayer(false);}};
}
