import {zh,en} from './mr-popup-copy.js';
import {rules,initial,observe,noteClose,interval,choose,observation,resultChapters,resultCopy} from './mr-popup-rules.js';
import {chapterLabel} from './chapter-names.js';
const sprites=['01-hair','02-optics','03-dating','04-dental','05-coupon','06-pointer'];
const corners=[[47,0],[25,14],[51,16],[44,36],[57,46]];
function image(name){
 const file='art/mr-popup/'+name+'.png';
 return globalThis.XueliAssets?.[file]||file;
}
export function createPopup(getState,chapter,saveKey,{transitions=false,reconnected}={}){
 const key=saveKey+':mr-popup:1';
 let m=initial();
 try{
  const old=JSON.parse(localStorage.getItem(key));
  if(old&&Array.isArray(old.seen)&&Array.isArray(old.off)){
   Object.assign(m,old);
   m.off=[...new Set(m.off.filter(i=>Number.isInteger(i)&&i>=0&&i<5))];
   if(typeof m.pending!=='string'||!Object.hasOwn(zh,m.pending)||typeof zh[m.pending]!=='string')m.pending=null;
   if(!m.visits||typeof m.visits!=='object')m.visits={};
   if(!Array.isArray(m.recent))m.recent=[];
  }
 }catch{}
 if(transitions){
  m.finished=false;
  if(['solved','quick','right'].includes(m.pending))m.pending=null;
 }
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(m));}catch{}};
 const box=document.createElement('aside'),dock=document.createElement('button');
 box.className='mr-popup';box.hidden=true;box.setAttribute('role','region');
 dock.type='button';dock.className='mr-dock';dock.hidden=true;
 document.body.append(box);
 let current='',index=0,elapsed=0,manual=false,idle=0,pressed=false,lang='',last=performance.now(),blink=0;
 const copy=()=>getState().lang==='en'?en:zh;
 const active=i=>i===5||!m.off.includes(i);
 const returning=()=>transitions&&current==='c8';
 const reporting=()=>transitions&&!!document.querySelector('#chapter-mail-notice.mr-notice:not([hidden])');
 const lines=()=>current==='invite'||returning()?[]:copy()[current].split('|').filter(s=>active(+s[0]));
 function portrait(small=false,speaker=5){
  const c=copy();
  return '<span class="mr-face">'+sprites.map((name,i)=>{
   if(!active(i)||i===5&&m.off.length>=4)return '';

   const cross=small||i===5||current==='c7'?'':'<button class="mr-x mr-x'+i+'" data-part="'+i+'" title="'+c.close+' '+c.names[i]+'" aria-label="'+c.close+' '+c.names[i]+'"></button>';
   return '<img alt="" class="'+(speaker===i?'mr-speaking':'')+'" data-frame="'+i+'" src="'+image(name)+'">'+cross;
  }).join('')+'</span>';
 }
 function resultStatus(number){
  const {results}=copy(),lang=getState().lang,label=chapterLabel(number,lang);
  const status=number===2?results.firstFour:number===7?results.recovered:results.done;
  return lang==='en'?label+'\n'+status:label.replace('：','《')+'》'+status;
 }
 // Only authored, localized copy and the existing sprite layers enter this markup.
 function resultBody(number,script){
  const c=copy();
  const heading=script.headline?'<div class="mr-headline">'+(script.ad?'<span>'+script.ad+'</span> ':'')+'<b>'+script.headline+'</b></div>':'';
  const name=script.name?'<div class="mr-name">'+script.name+'</div>':'';
  const voices=script.lines.map(line=>'<div class="mr-line"><b>'+c.names[+line[0]]+'</b> '+line.slice(1)+'</div>').join('');
  return '<div class="mr-result"><div class="mr-status">✓ '+resultStatus(number)+'</div>'+heading+name+
   '<div class="mr-dialogue">'+portrait(true)+'<div>'+voices+'</div></div></div>';
 }
 function chapterNotice(id,delivered){
  const number=resultChapters[id],s=getState();
  if(!number||chapter(s)>=7)return;
  const script=resultCopy(m,copy().results,number,delivered);
  return {
   key:(script?m.off.join(','):'plain')+':'+delivered,
   attachment:number===4||number===5,
   status:resultStatus(number),
   render:script?()=>'<header>'+copy().names[5]+'</header>'+resultBody(number,script):null
  };
 }
 function syncDock(){
  const c=copy(),slot=document.querySelector('#root .task-label');
  if(slot&&slot!==dock){dock.classList.add('task-label');slot.replaceWith(dock);}
  dock.hidden=!m.enabled||m.stage===7||!!getState().chapterEight?.letterRead;
  const signature=getState().lang+m.off.join(',');
  if(dock.dataset.face===signature)return;
  dock.dataset.face=signature;
  dock.title=m.off.length===5?c.restore:c.names[5];dock.setAttribute('aria-label',dock.title);
  dock.innerHTML=m.off.length===5?'<img alt="" src="'+image('Mr_Popup_64')+'">':portrait(true);
 }
 function paint(){
  lang=getState().lang;
  const c=copy(),intro=current==='invite',line=lines()[index],speaker=+(line?.[0]??5);
  const title=intro?c.title:c.names[5];
  box.setAttribute('aria-label',title);
  const context=manual&&m.ads&&observation(m,getState().read);
  const button=(id,label)=>'<button data-mr="'+id+'">'+label+'</button>';
  if(returning()){
   box.innerHTML='<header><strong>'+title+'</strong>'+button('close','×')+'</header>'+
    resultBody(7,resultCopy(m,c.results,7,true))+'<footer>'+button('close',c.quiet)+'</footer>';
   box.querySelector('header button').setAttribute('aria-label',c.close);
   box.hidden=false;syncDock();return;
  }
  const controls=intro?button('yes',c.yes)+button('no',c.no):
   (index+1<lines().length?button('next',c.next)+button('skip',c.skip):button('close',c.quiet))+
   (manual&&m.stage<7?button('more',c.more):'')+(context?button('context',c.context):'')+
   (manual&&m.off.length?button('restore',c.restore):'');
  box.innerHTML='<header><strong>'+title+'</strong>'+button('close','×')+'</header><div class="mr-row">'+portrait(false,speaker)+
   '<div aria-live="polite">'+(intro?'':'<b>'+c.names[speaker]+'</b>')+'<p>'+(intro?c.body:line?.slice(1)||'')+'</p></div></div><footer>'+controls+'</footer>';
  box.querySelector('header button').setAttribute('aria-label',c.close);
  for(const b of box.querySelectorAll('[data-part]')){
   const [x,y]=corners[+b.dataset.part];b.style.left=x/64*100+'%';b.style.top=y/64*100+'%';
  }
  box.hidden=false;syncDock();
 }
 function hide(user=false){
  if(!current)return;
  if(current==='invite')m.declined=true;
  if(user&&(!manual||current==='invite')&&m.stage<=4)noteClose(m);
  else if(m.stage<7)m.hold=Math.max(m.hold,m.seconds+rules.cooldown);
  if(current==='c7')box.classList.remove('mr-interrupt');
  box.classList.remove('mr-return');
  box.hidden=true;box.replaceChildren();current='';manual=false;save();
 }
 function show(id,byHand=false){
  if(!id)return;
  if(transitions&&id==='c8'){
   const s=getState();
   if(!m.ads||!m.enabled||m.off.length===5||m.seen.includes('c8')||document.hidden||
      s.workspace!=='computer'||!s.remoteConnected||!safeDesktop(s)||!reconnected())return;
  }
  current=id;index=elapsed=0;manual=byHand;
  if(id==='invite')m.met=true;
  if(id==='hello'){m.declined=false;m.closed=0;}
  if(id==='back')m.reopen=false;
  if(id==='reopen')m.reopen=false;
  if(id===m.pending)m.pending=null;
  if(id==='solved')m.finished=false;
  if(id==='invite'&&byHand)m.opens=0;
  if(!m.seen.includes(id))m.seen.push(id);
  if(id!=='invite'&&!returning()&&!lines().length){hide();return;}
  box.classList.toggle('mr-return',returning());
  const interrupt=id==='c7';
  box.classList.toggle('mr-interrupt',interrupt);
  (interrupt?document.querySelector('.chapter-seven-invitation'):document.body).append(box);
  paint();save();
 }
 function next(){
  if(index+1>=lines().length){hide();return;}
  index++;elapsed=0;paint();
 }
 dock.onclick=()=>{
  if(current){hide(true);return;}
  if(!m.enabled||m.stage===7||getState().chapterEight.letterRead)return;
  if(reporting())return;
  if(m.off.length===5){m.off=[];syncDock();}
  if(m.met&&(!m.declined||m.seen.includes('back')))m.opens++;
  show(choose(m,true,idle),true);
 };
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const action=b.dataset.mr;
  if(b.dataset.part!==undefined){
   const old=lines()[index];m.off.push(+b.dataset.part);save();syncDock();
   if(m.off.length===5||current!=='invite'&&!lines().length){hide(true);return;}
   index=Math.max(0,lines().indexOf(old));paint();return;
  }
  if(action==='yes')show('hello',true);
  else if(action==='next')next();
  else if(action==='restore'){m.off=[];save();paint();}
  else if(action==='more')show(choose(m,true,idle),true);
  else if(action==='context')show(observation(m,getState().read),true);
  else hide(true);
 };
 function activity(e){
  idle=0;
  if(e.type==='pointerdown')pressed=true;
  if(current&&e.key==='Escape'){e.preventDefault();e.stopPropagation();hide(true);return;}
  if(current&&current!=='c7'&&!box.contains(e.target)&&!dock.contains(e.target)&&!e.target.closest?.('[data-action=language],[data-case-language]')&&e.key!=='Tab')hide();
 }
 for(const event of ['pointerdown','keydown','input','wheel'])document.addEventListener(event,activity,true);
 for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>{pressed=false;});
 function sync(){
  const s=getState(),n=chapter(s);
  if(n!==m.stage){
   hide();
   if(!transitions&&m.stage&&n>m.stage&&n<=4)m.finished=true;
   m.since=m.lastProgress=m.seconds;m.stage=n;
   if(n>=5)m.pending=null;
   save();
  }
  syncDock();
  if(current&&n<7&&reporting())hide();
  if(returning()&&s.chapterEight.letterRead)hide();
  if(current&&lang!==s.lang)paint();
  if(current&&s.workspace!=='computer')hide();
  if(current==='c7'&&!box.isConnected)document.querySelector('.chapter-seven-invitation')?.append(box);
 }
 function safeDesktop(s){
  return s.app==='desktop'&&!s.notebookOpen&&!s.clippingsOpen&&!s.vietyInstall.open&&!s.policeInstall.open&&
   !s.chapterEight.letterRead&&!s.chapterEight.decision&&!pressed&&!document.querySelector('dialog[open],.investigation-guide:not([hidden]),#chapter-mail-notice:not([hidden]),[aria-modal=true]:not([hidden]):not(.chapter-seven-invitation)')&&
   !document.activeElement?.matches('input,textarea,select,[contenteditable=true]')&&!window.getSelection()?.toString();
 }
 function tick(){
  const now=performance.now(),dt=Math.min(1,(now-last)/1000);last=now;
  const s=getState();
  if(!m.enabled||document.hidden||document.body.dataset.site!=='xueli'||s.workspace!=='computer'){
   if(current&&current!=='c7')hide();return;
  }
  sync();
  if(m.off.length===5)return;
  if(m.stage===7){
   const panel=document.querySelector('.chapter-seven-invitation:not([hidden])');
   if(!panel||s.chapterSeven.resolution!=='controlled'){hide();return;}
   if(!m.seen.includes('c7'))show('c7');
  }
  const before=m.seconds;m.seconds+=dt;idle+=dt;
  if(Math.floor(before/10)!==Math.floor(m.seconds/10))save();
  const safe=safeDesktop(s);
  if(current){
   if(pressed)return;
   if(!safe&&(!manual||returning())&&m.stage!==7){hide();return;}
   blink=(blink+1)%19;
   const speaking=lines()[index]?.[0];
   for(const img of box.querySelectorAll('[data-frame]')){
    const i=+img.dataset.frame;
    const name=(i===1||i===2)&&blink===0?(i===1?'optics':'dating')+'-blink':
     (i===1||i===2)&&speaking==='2'?(i===1?'optics':'dating')+'-side':
     i===3&&blink%2&&elapsed<2&&speaking?'dental-talk':sprites[i];
    if(img.dataset.name!==name){img.src=image(name);img.dataset.name=name;}
   }
   elapsed+=dt;
   if(current!=='invite'&&index+1<lines().length&&elapsed>=rules.line)next();
   else if(!manual&&elapsed>=(current==='invite'?rules.invite:rules.linger)&&(m.stage===7||!box.matches(':hover,:focus-within')))hide();
   return;
  }
  if(pressed||!safe||m.stage===7||innerWidth<360||innerHeight<400)return;
  if(transitions&&m.stage===8){if(!m.seen.includes('c8'))show('c8');return;}
  if(idle<rules.quiet)return;
  if(m.stage!==8&&(m.seconds<m.next||m.seconds<m.hold))return;
  if(m.stage===8&&m.seen.includes('c8'))return;
  m.next=m.seconds+interval();show(choose(m,false,idle));
 }
 window.addEventListener('pagehide',save);
 setInterval(tick,rules.tick);
 return {sync,chapterNotice:transitions?chapterNotice:null,observe(action,value){observe(m,action,value,transitions);save();},
  settings:()=>m,toggle(k){m[k]=!m[k];hide();save();},
  reset(){hide();m={...initial(),enabled:m.enabled,ads:m.ads};save();sync();}};
}
