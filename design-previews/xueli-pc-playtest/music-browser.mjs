import {readFileSync} from 'node:fs';
import {join,basename} from 'node:path';
import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {enterRemote,openPersonalNote} from './playtest-helpers.mjs';
import {AVAILABLE_MUSIC} from '../xueli-21-chapter-01/music-files.js';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3139';
const fixture=process.env.SNOWLEY_MUSIC_FIXTURE_URL||'http://127.0.0.1:3141/';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try {
 // The shipping build has no artist MP3s yet: silence is intentional, with no 404 retry loop.
 if(!AVAILABLE_MUSIC.includes('tired'))for(const path of ['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/']) {
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),requests=[];
  page.on('request',r=>{if(/\.mp3(?:\?|$)/.test(r.url()))requests.push(r.url());});
  await page.clock.install();await page.goto(base+path);await expect(page.locator('.intro-copy .intro-visible')).toHaveCount(1);
  await expect(page.locator('[data-music-toggle]')).toBeVisible();await expect(page.locator('#music-volume')).toHaveValue('25');
  expect(await page.evaluate(()=>SnowleyMusic.getState().status)).toBe('unavailable');
  await enterRemote(page);await openPersonalNote(page);await expect(page.locator('#global-music-player')).toHaveCount(1);expect(requests).toEqual([]);
  console.log('PASS local-file placeholders, 25% default, controls in Intro and desktop, one silent player, no failed asset requests',path);await page.close();
 }
 // Valid silent test MP3s are built in /tmp only. They are never shipped as the artist's recordings.
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.musicPlayCalls=0;window.musicSrcWrites=0;
  const play=HTMLMediaElement.prototype.play,src=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
  HTMLMediaElement.prototype.play=function(){if(this.id==='global-music-player')window.musicPlayCalls++;return play.call(this);};
  Object.defineProperty(HTMLMediaElement.prototype,'src',{...src,set(value){if(this.id==='global-music-player')window.musicSrcWrites++;src.set.call(this,value);}});
 });
 // Native media seeks need byte-range responses, as on the deployed static host.
 await page.route('**/audio/music/*.mp3',async route=>{
  const bytes=readFileSync(join(process.env.SNOWLEY_MUSIC_FIXTURE_DIR||'/tmp/snowley-music-fixtures',basename(new URL(route.request().url()).pathname)));
  const range=route.request().headers().range?.match(/bytes=(\d+)-(\d*)/),start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),bytes.length-1):bytes.length-1;
  const headers={'content-type':'audio/mpeg','accept-ranges':'bytes'};if(range)headers['content-range']=`bytes ${start}-${end}/${bytes.length}`;
  await route.fulfill({status:range?206:200,headers,body:bytes.subarray(start,end+1)});
 });
 await page.clock.install();await page.goto(fixture);await expect(page.locator('.intro-copy .intro-visible')).toHaveCount(1);
 expect(await page.evaluate(()=>SnowleyMusic.getState().currentId)).toBe('tired');
 expect(await page.evaluate(()=>SnowleyMusic.getState().gapRemainingMs)).toBe(0);
 await page.locator('.intro-copy').click(); // Real trusted interaction unlocks audible playback.
 await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().status)).toBe('playing');
 await expect.poll(()=>page.locator('#global-music-player').evaluate(a=>a.currentTime)).toBeGreaterThan(.05);
 await page.clock.runFor(2600);expect(await page.locator('#global-music-player').evaluate(a=>a.volume)).toBeCloseTo(.25,2);
 const before=await page.evaluate(()=>{window.originalMusic=SnowleyMusic;window.originalPlayer=document.querySelector('#global-music-player');return {position:originalPlayer.currentTime,plays:musicPlayCalls};});
 await page.locator('.intro-skip').click();await page.clock.runFor(750);await enterRemote(page);await openPersonalNote(page);
 await page.locator('.desktop-icon[data-app=browser]').click();await page.locator('#query').fill('静水旅馆');await page.locator('#search-form button').click();await page.locator('.search-result [data-open=weekly]').click();
 await page.locator('[data-workspace=chat]').click();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);
 expect(await page.evaluate(()=>SnowleyMusic===originalMusic&&document.querySelector('#global-music-player')===originalPlayer)).toBe(true);
 expect(await page.evaluate(()=>musicSrcWrites)).toBe(1);expect(await page.evaluate(()=>musicPlayCalls)).toBe(before.plays);expect(await page.locator('#global-music-player').evaluate(a=>a.currentTime)).toBeGreaterThanOrEqual(before.position);
 await page.locator('#music-volume').evaluate(el=>{el.value='60';el.dispatchEvent(new Event('input',{bubbles:true}));});
 expect(await page.evaluate(()=>SnowleyMusic.getState().volume)).toBe(.6);
 await page.locator('[data-music-toggle]').click();const paused=await page.locator('#global-music-player').evaluate(a=>a.currentTime);
 await page.clock.runFor(180000);expect(await page.locator('#global-music-player').evaluate(a=>a.currentTime)).toBe(paused);
 await page.locator('[data-music-toggle]').click();await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().status)).toBe('playing');expect(await page.evaluate(()=>musicSrcWrites)).toBe(1);
 await page.clock.runFor(2600);expect(await page.locator('#global-music-player').evaluate(a=>a.volume)).toBeCloseTo(.6,2);
 await page.locator('#global-music-player').evaluate(a=>a.currentTime=a.duration-.05);
 await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().status)).toBe('waiting');
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100));
 const gap=await page.evaluate(()=>SnowleyMusic.getState().gapRemainingMs);expect(gap).toBeGreaterThanOrEqual(99000);expect(gap).toBeLessThanOrEqual(190000);
 await page.clock.runFor(10000);await page.locator('[data-music-toggle]').click();const remaining=await page.evaluate(()=>SnowleyMusic.getState().gapRemainingMs);
 expect(remaining).toBe(gap-10000);await page.clock.runFor(200000);expect(await page.evaluate(()=>SnowleyMusic.getState().gapRemainingMs)).toBe(remaining);
 await page.locator('[data-music-toggle]').click();await page.clock.runFor(remaining-1);expect(await page.evaluate(()=>SnowleyMusic.getState().status)).toBe('waiting');
 await page.clock.runFor(1);await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().status)).toBe('playing');expect(await page.evaluate(()=>SnowleyMusic.getState().currentId)).not.toBe('tired');
 const randomId=await page.evaluate(()=>SnowleyMusic.getState().currentId);
 await page.evaluate(()=>SnowleyMusic.pauseRandom());expect(await page.evaluate(()=>SnowleyMusic.getState().status)).toBe('story-paused');
 await page.evaluate(()=>SnowleyMusic.playTrack('hope'));await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().status)).toBe('playing');expect(await page.evaluate(()=>SnowleyMusic.getState().currentId)).toBe('hope');
 await page.evaluate(()=>SnowleyMusic.resumeRandom());await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().status)).toBe('playing');expect(await page.evaluate(()=>SnowleyMusic.getState().currentId)).toBe(randomId);
 await expect(page.locator('#global-music-player')).toHaveCount(1);
 const restartCounters=await page.evaluate(()=>({src:musicSrcWrites,plays:musicPlayCalls}));
 await page.locator('[data-action=reset]').click();await page.locator('[data-action=confirm-reset]').click();await expect(page.locator('.opening-intro')).toBeVisible();
 await page.clock.runFor(50);await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().status)).toBe('playing');
 expect(await page.evaluate(()=>SnowleyMusic===originalMusic&&document.querySelector('#global-music-player')===originalPlayer)).toBe(true);
 expect(await page.evaluate(()=>({src:musicSrcWrites,plays:musicPlayCalls}))).toEqual({src:restartCounters.src+1,plays:restartCounters.plays+1});
 expect(await page.evaluate(()=>SnowleyMusic.getState().currentId)).toBe('tired');
 expect(await page.locator('#global-music-player').evaluate(a=>a.currentTime)).toBeLessThan(2);
 await page.locator('.intro-skip').click();await page.clock.runFor(750);
 await page.locator('[data-music-toggle]').click();await page.reload();
 expect(await page.evaluate(()=>SnowleyMusic.getState().enabled)).toBe(false);await expect(page.locator('#music-volume')).toHaveValue('60');expect(errors).toEqual([]);
 console.log('PASS real local MP3 decoding, autoplay unlock, Tired first and again from zero after restart, fade, uninterrupted Intro/WeChat/files/news, one manager, pause/resume position, frozen random gap, no consecutive repeat, story hooks, persistent volume and off');
 await page.close();
 for(const path of ['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'])for(const enabled of [true,false]) {
  const probe=await browser.newPage({viewport:{width:1440,height:1000}});probe.setDefaultTimeout(10000);
  await probe.addInitScript(enabled=>{
   localStorage.setItem('snowley-music:v1',JSON.stringify({schema:1,enabled,volume:.25,firstCompleted:true,lastId:'loaded',mode:'random',randomPaused:false,random:{phase:'gap',id:null,position:0,remaining:170000}}));
   window.startupPlays=0;const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){if(this.id==='global-music-player')window.startupPlays++;return play.call(this);};
  },enabled);
  await probe.clock.install();await probe.goto(base+path);await expect(probe.locator('.intro-copy .intro-visible')).toHaveCount(1);
  expect(await probe.evaluate(()=>SnowleyMusic.getState().currentId)).toBe('tired');
  expect(await probe.evaluate(()=>SnowleyMusic.getState().gapRemainingMs)).toBe(0);
  if(!enabled) {
   await probe.locator('.intro-copy').click();expect(await probe.evaluate(()=>startupPlays)).toBe(0);
   expect(await probe.evaluate(()=>SnowleyMusic.getState().status)).toBe('paused');
  } else {
   expect(await probe.evaluate(()=>startupPlays)).toBeGreaterThan(0);await probe.locator('.intro-copy').click();
   await expect.poll(()=>probe.evaluate(()=>SnowleyMusic.getState().status)).toBe('playing');
   await expect.poll(()=>probe.locator('#global-music-player').evaluate(a=>a.currentTime)).toBeGreaterThan(.05);
   await enterRemote(probe);
   await probe.locator('#global-music-player').evaluate(a=>a.currentTime=a.duration-.05);
   await expect.poll(()=>probe.evaluate(()=>SnowleyMusic.getState().status)).toBe('waiting');
   const gap=await probe.evaluate(()=>SnowleyMusic.getState().gapRemainingMs);expect(gap).toBeGreaterThan(99000);expect(gap).toBeLessThanOrEqual(190000);
   await probe.locator('[data-action=reset]').click();await probe.locator('[data-action=confirm-reset]').click();await probe.clock.runFor(50);
   await expect.poll(()=>probe.evaluate(()=>SnowleyMusic.getState().status)).toBe('playing');
   expect(await probe.evaluate(()=>SnowleyMusic.getState().currentId)).toBe('tired');
   expect(await probe.evaluate(()=>SnowleyMusic.getState().gapRemainingMs)).toBe(0);
   expect(await probe.locator('#global-music-player').evaluate(a=>a.currentTime)).toBeLessThan(2);
   await expect(probe.locator('#global-music-player')).toHaveCount(1);
  }
  console.log('PASS saved gap cannot delay opening Tired, restart during silence resets Tired, manual off respected',path,enabled);
  await probe.close();
 }
}finally{await browser.close();}
