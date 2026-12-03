import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {fresh,openDocument,submitChoices} from '../xueli-21-chapter-01/chapter-model.js';
import {submitAnnie} from '../xueli-21-chapter-01/annie-model.js';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3144';
const paths=process.env.SNOWLEY_PATHS?.split(',')||['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'];
const output=process.env.SNOWLEY_TEST_OUTPUT||'/tmp/snowley-viety-checks',key='stillwater-xueli-sample:v1';
let seed=submitChoices({...openDocument(openDocument(fresh(),'note'),'profile'),choices:{surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}}).state;
seed=openDocument(seed,'local-investigation-note');Object.assign(seed.annie.draft,{surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年',occupation:'面包店经营者'});seed=submitAnnie(seed).state;
Object.assign(seed,{introSeen:true,workspace:'computer',remoteConnected:true,app:'casebook',casebookChapter:3,clickSound:false,query:'静水旅馆',clippings:[{source:'note',text:'Keep my clipping'}],noteDraft:'Keep my note',noteSource:'note'});
Object.assign(seed.nora.draft,{employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist',observation:'cleared-early',authorSurname:'parker',authorGiven:'noel'});
await mkdir(output,{recursive:true});const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']}),reports=[];
try {
 for(const path of paths)for(const lang of ['zh','en']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[],downloads=[],external=[];
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(e.message));page.on('download',d=>downloads.push(d.suggestedFilename()));page.on('request',r=>{if(new URL(r.url()).hostname.endsWith('.test'))external.push(r.url());});
  await page.addInitScript(({key,seed,lang})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({...seed,lang}));},{key,seed,lang});
  await page.addInitScript(key=>{const pending=sessionStorage.getItem('viety-test-next-save');if(pending){localStorage.setItem(key,pending);sessionStorage.removeItem('viety-test-next-save');}},key);
  await page.clock.install({time:new Date('2026-12-02T18:00:00Z')});await page.clock.pauseAt(new Date('2026-12-02T18:00:01Z'));
  await page.goto(base+path);const panel=page.locator('.viety-installer'),snapshot=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const reopen=async()=>{for(let i=0;i<8;i++){const dismiss=page.locator('[data-dismiss-chapter-mail]:visible,[data-keep-investigating]:visible');if(!await dismiss.count())break;await dismiss.click();}await page.locator('[data-viety-open]').click();};
  const initial=await snapshot();
  await expect(page.locator('#nora-form')).toBeVisible();await expect(panel).toBeHidden();await expect(page.locator('[data-viety-open]')).toHaveCount(0);
  await page.locator('#nora-authorGiven').selectOption('nora');await page.locator('#nora-form button[type=submit]').click();
  expect(Object.keys((await snapshot()).nora.reviews)).toHaveLength(3);await expect(panel).toBeHidden();
  await page.locator('#nora-authorGiven').selectOption('noel');await expect(panel).toBeHidden();
  await page.locator('#nora-form button[type=submit]').click();await expect(panel).toBeVisible();
  await expect(panel.locator('h2')).toHaveText(lang==='zh'?'软件下载安装':'Software installation');await expect(panel.locator('.viety-install-name')).toHaveText('VIETY');
  await expect(panel.locator('.viety-install-status')).toHaveText(lang==='zh'?'下载中...':'Downloading...');await expect(panel.locator('.viety-install-body > *')).toHaveCount(4);
  await expect(panel.locator('[role=progressbar]')).toHaveAttribute('aria-valuenow','0');await expect(panel.locator('button')).toHaveCount(1);
  await expect.poll(()=>panel.locator('img').evaluate(img=>[img.naturalWidth,img.naturalHeight,img.width,img.height])).toEqual([32,32,128,128]);
  expect(await panel.locator('img').evaluate(img=>getComputedStyle(img).imageRendering)).toMatch(/pixelated|crisp-edges/);
  for(const selector of ['.viety-installer','.viety-installer .viety-install-titlebar','.viety-installer .viety-install-progress']) {
   expect(await page.locator(selector).evaluate(el=>[getComputedStyle(el).borderRadius,getComputedStyle(el).backgroundImage,getComputedStyle(el).filter])).toEqual(['0px','none','none']);
  }
  await page.clock.runFor(1600);await expect(panel.locator('[role=progressbar]')).toHaveAttribute('aria-valuenow','20');await expect(panel.locator('i.filled')).toHaveCount(3);
  for(const width of [1280,1440,2048]) {
   await page.setViewportSize({width,height:1000});const bounds=await panel.boundingBox();expect(Math.abs(bounds.x+bounds.width/2-width/2)).toBeLessThanOrEqual(1);
   expect(bounds.y).toBeGreaterThan(50);expect(bounds.y+bounds.height).toBeLessThan(950);
   await page.screenshot({path:output+'/'+(path.includes('xueli-21')?'source':'bundle')+'-'+lang+'-'+width+'.png'});
  }
  await page.setViewportSize({width:1440,height:1000});await panel.locator('[data-viety-close]').click();await expect(panel).toBeHidden();await page.clock.runFor(8000);expect((await snapshot()).vietyInstall.progress).toBe(20);
  await page.reload();await expect(panel).toBeHidden();expect((await snapshot()).vietyInstall.progress).toBe(20);
  await reopen();await expect(panel).toBeVisible();await expect(panel.locator('[role=progressbar]')).toHaveAttribute('aria-valuenow','20');
  await page.keyboard.press('Escape');await expect(panel).toBeHidden();await reopen();await expect(panel).toBeVisible();
  await page.locator('[data-workspace=chat]').click();await expect(panel).toBeHidden();await page.clock.runFor(4000);expect((await snapshot()).vietyInstall.progress).toBe(20);
  await page.locator('.chat-heading [data-connect-remote]').click();await page.clock.runFor(500);await expect(panel).toBeVisible();expect((await snapshot()).vietyInstall.progress).toBe(20);
  await page.locator('[data-workspace=chat]').click();await page.locator('[data-case-language]').click();await page.locator('[data-workspace=computer]').click();
  await expect(panel.locator('h2')).toHaveText(lang==='zh'?'Software installation':'软件下载安装');expect((await snapshot()).vietyInstall.progress).toBe(20);
  await page.locator('[data-workspace=chat]').click();await page.locator('[data-case-language]').click();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(20000);
  await expect(panel).toBeHidden();await expect(page.locator('.viety-public-app')).toBeVisible();await expect(page.locator('.desktop-icon[data-app=viety]')).toBeVisible();
  const completed=await snapshot();for(const field of ['choices','annie','read','clippings','noteDraft','query','clickSound'])expect(completed[field]).toEqual(initial[field]);
  await page.reload();await expect(panel).toBeHidden();await expect(page.locator('.viety-public-app')).toBeVisible();
  await page.locator('[data-viety-casebook]').click();await page.locator('[data-case-chapter="3"]').click();await page.locator('#nora-form button[type=submit]').click();await expect(panel).toBeHidden();expect((await snapshot()).vietyInstall.progress).toBe(100);
  const legacy=structuredClone(completed);delete legacy.vietyInstall;legacy.app='casebook';legacy.casebookChapter=3;await page.evaluate(legacy=>sessionStorage.setItem('viety-test-next-save',JSON.stringify(legacy)),legacy);await page.reload();
  await expect(panel).toBeVisible();await expect(panel.locator('[role=progressbar]')).toHaveAttribute('aria-valuenow','0');
  const early={...fresh(),introSeen:true,workspace:'computer',remoteConnected:true,nora:completed.nora,vietyInstall:completed.vietyInstall};
  await page.evaluate(early=>sessionStorage.setItem('viety-test-next-save',JSON.stringify(early)),early);await page.reload();await expect(panel).toBeHidden();await expect(page.locator('[data-viety-open]')).toHaveCount(0);
  await page.evaluate(()=>{const button=document.createElement('button');button.dataset.vietyOpen='';button.textContent='Test guarded entry';document.querySelector('#root').append(button);button.click();});await expect(panel).toBeHidden();expect((await snapshot()).vietyInstall.started).toBe(false);
  expect(errors).toEqual([]);expect(downloads).toEqual([]);expect(external).toEqual([]);
  reports.push({path,lang,onlyFourFormalReviewsOpenInstaller:true,correctDraftAndThreeReviewsCannotOpen:true,approvedOriginal32IconAt128:true,flatClassicWindowAndSegmentedProgress:true,minimalFourBodyElements:true,closeAndEscapeWork:true,progressPauseAndResume:true,refreshAndWechatReconnect:true,languageSwitchPreservesProgress:true,completedInstallationOpensRealApp:true,repeatedSubmissionDoesNotReplay:true,completedLegacySaveSupported:true,earlyCachedInstallerBlocked:true,investigationAndAudioSettingsPreserved:true,noRealSoftwareDownload:true,layouts:[1280,1440,2048]});
  console.log('PASS pixel VIETY installer',path,lang);await context.close();
 }
 await writeFile(output+'/results.json',JSON.stringify(reports,null,2)+'\n');
} finally {await browser.close();}
