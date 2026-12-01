export function createMusicControls({manager,getLanguage,host}) {
  const panel=document.createElement('div');panel.className='global-music-controls';
  panel.innerHTML='<button type="button" data-music-toggle></button><label for="music-volume"><span data-music-volume-label></span><input id="music-volume" data-music-volume type="range" min="0" max="100" step="1"><output for="music-volume"></output></label><span class="music-status" role="status" aria-live="polite"></span>';
  host.append(panel);
  const toggle=panel.querySelector('button'),slider=panel.querySelector('input'),output=panel.querySelector('output'),status=panel.querySelector('.music-status');
  const t=(zh,en)=>getLanguage()==='en'?en:zh;
  function sync(state=manager.getState()) {
    const intro=document.body.dataset.site==='intro';
    panel.classList.toggle('intro-music-controls',intro);
    const parent=intro?document.body:host;if(panel.parentElement!==parent)parent.append(panel);
    toggle.textContent=state.enabled?t('音乐：开','Music: on'):t('音乐：关','Music: off');toggle.setAttribute('aria-pressed',String(state.enabled));
    panel.querySelector('[data-music-volume-label]').textContent=t('音量','Volume');
    slider.setAttribute('aria-label',t('背景音乐音量','Background music volume'));slider.value=String(Math.round(state.volume*100));output.textContent=slider.value+'%';
    const labels={idle:['',''],paused:['已暂停','Paused'],'story-paused':['剧情暂停','Paused for story'],waiting:['安静片刻','A quiet moment'],ended:['已结束','Finished'],unavailable:['音乐暂不可用','Music unavailable'],blocked:['轻点页面开始播放','Click to start music'],loading:['正在载入','Loading'],ready:['','']};
    status.textContent=state.status==='playing'?state.track.title:t(...(labels[state.status]||['','']));
  }
  toggle.addEventListener('click',()=>manager.setEnabled(!manager.getState().enabled));
  slider.addEventListener('input',()=>manager.setVolume(Number(slider.value)/100));
  manager.subscribe(sync);
  return {sync};
}
