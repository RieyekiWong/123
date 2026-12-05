// Opening controls share the game's existing preferences and music player.
export function createStartMenu({music,getState,onLanguageChange,onSoundChange,onStart}) {
  const menu=document.createElement('section');
  menu.className='start-menu';menu.setAttribute('aria-labelledby','start-menu-title');
  menu.innerHTML=`<div class="start-menu-content"><h1 id="start-menu-title"></h1><nav class="start-menu-actions"><button type="button" data-start-game></button><button type="button" data-start-settings></button><button type="button" data-start-language></button></nav></div><dialog class="start-settings" aria-labelledby="start-settings-title"><header><h2 id="start-settings-title"></h2><button type="button" data-close-settings>×</button></header><div class="start-settings-body"><button type="button" data-start-music data-music-toggle></button><label for="start-music-volume"><span data-start-volume-label></span><div class="start-volume-row"><input id="start-music-volume" type="range" min="0" max="100" step="1"><output for="start-music-volume"></output></div></label><button type="button" data-start-sound></button></div></dialog>`;
  document.body.append(menu);
  const find=selector=>menu.querySelector(selector),dialog=find('dialog'),start=find('[data-start-game]'),settings=find('[data-start-settings]'),language=find('[data-start-language]'),musicToggle=find('[data-start-music]'),sound=find('[data-start-sound]'),slider=find('input'),output=find('output');
  const t=(zh,en)=>getState().lang==='en'?en:zh;
  let started=false;
  function sync() {
    const state=getState(),audio=music.getState(),english=state.lang==='en';
    document.documentElement.lang=english?'en':'zh-CN';menu.lang=english?'en':'zh-CN';
    find('h1').textContent=t('雪梨镇','SNOWLEY');
    find('nav').setAttribute('aria-label',t('主菜单','Main menu'));
    start.textContent=t('开启游戏','Start Game');settings.textContent=t('设置','Settings');
    language.textContent=english?'中文':'English';language.lang=english?'zh-CN':'en';
    language.setAttribute('aria-label',t('切换为英文','Switch to Chinese'));
    find('h2').textContent=t('设置','Settings');find('[data-close-settings]').setAttribute('aria-label',t('关闭设置','Close settings'));
    musicToggle.textContent=audio.enabled?t('背景音乐：开','Music: on'):t('背景音乐：关','Music: off');musicToggle.setAttribute('aria-pressed',String(audio.enabled));
    find('[data-start-volume-label]').textContent=t('音乐音量','Music volume');slider.value=String(Math.round(audio.volume*100));output.textContent=slider.value+'%';
    sound.textContent=state.clickSound?t('交互音效：开','Interaction sounds: on'):t('交互音效：关','Interaction sounds: off');sound.setAttribute('aria-pressed',String(state.clickSound));
  }
  const unsubscribe=music.subscribe(sync);
  settings.addEventListener('click',()=>dialog.showModal());
  find('[data-close-settings]').addEventListener('click',()=>dialog.close());
  language.addEventListener('click',()=>{onLanguageChange(getState().lang==='en'?'zh':'en');sync();});
  musicToggle.addEventListener('click',()=>music.setEnabled(!music.getState().enabled));
  slider.addEventListener('input',()=>music.setVolume(Number(slider.value)/100));
  sound.addEventListener('click',()=>{onSoundChange(!getState().clickSound);sync();});
  start.addEventListener('click',()=>{
    if(started)return;started=true;start.disabled=true;
    if(dialog.open)dialog.close();unsubscribe();menu.remove();onStart();
  });
  start.focus({preventScroll:true});
  return {sync};
}
