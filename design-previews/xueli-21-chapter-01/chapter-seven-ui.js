import {CHAPTER_SEVEN_OPENING,CHAPTER_SEVEN_DOCUMENTS} from './chapter-seven-data.js';
import {chapterLabel} from './chapter-names.js';
import {enterChapterSeven,startChapterSevenCountdown,chapterSevenEntered,chapterSevenCountdownStarted,chapterSevenRemaining,chapterSevenClock,automaticChapterSevenChoice,SECOND_CURSOR_FILE,CHAPTER_SEVEN_QUESTIONS,CHAPTER_SEVEN_OPTIONS,chapterSevenQuestionVerified} from './chapter-seven-model.js';

export function emergencyFileView(doc,{t,local,escape}){
 const keyword=t('雪梨镇陨石','Snowley meteorite');
 const text=local(doc.text).split(keyword).map(escape).join(`<strong>${keyword}</strong>`);
 return `<nav class="browser-nav"><button class="text-button" data-action="back-to-index">${t('← 文件夹','← Files')}</button></nav><article class="reader emergency-note" data-document="CH7-URGENT"><h1 tabindex="-1">${escape(local(doc.title))}</h1><pre class="emergency-copy">${text}</pre></article>`;
}
export function chapterSevenNotebookView({state,t,local,escape,feedback}){
 return `<section class="casebook"><h1 tabindex="-1">${t(chapterLabel(7),chapterLabel(7,'en'))}</h1><form id="chapter-seven-form" novalidate>${CHAPTER_SEVEN_QUESTIONS.map(q=>`<fieldset class="annie-question" data-question="${q.id}"><legend>${String(q.id).padStart(2,'0')} ${escape(local(q.prompt))}</legend><label class="sr-only" for="chapter-seven-${q.field}">${escape(local(q.prompt))}</label><select id="chapter-seven-${q.field}" data-chapter-seven-field="${q.field}"><option value="">${t('请选择','Choose…')}</option>${CHAPTER_SEVEN_OPTIONS[q.field].map(([id,zh,en])=>`<option value="${id}" ${state.chapterSeven.draft[q.field]===id?'selected':''}>${escape(t(zh,en))}</option>`).join('')}</select>${chapterSevenQuestionVerified(state,q.id)?`<span class="reviewed-answer">${t('已核对','Reviewed')}</span>`:''}</fieldset>`).join('')}<button class="primary" type="submit">${t('提交核对','Submit for review')}</button>${feedback?`<p id="chapter-seven-feedback" role="status">${feedback.errors.length?t('本次提交还需查证的题目：','Questions to investigate further: ')+feedback.errors.map(id=>String(id).padStart(2,'0')).join(t('、',', ')):t('当前题目已核对。','The current questions have been reviewed.')}</p>`:''}</form></section>`;
}

export function createChapterSevenUI({getState,setState,persist,openSource,showComputer,opening,presentOpening,announceCountdown,onAutomaticClick=()=>{}}){
 const timer=document.createElement('aside');timer.className='chapter-seven-clock';timer.hidden=true;timer.setAttribute('role','timer');timer.setAttribute('aria-live','off');
 const scene=document.createElement('section');scene.className='chapter-seven-scene';scene.hidden=true;scene.setAttribute('role','dialog');scene.setAttribute('aria-modal','true');
 const pointer=document.createElement('img');pointer.className='chapter-seven-second-cursor';pointer.hidden=true;pointer.alt='';pointer.width=64;pointer.height=64;pointer.draggable=false;pointer.setAttribute('aria-hidden','true');
 document.body.append(timer,scene,pointer);
 let syncing=false,phaseKey='',shownAt=0,cursorFrom={x:0,y:0},automatic=false,controlled=false,priorRootInert=false,priorTabsInert=false;
 const patch=changes=>{setState({...getState(),chapterSeven:{...getState().chapterSeven,...changes}});persist();};
 const t=(zh,en)=>getState().lang==='en'?en:zh;
 function controlPlayer(active){
  const root=document.querySelector('#root'),tabs=document.querySelector('#workspace-tabs');
  if(active===controlled)return;
  if(active){priorRootInert=root.inert;priorTabsInert=tabs.inert;root.inert=true;tabs.inert=true;}
  else{root.inert=priorRootInert;tabs.inert=priorTabsInert;}
  controlled=active;
 }
 function renderScene(now){
  const s=getState(),second=s.chapterSeven.phase==='question-2',choices=second?s.chapterSeven.automaticChoices.length-1:2;
  const key=s.chapterSeven.phase+':'+s.chapterSeven.automaticChoices.length+':'+s.lang;
  if(key!==phaseKey){
   cursorFrom={x:parseFloat(pointer.style.left)||window.innerWidth-100,y:parseFloat(pointer.style.top)||180};
   phaseKey=key;shownAt=now;
   const prompt=second?t('谁是斯蒂芬迪伦！','Who is Stephen Dylan!'):t('谁是斯蒂芬迪伦？','Who is Stephen Dylan?');
   const answer=second?t('我就是斯蒂芬迪伦！','I am Stephen Dylan!'):t('我','Me');
   scene.innerHTML=`<div class="chapter-seven-note"><header class="window-title"><p>${t('调查笔记','Investigation notes')}</p><button type="button" disabled aria-label="${t('关闭','Close')}">×</button></header><div class="chapter-seven-questions"><h1 id="chapter-seven-special-prompt">${prompt}</h1><div class="chapter-seven-choices">${Array.from({length:second?3:5},(_,index)=>`<button type="button" tabindex="-1" aria-disabled="true" data-ch7-option="${index}"><span aria-hidden="true">○</span> ${answer}</button>`).join('')}</div></div></div>`;
   scene.setAttribute('aria-labelledby','chapter-seven-special-prompt');
  }
  const target=scene.querySelector(`[data-ch7-option="${choices}"]`);if(!target)return;
  const r=target.getBoundingClientRect();
  const movement=Math.min(1,Math.floor((now-shownAt)/(second?250:650)*12)/12);
  pointer.style.left=Math.round(cursorFrom.x+(r.left+18-cursorFrom.x)*movement)+'px';pointer.style.top=Math.round(cursorFrom.y+(r.top+r.height/2-5-cursorFrom.y)*movement)+'px';
  const age=now-s.chapterSeven.phaseStartedAt,due=second?[600,1000,1400][choices]:1600;
  // Both the target and the extra cursor are visible before an automatic click.
  if(age>=due&&now-shownAt>=300&&movement===1&&!document.hidden){automatic=true;target.click();automatic=false;}
 }
 function sync(){
  if(syncing)return;syncing=true;
  try{
   const now=Date.now(),entered=enterChapterSeven(getState(),now);if(entered!==getState()){setState(entered);persist();}
   const active=chapterSevenEntered(getState())&&getState().introSeen&&document.body.dataset.site!=='intro';
   if(!active){timer.hidden=true;scene.hidden=true;pointer.hidden=true;controlPlayer(false);phaseKey='';return;}
   if(!getState().chapterSeven.openingNotified){patch({openingNotified:true});}
   const openingState=chapterSevenCountdownStarted(getState())?{delivered:true}:opening?.();
   if(!getState().chapterSeven.openingPresented){patch({openingPresented:true});presentOpening?.();}
   if(!chapterSevenCountdownStarted(getState())&&openingState?.delivered){setState(startChapterSevenCountdown(getState(),now));persist();}
   timer.hidden=!chapterSevenCountdownStarted(getState());
   if(!timer.hidden){timer.textContent=chapterSevenClock(getState(),now);timer.setAttribute('aria-label',t('倒计时 ','Countdown ')+timer.textContent);}
   if(chapterSevenCountdownStarted(getState())&&!getState().chapterSeven.ggAnnounced&&now-getState().chapterSeven.startedAt>=2000){patch({ggAnnounced:true,ggPresentedAt:now});announceCountdown?.();}
   if(chapterSevenCountdownStarted(getState())&&getState().chapterSeven.ggAnnounced&&!getState().chapterSeven.urgentOpened&&now-(getState().chapterSeven.ggPresentedAt||getState().chapterSeven.startedAt)>=3500){patch({urgentOpened:true});showComputer();openSource('CH7-URGENT','files');}
   if(chapterSevenRemaining(getState(),now)===0&&!getState().chapterSeven.expiryHookFired){
    patch({expiryHookFired:true});
    // Deliberately no ending, deletion, disconnection or win/loss behaviour.
    window.dispatchEvent(new CustomEvent('snowley:chapter-seven-timeout',{detail:{chapter:7}}));
   }
   const s=getState(),running=['question-1','question-2'].includes(s.chapterSeven.phase),visible=running&&s.workspace==='computer';
   scene.hidden=!visible;pointer.hidden=!visible;controlPlayer(visible);
   if(visible){
    const cursorURL=globalThis.XueliAssets?.[SECOND_CURSOR_FILE]||SECOND_CURSOR_FILE;if(pointer.getAttribute('src')!==cursorURL)pointer.src=cursorURL;
    renderScene(now);
   }else phaseKey='';
   if(s.chapterSeven.phase==='complete'&&!s.chapterSeven.biographyOpened){
    patch({biographyOpened:true});showComputer();openSource('CH7-DYLAN-BIOGRAPHY');
   }
  }finally{syncing=false;}
 }
 scene.addEventListener('click',event=>{
  event.preventDefault();event.stopPropagation();const option=event.target.closest('[data-ch7-option]');
  if(!automatic||!option)return;
  const next=automaticChapterSevenChoice(getState(),Number(option.dataset.ch7Option),{automatic:true});
  if(next===getState())return;
  option.classList.add('automatic-selected');option.querySelector('span').textContent='●';
  setState(next);persist();onAutomaticClick();
 });
 scene.addEventListener('keydown',event=>{event.preventDefault();event.stopPropagation();});
 const interval=setInterval(sync,200);window.addEventListener('pagehide',()=>clearInterval(interval),{once:true});
 return {sync,reset(){timer.hidden=true;scene.hidden=true;pointer.hidden=true;phaseKey='';controlPlayer(false);}};
}
