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

export function createVietyInstaller({root,getState,persist,t,escape,onInstalled=()=>{}}) {
  const panel=document.createElement('section');panel.className='viety-installer';panel.hidden=true;
  panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','viety-install-title');panel.setAttribute('aria-modal','false');
  const icon=globalThis.XueliAssets?.[VIETY_ICON_FILE]||VIETY_ICON_FILE;
  panel.innerHTML=`<header class="viety-install-titlebar"><h2 id="viety-install-title"></h2><button type="button" data-viety-close>×</button></header><div class="viety-install-body"><img class="viety-install-icon" src="${escape(icon)}" width="128" height="128" alt="" draggable="false"><strong class="viety-install-name">VIETY</strong><p class="viety-install-status" role="status" aria-live="polite"></p><div class="viety-install-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100">${Array.from({length:16},()=>'<i aria-hidden="true"></i>').join('')}</div></div>`;
  const title=panel.querySelector('h2'),closeButton=panel.querySelector('button'),status=panel.querySelector('.viety-install-status'),bar=panel.querySelector('[role=progressbar]');
  function sync() {
    const state=getState(),install=state.vietyInstall,wasHidden=panel.hidden;
    if(!panel.isConnected)root.append(panel);
    panel.hidden=state.workspace!=='computer'||!noraComplete(state)||!install?.started||!install.open;
    title.textContent=t('软件下载安装','Software installation');closeButton.setAttribute('aria-label',t('关闭下载窗口','Close download window'));
    status.textContent=install?.progress===100?t('下载完成','Download complete'):t('下载中...','Downloading...');
    bar.setAttribute('aria-label',t('下载进度','Download progress'));bar.setAttribute('aria-valuenow',String(install?.progress||0));
    const filled=Math.floor((install?.progress||0)*16/100);
    [...bar.children].forEach((segment,index)=>segment.classList.toggle('filled',index<filled));
    if(wasHidden&&!panel.hidden)closeButton.focus({preventScroll:true});
  }
  function close() {
    if(panel.hidden)return;
    getState().vietyInstall.open=false;persist();sync();
    root.querySelector('[data-viety-open]')?.focus({preventScroll:true});
  }
  closeButton.addEventListener('click',close);
  panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}});
  const timer=setInterval(()=>{if(!document.hidden&&advanceVietyInstall(getState())){const completed=getState().vietyInstall.progress===100;if(completed)getState().vietyInstall.open=false;persist();sync();if(completed)onInstalled();}},400);
  return {
    sync,
    open() {
      const state=getState();if(!noraComplete(state))return false;
      startVietyInstall(state);state.vietyInstall.open=true;persist();sync();return true;
    },
    dispose(){clearInterval(timer);panel.remove();},
  };
}
