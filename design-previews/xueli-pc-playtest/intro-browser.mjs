import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {INTRO_COPY} from '../xueli-21-chapter-01/opening-intro.js';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3139';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try {
 for(const path of ['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'])for(const lang of ['zh','en']) {
  const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(lang=>{
    window.introToneCount=0;const Audio=window.AudioContext;window.AudioContext=class extends Audio{createOscillator(){window.introToneCount++;return super.createOscillator();}};
    if(lang==='en' && !localStorage.getItem('stillwater-xueli-sample:v1'))localStorage.setItem('stillwater-xueli-sample:v1',JSON.stringify({schema:1,lang:'en',introSeen:false}));
  },lang);
  await page.clock.install();await page.goto(base+path);await expect(page.locator('.opening-intro')).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);await expect(page.locator('.intro-copy .intro-visible')).toHaveCount(1);await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100));
  const overlay=await page.locator('.opening-intro').evaluate(el=>{window.initialIntro=el;window.firstIntroLine=el.querySelector('p');return {bg:getComputedStyle(el).backgroundColor,font:getComputedStyle(el.querySelector('.intro-copy')).fontFamily,align:getComputedStyle(el.querySelector('.intro-copy')).textAlign};});
  expect(overlay.bg).toBe('rgb(0, 0, 0)');expect(overlay.align).toBe('left');expect(overlay.font).toContain(lang==='en'?'Patrick Hand':'Xiaolai');
  const cdp=await context.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');const {root}=await cdp.send('DOM.getDocument');const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'.intro-copy p'});const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});expect(fonts.length).toBeGreaterThan(0);expect(fonts.every(font=>font.isCustomFont && font.familyName.includes(lang==='en'?'Patrick Hand':'Xiaolai'))).toBe(true);await cdp.detach();
  await expect(page.locator('#wechat-host')).toBeEmpty();await expect(page.locator('#workspace-tabs')).toBeHidden();
  await page.clock.runFor(3300);await expect(page.locator('.intro-copy .intro-visible')).toHaveCount(2);
  expect(await page.evaluate(()=>window.initialIntro===document.querySelector('.opening-intro')&&window.firstIntroLine===document.querySelector('.intro-copy p')&&!window.firstIntroLine.hidden)).toBe(true);
  // Run to the tenth line: two 3.3s pauses and seven 2.6s pauses = 24.8s.
  await page.clock.runFor(21500);await expect(page.locator('.intro-copy .intro-visible')).toHaveCount(10);
  expect(await page.locator('.intro-copy p').allTextContents()).toEqual(INTRO_COPY[lang]);
  expect(await page.locator('.intro-copy strong').allTextContents()).toEqual(lang==='zh'?['王楚人','雪梨镇']:['Wang Churen','Snowley']);
  await page.clock.runFor(1200);
  // CSS transforms settle on the compositor clock, independent of the paused story timers.
  await expect.poll(()=>page.locator('.intro-copy p:last-child').evaluate(el=>el.getBoundingClientRect().bottom-innerHeight),{timeout:2500}).toBeLessThanOrEqual(-40);
  await expect(page.locator('.opening-intro')).not.toHaveClass(/intro-fading/);
  if(path.includes('pc-playtest')){await page.screenshot({path:`/tmp/snowley-intro-${lang}.png`,animations:'disabled'});}
  await page.clock.runFor(2300);await expect(page.locator('.opening-intro')).not.toHaveClass(/intro-fading/);
  await page.clock.runFor(1400);await expect(page.locator('.opening-intro')).toHaveClass(/intro-fading/);expect(await page.locator('.opening-intro').evaluate(el=>getComputedStyle(el).opacity)).toBe('1');
  await page.clock.runFor(750);await expect(page.locator('.opening-intro')).toHaveCount(0);await expect(page.locator('#chat-title')).toHaveText('GGbond');
  expect(await page.evaluate(()=>window.introToneCount)).toBe(2);expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')).introSeen)).toBe(true);
  await page.reload();await expect(page.locator('.opening-intro')).toHaveCount(0);expect(await page.evaluate(()=>window.introToneCount)).toBe(0);
  // Explicit intro replay retains the existing game and returns to WeChat.
  const retained=await page.evaluate(()=>{const k='stillwater-xueli-sample:v1',s=JSON.parse(localStorage.getItem(k));s.read=['note','diary'];s.noteDraft='回忆前的笔记';s.choices.surname='ward';localStorage.setItem(k,JSON.stringify(s));return s;});
  await page.addInitScript(s=>{if(!localStorage.getItem('intro-replay-seeded')){localStorage.setItem('stillwater-xueli-sample:v1',JSON.stringify(s));localStorage.setItem('intro-replay-seeded','1');}},retained);
  await page.goto(base+path+'?intro=1');await expect(page.locator('.opening-intro')).toBeVisible();await page.locator('.intro-skip').click();await page.clock.runFor(750);
  const afterReplay=await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')));expect(afterReplay.read).toEqual(retained.read);expect(afterReplay.noteDraft).toBe(retained.noteDraft);expect(afterReplay.choices).toEqual(retained.choices);expect(page.url()).not.toContain('intro=1');
  expect(errors).toEqual([]);console.log('PASS same black background, authored text, fonts, left aligned, cumulative paragraphs, timing, 4s hold, fade, chime, WeChat, no replay',path,lang);
  await context.close();
 }
 // Early Skip cancels every pending sentence and starts the same WeChat once.
 const page=await browser.newPage();await page.clock.install();await page.goto(base+'/design-previews/xueli-pc-playtest/notebook-v1.html');await page.locator('.intro-skip').click();await page.clock.runFor(750);await expect(page.locator('.opening-intro')).toHaveCount(0);await page.clock.runFor(60000);await expect(page.locator('#chat-title')).toHaveText('GGbond');await expect(page.locator('.chat-app')).toHaveCount(1);console.log('PASS early Skip cancels outstanding animation without duplicate chat');await page.close();
}finally{await browser.close();}
