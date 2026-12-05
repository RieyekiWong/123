// Real opening, preference, old-save and chapter-seven regressions.
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {fresh,openDocument,rememberReadingView,SAVE_KEY} from './chapter-model.js';
import {chapterSevenTrailFixture} from './chapter-seven-fixtures.mjs';
import {BY_ID} from './chapter-data.js';
import {terminalFixture} from './chapter-five-fixtures.mjs';
const directory=fileURLToPath(new URL('../xueli-pc-playtest/',import.meta.url));
const evidence=process.env.SNOWLEY_EVIDENCE_DIR||'/tmp/snowley-start-menu-browser';
await mkdir(evidence,{recursive:true});
const server=createServer(async(req,res)=>{
  try {
    const file=path.resolve(directory,'.'+new URL(req.url,'http://localhost').pathname);
    if(!file.startsWith(directory)){res.writeHead(403).end();return;}
    const bytes=await readFile(file),type={'.html':'text/html; charset=utf-8','.mp3':'audio/mpeg','.wav':'audio/wav'}[path.extname(file)]||'application/octet-stream';
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(bytes);
  }catch {res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url=`http://127.0.0.1:${server.address().port}/index.html`;
// Keep the browser's real user-gesture audio policy for this suite.
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const checks=[],errors=[];const record=checks.push.bind(checks);checks.push=value=>{console.log(value);return record(value);};let current;
async function visit(seed){
  const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();current=page;
  page.on('pageerror',error=>errors.push(error.message));
  if(seed)await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));},{key:SAVE_KEY,state:seed});
  await page.goto(url);await expect(page.locator('.start-menu')).toBeVisible();return page;
}
try {
  let page=await visit();
  assert.deepEqual(await page.locator('.start-menu-actions button').allTextContents(),['开启游戏','设置','English']);
  await expect(page.locator('.opening-intro')).toHaveCount(0);await expect(page.locator('#workspace-tabs')).toBeHidden();
  assert.equal(await page.evaluate(()=>SnowleyMusic.getState().started),false);assert.equal(await page.locator('#global-music-player').count(),1);
  await page.screenshot({path:path.join(evidence,'start-menu-zh.png')});
  await page.locator('[data-start-settings]').click();await expect(page.locator('.start-settings')).toBeVisible();
  await expect(page.locator('[data-start-music]')).toHaveAttribute('aria-pressed','true');assert.equal(await page.evaluate(()=>SnowleyMusic.getState().enabled),true);
  await expect(page.locator('#start-music-volume')).toHaveValue('25');
  await page.locator('[data-start-music]').click();await page.locator('[data-start-sound]').click();
  await page.locator('#start-music-volume').evaluate(el=>{el.value='41';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.screenshot({path:path.join(evidence,'settings-zh.png')});
  assert.equal(await page.evaluate(()=>SnowleyMusic.getState().started),false);
  await page.keyboard.press('Escape');await expect(page.locator('.start-settings')).not.toBeVisible();await expect(page.locator('[data-start-settings]')).toBeFocused();
  await page.locator('[data-start-language]').click();
  assert.deepEqual(await page.locator('.start-menu-actions button').allTextContents(),['Start Game','Settings','中文']);
  await page.screenshot({path:path.join(evidence,'start-menu-en.png')});
  await page.reload();await expect(page.locator('[data-start-game]')).toHaveText('Start Game');
  await page.locator('[data-start-settings]').click();await expect(page.locator('[data-start-music]')).toHaveAttribute('aria-pressed','false');await expect(page.locator('[data-start-sound]')).toHaveAttribute('aria-pressed','false');await expect(page.locator('#start-music-volume')).toHaveValue('41');
  await page.locator('[data-close-settings]').click();await page.locator('[data-start-game]').click();
  await expect(page.locator('.opening-intro')).toBeVisible();await expect(page.locator('.intro-copy p').first()).toHaveText('October 17, 2023.');
  await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().started)).toBe(true);
  assert.equal(await page.evaluate(()=>SnowleyMusic.getState().enabled),false);assert.equal(await page.evaluate(()=>SnowleyMusic.getState().volume),.41);
  await page.locator('.intro-skip').click();await expect(page.locator('#wechat-host')).toBeVisible();
  checks.push('exactly three bilingual opening controls; settings, keyboard close, language and audio preferences survive refresh and carry into Intro/WeChat');
  await page.context().close();

  page=await visit();await page.locator('[data-start-game]').click();await expect(page.locator('.intro-visible').first()).toBeVisible();
  assert.equal(await page.evaluate(()=>SnowleyMusic.getState().enabled),true);
  await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().status),{timeout:15000}).toBe('playing');
  assert.equal(await page.evaluate(()=>SnowleyMusic.getState().currentId),'tired');assert.equal(await page.locator('#global-music-player').count(),1);
  await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().position),{timeout:6000}).toBeGreaterThan(1);
  const position=await page.evaluate(()=>SnowleyMusic.getState().position);
  await page.locator('.intro-skip').click();await expect(page.locator('#wechat-host')).toBeVisible();assert.ok(await page.evaluate(()=>SnowleyMusic.getState().position)>=position);
  checks.push('Start is a real audio gesture: Tired plays with the original Intro and continues into WeChat through one player without restarting');
  await page.context().close();

  let seed=fresh();Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,remoteOpeningRead:true,noteDraft:'已有调查记录',query:'青鸟照相馆',searchShown:true,searches:['青鸟照相馆']});
  seed=openDocument(openDocument(seed,'note'),'profile');seed=rememberReadingView(seed,240);
  page=await visit(seed);const original=await page.evaluate(key=>localStorage.getItem(key),SAVE_KEY);
  await page.locator('[data-start-settings]').click();await page.locator('[data-close-settings]').click();
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),SAVE_KEY),original);
  await page.locator('[data-start-game]').click();await expect(page.locator('.reader[data-document=profile]')).toBeVisible();await expect(page.locator('.opening-intro')).toHaveCount(0);
  let saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);assert.equal(saved.noteDraft,'已有调查记录');assert.equal(saved.query,'青鸟照相馆');assert.deepEqual(saved.read,seed.read);assert.ok(await page.locator('.window-content').evaluate(el=>el.scrollTop)>=230);
  await page.reload();await expect(page.locator('.start-menu')).toBeVisible();await page.locator('[data-start-game]').click();await expect(page.locator('.reader[data-document=profile]')).toBeVisible();assert.ok(await page.locator('.window-content').evaluate(el=>el.scrollTop)>=230);
  await page.locator('.desktop-icons [data-app=mail]').click();await page.locator('[data-open=reply]').click();
  await expect(page.locator('.reader[data-document=reply] .article-body > p').nth(1)).toHaveText(BY_ID.reply.paragraphs.zh[1]);await expect(page.locator('.reader[data-document=reply]')).toContainText('纸质照片和原底片都还在');
  await page.locator('[data-workspace=chat]').click();await page.locator('#workspace-tabs [data-case-language]').click();await page.locator('[data-workspace=computer]').click();
  await expect(page.locator('.reader[data-document=reply] .article-body > p').nth(1)).toHaveText(BY_ID.reply.paragraphs.en[1]);await expect(page.locator('.reader[data-document=reply]')).toContainText('I still have a print and the original negative');await expect(page.locator('.reader[data-document=reply]')).not.toContainText('the original print and negative');await expect(page.locator('.remote-connecting')).toHaveCount(0);await expect(page.locator('#root')).toBeVisible();await page.screenshot({path:path.join(evidence,'june-reply-en.png')});
  checks.push('existing progress, article, query, notes and scroll restore; June’s corrected English reply displays while the Chinese mail stays unchanged');
  await page.context().close();

  seed=fresh();Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,remoteOpeningRead:true,app:'casebook',clickSound:false});seed.draft.person='保留的旧答案';
  page=await visit(seed);await page.locator('[data-start-game]').click();
  const checkLanguagePosition=async()=>{
    await expect(page.locator('[data-case-language]')).toHaveCount(1);
    const button=await page.locator('#workspace-tabs [data-case-language]').boundingBox(),label=await page.locator('#workspace-tabs > span').boundingBox();
    assert.ok(button&&label&&button.x+button.width<=label.x&&Math.abs(button.y-label.y)<20);
  };
  await checkLanguagePosition();
  await expect(page.locator('.casebook .tutorial')).toHaveText('根据找到的线索，填写王楚人原本的计划。');
  await expect(page.locator('.submit-row > p')).toHaveText('确认答案后点击提交，答错了可以重新选择。');
  await expect(page.locator('.legacy-draft summary')).toHaveText('之前填写的答案');
  await expect(page.locator('.bottom-links > span')).toHaveText('答案会自动保存');
  await page.screenshot({path:path.join(evidence,'chapter-one-notes-zh.png')});
  for(const[field,value]of Object.entries({surname:'ward',given:'june',place:'bluebird'}))await page.locator(`#${field}`).selectOption(value);
  await page.locator('#case-form button[type=submit]').click();await expect(page.locator('#feedback')).toBeVisible();
  await expect(page.locator('#surname')).toHaveValue('ward');await expect(page.locator('#given')).toHaveValue('june');await expect(page.locator('#place')).toHaveValue('bluebird');
  await page.locator('#workspace-tabs [data-case-language]').click();
  await expect(page.locator('.casebook .tutorial')).toHaveText("Use the clues you've found to fill in Wang Churen's original plan.");
  await expect(page.locator('.submit-row > p')).toHaveText('Confirm your answers and click Submit. You can change any incorrect answers.');
  await expect(page.locator('.bottom-links > span')).toHaveText('Answers save automatically');
  await page.locator('#purpose').selectOption('group-photo');await page.locator('#case-form button[type=submit]').click();
  await expect(page.locator('.complete-note [data-app=chat]')).toBeVisible();
  assert.deepEqual(await page.locator('.complete-note').evaluate(el=>[...el.childNodes].filter(node=>node.nodeType===3&&node.textContent.trim()).map(node=>node.textContent)),[]);
  await page.screenshot({path:path.join(evidence,'chapter-one-complete-en.png')});
  await page.reload();await page.locator('[data-start-game]').click();await expect(page.locator('.complete-note [data-app=chat]')).toBeVisible();
  assert.equal((await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY)).completed,true);
  await page.locator('.complete-note [data-app=chat]').click();await expect(page.locator('#wechat-host')).toBeVisible();await checkLanguagePosition();
  checks.push('five revised Chapter One instructions render in both languages; wrong answers keep choices, correct answers persist, completion contains only working buttons; the sole language button stays immediately left of the playtest label in PC and WeChat');
  await page.context().close();

  seed=openDocument(terminalFixture(),'CH5-04');Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,remoteOpeningRead:true,clickSound:false});
  page=await visit(seed);await page.setViewportSize({width:1280,height:720});await page.locator('[data-start-game]').click();
  await expect(page.locator('.reader[data-document="CH5-04"]')).toBeVisible();
  const desktopPositions=()=>page.locator('.desktop-icons [data-app],.desk-header,.guide-launcher,#workspace-tabs,.taskbar').evaluateAll(nodes=>nodes.map(node=>{const box=node.getBoundingClientRect();return {app:node.dataset.app||node.className||node.id,x:box.x,y:box.y,width:box.width,height:box.height};}));
  const positions=await desktopPositions(),pane=page.locator('.window-content');
  await page.mouse.move(80,250);await page.mouse.wheel(0,1100);await page.waitForTimeout(120);
  assert.deepEqual(await desktopPositions(),positions);assert.equal(await page.evaluate(()=>scrollY),0);
  const box=await pane.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.wheel(0,500);
  await expect.poll(()=>pane.evaluate(el=>el.scrollTop)).toBeGreaterThan(100);
  assert.deepEqual(await desktopPositions(),positions);assert.equal(await page.evaluate(()=>scrollY),0);
  await page.mouse.wheel(0,20000);await page.waitForTimeout(120);assert.deepEqual(await desktopPositions(),positions);assert.equal(await page.evaluate(()=>scrollY),0);
  await page.mouse.wheel(0,-20000);await expect.poll(()=>pane.evaluate(el=>el.scrollTop)).toBe(0);
  await page.locator('#workspace-tabs [data-case-language]').click();await expect(page.locator('.reader[data-document="CH5-04"]')).toBeVisible();
  const englishPositions=await desktopPositions();await page.mouse.move(80,250);await page.mouse.wheel(0,1100);await page.waitForTimeout(120);assert.deepEqual(await desktopPositions(),englishPositions);assert.equal(await page.evaluate(()=>scrollY),0);
  await page.screenshot({path:path.join(evidence,'fixed-desktop-en.png')});
  checks.push('1280×720 desktop icons, header, eye and taskbar remain stationary during outer scrolling and article-edge overscroll; long articles still scroll in both directions and language changes preserve the reader');
  await page.context().close();

  seed=chapterSevenTrailFixture('zh',Date.now());const deadline=seed.chapterSeven.deadlineAt;
  page=await visit(seed);await expect(page.locator('.chapter-seven-clock')).toHaveCount(0);assert.equal(await page.evaluate(()=>SnowleyMusic.getState().started),false);
  await page.locator('[data-start-game]').click();await expect(page.locator('.chapter-seven-clock')).toBeVisible();saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);assert.equal(saved.chapterSeven.deadlineAt,deadline);assert.equal(await page.evaluate(()=>SnowleyMusic.getState().chapterSilent),true);assert.notEqual(await page.evaluate(()=>SnowleyMusic.getState().status),'playing');
  assert.equal(await page.evaluate(()=>SnowleyStoryFocus()),true);
  checks.push('Chapter Seven resumes its original absolute deadline and remains musically silent; no chapter UI or effects run behind the menu');
  await page.context().close();
  assert.deepEqual(errors,[]);
  const report={passed:true,checks,browserErrors:errors};await writeFile(path.join(evidence,'results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}catch(error){if(current&&!current.isClosed())await current.screenshot({path:path.join(evidence,'failure.png')}).catch(()=>{});throw error;}
finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
