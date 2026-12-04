import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {chapterFourFixture,chapterFiveFixture} from '../xueli-21-chapter-01/chapter-five-fixtures.mjs';
import {chapterSixFixture} from '../xueli-21-chapter-01/chapter-six-fixtures.mjs';
import {MUSIC_LIBRARY} from '../xueli-21-chapter-01/music-library.js';
import {AVAILABLE_MUSIC} from '../xueli-21-chapter-01/music-files.js';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3144',paths=process.env.SNOWLEY_PATHS?.split(',')||['/design-previews/xueli-21-chapter-01/','/design-previews/xueli-pc-playtest/notebook-v1.html'];
const output=process.env.SNOWLEY_TEST_OUTPUT||'/tmp/snowley-chapter-music-checks',key='stillwater-xueli-sample:v1',late=MUSIC_LIBRARY.filter(t=>t.minChapter===5).map(t=>t.id),old=MUSIC_LIBRARY.slice(0,4).map(t=>t.id);
if(!late.every(id=>AVAILABLE_MUSIC.includes(id)))throw Error('Three original uploaded MP3 files must be installed before this real-audio browser check');
await mkdir(output,{recursive:true});const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']}),reports=[];
try{for(const path of paths){
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[],failedRequests=[],loaded=new Set();page.setDefaultTimeout(12000);
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>{if(r.url().includes('/audio/music/')&&r.failure()?.errorText!=='net::ERR_ABORTED')failedRequests.push({url:r.url(),error:r.failure()?.errorText});});page.on('response',r=>{if(r.url().includes('/audio/music/')&&r.ok())loaded.add(new URL(r.url()).pathname.split('/').at(-1));});
 await page.addInitScript(({key,seed})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));
  window.nextMusicRandom=.99;Math.random=()=>window.nextMusicRandom;
  window.musicPlayCalls=0;window.musicSrcWrites=0;const play=HTMLMediaElement.prototype.play,src=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
  HTMLMediaElement.prototype.play=function(){if(this.id==='global-music-player')window.musicPlayCalls++;return play.call(this);};
  Object.defineProperty(HTMLMediaElement.prototype,'src',{...src,set(value){if(this.id==='global-music-player')window.musicSrcWrites++;src.set.call(this,value);}});
 },{key,seed:chapterFourFixture()});
 await page.clock.install({time:new Date('2026-12-03T18:00:00Z')});await page.clock.pauseAt(new Date('2026-12-03T18:00:01Z'));await page.goto(base+path);
 const status=()=>page.evaluate(()=>SnowleyMusic.getState()),snap=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const dismiss=async()=>{for(let i=0;i<12;i++){const b=page.locator('[data-dismiss-chapter-mail]:visible,[data-keep-investigating]:visible');if(!await b.count())return;await b.click();}};
 const notes=async chapter=>{await dismiss();if(await page.locator('.window-title [data-action=minimize]').count())await page.locator('.window-title [data-action=minimize]').click();await page.locator('.desktop-icon[data-app=casebook]').click();await page.locator(`.chapter-tabs [data-case-chapter="${chapter}"]`).click();};
 const endAndDraw=async id=>{
  await expect.poll(async()=>(await status()).status).toBe('playing');
  const before=await status();await page.evaluate(()=>document.querySelector('#global-music-player').dispatchEvent(new Event('ended')));
  const waiting=await status();expect(waiting.status).toBe('waiting');expect(waiting.gapRemainingMs).toBeGreaterThanOrEqual(100000);expect(waiting.gapRemainingMs).toBeLessThanOrEqual(190000);
  if(id){const pool=waiting.eligibleIds.filter(track=>track!==waiting.lastId),index=pool.indexOf(id);expect(index).toBeGreaterThanOrEqual(0);await page.evaluate(n=>window.nextMusicRandom=n,(index+.1)/pool.length);}
  await page.clock.fastForward(waiting.gapRemainingMs-1);expect((await status()).status).toBe('waiting');await page.clock.fastForward(1);
  await expect.poll(async()=>(await status()).status).toBe('playing');if(id)expect((await status()).currentId).toBe(id);expect((await status()).currentId).not.toBe(before.currentId);
  await expect.poll(()=>page.locator('#global-music-player').evaluate(a=>a.readyState)).toBeGreaterThan(0);return before.currentId;
 };
 await page.locator('.desktop-icon[data-app=files]').click();await expect.poll(async()=>(await status()).status).toBe('playing');expect((await status()).currentId).toBe('tired');expect((await status()).chapter).toBe(4);expect((await status()).eligibleIds).toEqual(old);
 await page.evaluate(()=>{window.originalMusic=SnowleyMusic;window.originalPlayer=document.querySelector('#global-music-player');});
 for(let i=0;i<4;i++){await endAndDraw();expect(late).not.toContain((await status()).currentId);}
 await page.locator('.desktop-icon[data-app=browser]').click();await page.locator('#query').fill('保罗·米勒');await page.locator('#search-form button[type=submit]').click();await page.locator('[data-open="CH4-13"]').click();await notes(4);
 for(const [field,value]of Object.entries(chapterFiveFixture().viety.draft))await page.locator('#viety-'+field).selectOption(value);
 const prior=await page.evaluate(()=>({src:musicSrcWrites,id:SnowleyMusic.getState().currentId,position:originalPlayer.currentTime}));await page.locator('#viety-case-form button[type=submit]').click();expect((await status()).chapter).toBe(5);expect((await status()).eligibleIds).toHaveLength(7);expect((await status()).currentId).toBe(prior.id);expect(await page.evaluate(()=>musicSrcWrites)).toBe(prior.src);expect(await page.locator('#global-music-player').evaluate(a=>a.currentTime)).toBeGreaterThanOrEqual(prior.position);
 await page.clock.fastForward(15000);await dismiss();
 for(const id of late){await endAndDraw(id);await expect.poll(()=>page.locator('#global-music-player').evaluate(a=>a.duration)).toBeGreaterThan(60);expect(await page.locator('#global-music-player').evaluate(a=>a.src)).toContain('/audio/music/'+id+'.mp3');}
 await page.locator('#music-volume').evaluate(el=>{el.value='40';el.dispatchEvent(new Event('input',{bubbles:true}));});await page.clock.fastForward(2500);expect(await page.locator('#global-music-player').evaluate(a=>a.volume)).toBeCloseTo(.4,3);
 await page.locator('[data-music-toggle]').click();const stopped=await page.locator('#global-music-player').evaluate(a=>a.currentTime);await page.clock.fastForward(200000);expect(await page.locator('#global-music-player').evaluate(a=>a.currentTime)).toBe(stopped);await page.locator('[data-music-toggle]').click();await expect.poll(async()=>(await status()).status).toBe('playing');
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});expect((await status()).gamePaused).toBe(true);const paused=await page.locator('#global-music-player').evaluate(a=>a.currentTime);await page.clock.fastForward(250000);expect(await page.locator('#global-music-player').evaluate(a=>a.currentTime)).toBe(paused);await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});await expect.poll(async()=>(await status()).status).toBe('playing');
 const baseId=(await status()).currentId;await page.evaluate(()=>{SnowleyMusic.pauseRandom();SnowleyMusic.playTrack('hope');});await expect.poll(async()=>(await status()).status).toBe('playing');expect((await status()).currentId).toBe('hope');await page.evaluate(()=>SnowleyMusic.resumeRandom());await expect.poll(async()=>(await status()).status).toBe('playing');expect((await status()).currentId).toBe(baseId);
 await notes(5);for(const [field,value]of Object.entries(chapterSixFixture().matthew.draft))await page.locator('#matthew-'+field).selectOption(value);await page.locator('#matthew-case-form button[type=submit]').click();expect((await status()).chapter).toBe(6);expect((await status()).eligibleIds).toHaveLength(7);await page.locator('#matthew-complete [data-case-chapter="6"]').click();await expect(page.locator('#vera-case-form fieldset')).toHaveCount(6);await expect(page.locator('#chapter-six-mail-notice')).toHaveText('内部邮箱已解锁新邮件查询功能！');
 for(const id of late)await endAndDraw(id);await page.locator('[data-workspace=chat]').click();await page.locator('[data-workspace=computer]').click();await page.clock.fastForward(500);expect(await page.evaluate(()=>SnowleyMusic===originalMusic&&document.querySelector('#global-music-player')===originalPlayer)).toBe(true);await expect(page.locator('#global-music-player')).toHaveCount(1);
 // A decoder/load error isolates one file, waits normally, then continues the other music.
 const badId=(await status()).currentId;await page.locator('#global-music-player').evaluate(a=>a.dispatchEvent(new Event('error')));expect((await status()).unavailableIds).toContain(badId);expect((await status()).status).toBe('waiting');await page.locator('.desktop-icon[data-app=browser]').click();await page.locator('#query').fill('黑松');await page.locator('#search-form button[type=submit]').click();await expect(page.locator('.search-result')).toHaveCount(2);const gap=(await status()).gapRemainingMs;await page.clock.fastForward(gap);await expect.poll(async()=>(await status()).status).toBe('playing');expect((await status()).currentId).not.toBe(badId);
 expect(errors).toEqual([]);expect(failedRequests).toEqual([]);for(const id of late)expect(loaded.has(id+'.mp3')).toBe(true);const state=await snap();expect(state.chapterSix.mailQueryNoticeShown).toBe(true);
 reports.push({path,actualUploadedFilesDecoded:late,chapterFourExcludesAllThree:true,chapterFiveAndSixIncludeSeven:true,liveProgressUpdatesPoolWithoutRestart:true,firstTiredAndOldFourRetained:true,randomGaps100to190Seconds:true,noConsecutiveRepeats:true,fadeAndVolume:true,mutePauseResumePosition:true,gameVisibilityPauseResume:true,hopeSpecificPlayAndRandomResume:true,singleUninterruptedManager:true,failedFileIsolatedWithoutStoppingGame:true,chapterSixSixQuestionsAndMailNoticeStillWork:true,pageErrors:errors,failedMusicRequests:failedRequests});console.log('PASS real seven-track chapter music',path);await context.close();
 }await writeFile(output+'/results.json',JSON.stringify(reports,null,2)+'\n');
}finally{await browser.close();}
