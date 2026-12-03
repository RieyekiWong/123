import { noraComplete } from './nora-model.js';

export const VIETY_ICON_FILE='art/viety-app.png';
export const freshVietyInstall=()=>({started:false,open:false,progress:0});
export function restoreVietyInstall(raw,state) {
  if(!noraComplete(state)||raw?.started!==true)return freshVietyInstall();
  return {started:true,open:raw.open===true,progress:Number.isFinite(raw.progress)?Math.max(0,Math.min(100,Math.floor(raw.progress))):0};
}
export function startVietyInstall(state) {
  if(!noraComplete(state)||state.vietyInstall?.started)return false;
  state.vietyInstall={started:true,open:true,progress:0};return true;
}
export function advanceVietyInstall(state) {
  const install=state.vietyInstall;
  if(!noraComplete(state)||!install?.started||!install.open||state.workspace!=='computer'||install.progress>=100)return false;
  install.progress=Math.min(100,install.progress+5);return true;
}

export function createVietyInstaller({root,getState,persist,t,escape,onInstalled=()=>{},onCompleted=()=>{},profile={}}) {
  const {stateKey='vietyInstall',allowed=noraComplete,begin=startVietyInstall,advance=advanceVietyInstall,iconFile=VIETY_ICON_FILE,programName='VIETY',prefix='viety',className='viety-installer'}=profile;
  const panel=document.createElement('section');panel.className=className;panel.hidden=true;
  panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby',`${prefix}-install-title`);panel.setAttribute('aria-modal','false');
  const icon=globalThis.XueliAssets?.[iconFile]||iconFile;
  panel.innerHTML=`<header class="viety-install-titlebar"><h2 id="${prefix}-install-title"></h2><button type="button" data-${prefix}-close>×</button></header><div class="viety-install-body"><img class="viety-install-icon" src="${escape(icon)}" width="128" height="128" alt="" draggable="false"><strong class="viety-install-name">${escape(programName)}</strong><p class="viety-install-status" role="status" aria-live="polite"></p><div class="viety-install-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100">${Array.from({length:16},()=>'<i aria-hidden="true"></i>').join('')}</div></div>`;
  const title=panel.querySelector('h2'),closeButton=panel.querySelector('button'),status=panel.querySelector('.viety-install-status'),bar=panel.querySelector('[role=progressbar]');
  function sync() {
    const state=getState(),install=state[stateKey],wasHidden=panel.hidden;
    if(!panel.isConnected)root.append(panel);
    panel.hidden=state.workspace!=='computer'||!allowed(state)||!install?.started||!install.open;
    title.textContent=t('软件下载安装','Software installation');closeButton.setAttribute('aria-label',t('关闭下载窗口','Close download window'));
    status.textContent=install?.progress===100?t('下载完成','Download complete'):t('下载中...','Downloading...');
    bar.setAttribute('aria-label',t('下载进度','Download progress'));bar.setAttribute('aria-valuenow',String(install?.progress||0));
    const filled=Math.floor((install?.progress||0)*16/100);
    [...bar.children].forEach((segment,index)=>segment.classList.toggle('filled',index<filled));
    if(wasHidden&&!panel.hidden)closeButton.focus({preventScroll:true});
  }
  function close() {
    if(panel.hidden)return;
    getState()[stateKey].open=false;persist();sync();
    root.querySelector(`[data-${prefix}-open]`)?.focus({preventScroll:true});
  }
  closeButton.addEventListener('click',close);
  panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}});
  const timer=setInterval(()=>{if(!document.hidden&&advance(getState())){const completed=getState()[stateKey].progress===100;if(completed)getState()[stateKey].open=false;persist();sync();if(completed){onCompleted();onInstalled();}}},400);
  return {
    sync,
    open() {
      const state=getState();if(!allowed(state)||state[stateKey]?.progress===100)return false;
      begin(state);state[stateKey].open=true;persist();sync();return true;
    },
    dispose(){clearInterval(timer);panel.remove();},
  };
}
