import {chapterSevenEventActive,chapterSevenControlRestored,chapterSevenClock,chapterSevenRemaining,finishChapterSevenArchive,claimChapterSevenInvitationVoice,finishChapterSevenInvitationVoice,recoverChapterSevenControl,acceptChapterSevenInvitation,CHAPTER_SEVEN_INVITATION_VOICE_FILE,CHAPTER_SEVEN_VITIE_ARCHIVE} from './chapter-seven-model.js';

export function createChapterSevenInvitationUI({getState,setState,persist,render,voice,onRecovery,now=()=>Date.now()}){
 const panel=document.createElement('section');panel.className='chapter-seven-invitation';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','chapter-seven-invitation-heading');document.body.append(panel);
 let playing=false,syncing=false,stamp='',controlled=false,previous=[];
 const t=(zh,en)=>getState().lang==='en'?en:zh;
 function commit(next){if(next===getState())return false;setState(next);persist();return true;}
 function control(active){
  if(active===controlled)return;
  if(active){previous=['#root','#workspace-tabs','.investigation-guide','.guide-launcher'].map(selector=>document.querySelector(selector)).filter(Boolean).map(el=>[el,el.inert]);for(const [el] of previous)el.inert=true;}
  else{for(const [el,inert] of previous)el.inert=inert;previous=[];}
  controlled=active;
 }
 function markRead(){
  const s=getState(),pane=document.querySelector('#root .window-content');
  const visible=!document.hidden&&s.workspace==='computer'&&document.body.dataset.site==='xueli'&&!!pane?.querySelector(`[data-document="${CHAPTER_SEVEN_VITIE_ARCHIVE}"]`)?.getClientRects().length;
  commit(finishChapterSevenArchive(s,{visible,atEnd:!!pane&&pane.scrollTop+pane.clientHeight>=pane.scrollHeight-12}));
 }
 function presentResolution(){
  const s=getState(),i=s.chapterSeven.invitation;
  if(s.chapterSeven.resolution==='bad'&&!i.badEndingNotified){
   commit({...s,chapterSeven:{...s.chapterSeven,invitation:{...i,badEndingNotified:true}}});
   window.dispatchEvent(new CustomEvent('snowley:bad-ending',{detail:{chapter:7,ending:'bad',choice:'join'}}));
  }
  if(chapterSevenControlRestored(s)&&!i.recoveryNotified){
   commit({...s,chapterSeven:{...s.chapterSeven,invitation:{...i,recoveryNotified:true}}});
   onRecovery?.();
   window.dispatchEvent(new CustomEvent('snowley:chapter-seven-timeout',{detail:{chapter:7}}));
   window.dispatchEvent(new CustomEvent('snowley:chapter-eight-entry',{detail:{chapter:8,entryOnly:true}}));
  }
 }
 function sync(){
  if(syncing)return;syncing=true;
  try{
   markRead();
   if(commit(recoverChapterSevenControl(getState(),now()))){control(false);voice.stop();render();}
   const active=chapterSevenEventActive(getState());
   if(active&&!playing&&!document.hidden&&getState().workspace==='computer'){
    const claimed=claimChapterSevenInvitationVoice(getState());
    if(commit(claimed)){
     playing=true;
     Promise.resolve().then(()=>voice.play({file:CHAPTER_SEVEN_INVITATION_VOICE_FILE,timeoutMs:45000})).catch(()=>{}).finally(()=>{playing=false;commit(finishChapterSevenInvitationVoice(getState()));sync();});
    }
   }
   if(getState().chapterSeven.resolution==='bad')control(false);
   presentResolution();
   const s=getState(),bad=s.chapterSeven.resolution==='bad';
   const show=s.introSeen&&document.body.dataset.site!=='intro'&&chapterSevenEventActive(s)&&s.chapterSeven.invitation.voiceFinished&&!playing;
   panel.hidden=!show;control(show);if(!show)return;
   const key=s.lang+':'+bad;
   if(stamp!==key){
    stamp=key;
    panel.innerHTML=`<header>${t('位体教 · 新生计划','Viety Church New Life Programme')}</header><div class="chapter-seven-invitation-body"><h1 id="chapter-seven-invitation-heading">${t('你愿意加入我们吗？','Will you join us?')}</h1><p>${t('成为下一阶段伟大计划的见证者','Witness the next stage of our great plan')}</p><p class="invitation-time-label">${t('剩余时间','Time remaining')}</p><output class="invitation-countdown" role="timer" aria-live="off"></output><button type="button" class="primary" data-accept-invitation ${bad?'disabled aria-pressed="true"':''}>${t('我愿意加入','I will join')}</button></div>`;
   }
   panel.querySelector('.invitation-countdown').textContent=chapterSevenClock(s,now());
  }finally{syncing=false;}
 }
 panel.addEventListener('click',event=>{
  if(!event.target.closest('[data-accept-invitation]'))return;
  const next=acceptChapterSevenInvitation(getState(),now());if(!commit(next))return;
  if(chapterSevenControlRestored(next)){control(false);voice.stop();render();}
  sync();
 });
 document.addEventListener('scroll',markRead,true);document.addEventListener('click',markRead,true);
 const interval=setInterval(sync,100);
 window.addEventListener('pagehide',()=>{markRead();persist();clearInterval(interval);control(false);},{once:true});
 return {sync};
}
