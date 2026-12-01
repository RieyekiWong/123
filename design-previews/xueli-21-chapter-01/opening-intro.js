// The author's current opening, separate from the in-world local clue file.
export const INTRO_COPY = {
  zh: [
    '2023年10月17日。',
    '我们的朋友，王楚人，失踪了。',
    '我们试着联系他，也问过很多认识他的人。',
    '但没有人知道他究竟去了哪里。',
    '我们只知道，失踪前，他曾经在调查一个叫作雪梨镇的地方。',
    '三年过去了。',
    '我们一直没有放弃寻找，可还是一点线索都没有。',
    '直到最近，我们共同的朋友买到了一台旧电脑。',
    '它来自雪梨镇，里面却留着一些2023年的文件。',
    '虽然我们觉得希望很渺茫，但还是想再试一次。',
  ],
  en: [
    'October 17, 2023.',
    'Our friend, Wang Churen, went missing.',
    'We tried to contact him and asked many people who knew him.',
    'But no one knew where he had gone.',
    'All we knew was that, before he disappeared, he had been investigating a place called Snowley.',
    'Three years have passed.',
    'We have never stopped looking, but we still have no leads.',
    'Until recently, when a mutual friend bought an old computer.',
    'It came from Snowley, yet it held files from 2023.',
    'We feel there is little hope, but we want to try once more.',
  ],
};
export const INTRO_HOLD_MS=4000;
export function playIntro({lang='zh',onFinish,onFirstText=()=>{},onLanguageChange=()=>{}}) {
  lang=lang==='en'?'en':'zh';
  const overlay=document.createElement('section');overlay.className='opening-intro';
  const column=document.createElement('div');column.className='intro-copy';column.setAttribute('aria-live','polite');
  const skip=document.createElement('button');skip.type='button';skip.className='intro-skip';
  const language=document.createElement('button');language.type='button';language.className='intro-language';
  const rows=INTRO_COPY[lang].map((_line,i)=>{
    const p=document.createElement('p');p.hidden=true;p.dataset.introLine=i;
    column.append(p);return p;
  });
  overlay.append(column,language,skip);document.body.append(overlay);
  let timer,finished=false,index=0;
  // Center short memories; move a long accumulated text block up to keep its new line visible.
  function place(){column.style.transform=`translate(-50%, ${column.offsetHeight<=window.innerHeight-120 ? (window.innerHeight-column.offsetHeight)/2 : window.innerHeight-72-column.offsetHeight}px)`;}
  function setLanguage(next) {
    lang=next;overlay.lang=lang==='en'?'en':'zh-CN';
    overlay.setAttribute('aria-label',lang==='en'?'Opening memory':'开场回忆');
    skip.textContent=lang==='en'?'Skip':'跳过';
    language.textContent=lang==='en'?'中文':'English';language.lang=lang==='en'?'zh-CN':'en';
    language.setAttribute('aria-label',lang==='en'?'切换为中文':'Switch to English');
    rows.forEach((p,i)=>{
      const line=INTRO_COPY[lang][i];p.replaceChildren();
      // Only the two author-emphasised names receive emphasis.
      const names=lang==='en'?['Wang Churen','Snowley']:['王楚人','雪梨镇'];
      const name=names.find(name=>line.includes(name));
      if(name && [1,4].includes(i)) { const [before,after]=line.split(name);p.append(before);const strong=document.createElement('strong');strong.textContent=name;p.append(strong,after); }
      else p.textContent=line;
    });
    if(index)place();
  }
  function finish() {
    if(finished)return;finished=true;clearTimeout(timer);skip.disabled=true;language.disabled=true;
    overlay.classList.add('intro-fading');
    timer=setTimeout(()=>{window.removeEventListener('resize',place);overlay.remove();onFinish();},700);
  }
  function reveal() {
    if(finished)return;
    const row=rows[index];row.hidden=false;place();
    const current=index++;
    requestAnimationFrame(()=>{row.classList.add('intro-visible');if(current===0)onFirstText();});
    timer=setTimeout(index<rows.length?reveal:finish,index===rows.length?INTRO_HOLD_MS+800:[0,5].includes(current)?3300:2600);
  }
  language.addEventListener('click',()=>{if(!finished){setLanguage(lang==='en'?'zh':'en');onLanguageChange(lang);}});
  skip.addEventListener('click',finish);window.addEventListener('resize',place);setLanguage(lang);
  // Load these two local fonts before starting; the black screen remains the same.
  Promise.allSettled([document.fonts.load('24px Xiaolai'),document.fonts.load('24px "Patrick Hand"')]).then(()=>{if(!finished)reveal();});
  skip.focus({preventScroll:true});
  return {finish};
}
