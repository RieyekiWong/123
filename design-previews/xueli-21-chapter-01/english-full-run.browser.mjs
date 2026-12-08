// Release acceptance: one fresh browser, no fixture, save seeding or progress mutation.
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const base=fileURLToPath(new URL('.',import.meta.url));
const directory=path.resolve(base,'../xueli-pc-playtest');
const evidence=process.env.SNOWLEY_EVIDENCE_DIR||'/tmp/snowley-english-full-run';
await mkdir(evidence,{recursive:true});
let server=null;
if(!process.env.SNOWLEY_PUBLIC_URL){
 server=createServer(async(req,res)=>{try{const file=path.resolve(directory,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(directory+'/'))return res.writeHead(403).end();const type={'.html':'text/html; charset=utf-8','.mp3':'audio/mpeg','.wav':'audio/wav','.png':'image/png','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(await readFile(file));}catch{res.writeHead(404).end();}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
}
const url=process.env.SNOWLEY_PUBLIC_URL||`http://127.0.0.1:${server.address().port}/notebook-v1.html`;
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--mute-audio']});
const context=await browser.newContext({viewport:{width:1440,height:1000},locale:'en-US',ignoreHTTPSErrors:true});
await context.tracing.start({screenshots:true,snapshots:true,sources:true});
const page=await context.newPage(),errors=[],resourceErrors=[],checks=[],searches=[],localizedScreens=[],voiceEvents=[];
await page.exposeFunction('recordAcceptanceVoice',event=>voiceEvents.push(event));
page.on('pageerror',error=>errors.push(error.message));
page.on('response',response=>{if(response.status()>=400)resourceErrors.push({url:response.url(),status:response.status()});});
page.on('requestfailed',request=>{const failure=request.failure()?.errorText;if(failure!=='net::ERR_ABORTED')resourceErrors.push({url:request.url(),failure});});
page.on('request',request=>{if(new URL(request.url()).hostname.endsWith('.test'))resourceErrors.push({url:request.url(),failure:'A simulated .test URL escaped to the network'});});
await page.clock.install();
await page.addInitScript(()=>{
 window.__voicePlays=[];window.__voiceEnds=[];
 const play=HTMLMediaElement.prototype.play;
 HTMLMediaElement.prototype.play=function(...args){if(this.src.includes('stephen_vitie')){window.__voicePlays.push(this.src);window.recordAcceptanceVoice({kind:'play',src:this.src});this.addEventListener('ended',()=>{window.__voiceEnds.push(this.src);window.recordAcceptanceVoice({kind:'ended',src:this.src});},{once:true});}return play.apply(this,args);};
});
const saveKey='stillwater-xueli-sample:v1';
let testedHtmlSHA256=null;
const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
const tick=async(ms=500)=>{await page.clock.runFor(ms);};
// Only the permitted waiting interval changes. Message order, request acceptance,
// document discoveries, formal answers and every gameplay condition stay real.
async function accelerateChat(){await page.evaluate(()=>{const advance=StillwaterChatOpening.advance;if(advance.acceptanceFastClock)return;const fast=(state,dt,...args)=>advance(state,dt*20,...args);fast.acceptanceFastClock=true;StillwaterChatOpening.advance=fast;});}
async function until(selector,timeout=60000){for(let elapsed=0;elapsed<=timeout;elapsed+=500){if(await page.locator(selector).isVisible().catch(()=>false))return;await tick();}throw Error('Not visible after clock advancement: '+selector);}
async function dismiss(){for(let i=0;i<12;i++){const button=page.locator('[data-dismiss-chapter-mail]:visible,[data-keep-investigating]:visible');if(!await button.count())break;await button.first().click();}const guide=page.locator('[data-guide-close]');if(await guide.isVisible().catch(()=>false))await guide.click();}
async function app(id){await dismiss();await page.locator(`.desktop-icons [data-app="${id}"]`).click();}
async function filesHome(){await app('files');const back=page.locator('[data-action=back-to-index]');if(await back.isVisible().catch(()=>false))await back.click();const home=page.locator('[data-action=folder-home]');if(await home.isVisible().catch(()=>false))await home.click();}
async function notes(chapter){await dismiss();const close=page.locator('.window-title [data-action=minimize]');if(await close.isVisible().catch(()=>false))await close.click();await app('casebook');await page.locator(`.chapter-tabs [data-case-chapter="${chapter}"]`).click();}
async function screenshot(name){await dismiss();await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:path.join(evidence,name+'.png')});}
async function localized(name){
 const leaked=await page.evaluate(()=>{
  const found=[];for(const el of document.querySelectorAll('#root *,#wechat-host *,#workspace-tabs *,.investigation-guide *,.opening-intro *,.chapter-ending-screen *')){
   if(!el.getClientRects().length||!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})||el.closest('[hidden],[data-case-language],[data-start-language],.intro-language,[data-action=language]')||el.closest('.article-end'))continue;
   const bounds=el.getBoundingClientRect();if(bounds.bottom<=0||bounds.top>=innerHeight||bounds.right<=0||bounds.left>=innerWidth)continue;
   const text=[...el.childNodes].filter(node=>node.nodeType===3).map(node=>node.textContent).join('').trim();
   if(/\p{Script=Han}/u.test(text)&&!['张靓颖666','小林鸽子'].includes(text))found.push({text:text.slice(0,200),class:el.className});
  }return found;
 });localizedScreens.push({name,leaked});assert.deepEqual(leaked,[],name+' visible English UI');
}
async function checkpoint(name){const storage=await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(key=>/^(stillwater-xueli-|snowley-music:)/.test(key)).map(key=>[key,localStorage.getItem(key)])));await writeFile(path.join(evidence,'checkpoint-'+name+'.json'),JSON.stringify(storage,null,2)+'\n');}
async function reloadChapter(chapter){
 const before=await saved();await checkpoint('chapter-'+chapter);
 await page.reload();await accelerateChat();await page.locator('[data-start-game]').click();await tick(600);
 const after=await saved();assert.equal(after.lang,'en');assert.deepEqual(after.read,before.read,'read history after Chapter '+chapter);assert.equal(after.completed,before.completed);
 const answers=reviews=>Object.fromEntries(Object.entries(reviews).map(([id,fields])=>[id,Object.fromEntries(Object.entries(fields).filter(([,value])=>value!==''))]));
 for(const family of ['annie','nora','viety','matthew','vera','chapterSix'])assert.deepEqual(answers(after[family].reviews),answers(before[family].reviews),family+' reviews after refresh');
 if(chapter===7)assert.equal(after.chapterSeven.deadlineAt,before.chapterSeven.deadlineAt);
 checks.push('Chapter '+chapter+' refresh preserves English, read history and all formal reviews');
}
async function source(query,id){
 assert.doesNotMatch(query,/\p{Script=Han}/u);searches.push({system:'public',query,id});
 await app('browser');await page.locator('#query').fill(query);await page.locator('#query').press('Enter');
 await expect(page.locator(`[data-open="${id}"]`)).toBeVisible();await page.locator(`[data-open="${id}"]`).click();await expect(page.locator(`[data-document="${id}"]`)).toBeVisible();await localized(id);
}
async function police(section,query,id,count){
 assert.doesNotMatch(query,/\p{Script=Han}/u);searches.push({system:'police-'+section,query,id});
 await app('police');await page.locator(`[data-police-section="${section}"]`).click();await page.locator('#police-query').fill(query);await page.locator('#police-query').press('Enter');
 if(count!==undefined)await expect(page.locator('[data-police-record]')).toHaveCount(count);
 if(id){await page.locator(`[data-police-record="${id}"]`).click();await expect(page.locator(`[data-document="${id}"]`)).toBeVisible();await localized(id);}
}
async function choose(selector,entries){for(const [field,label]of Object.entries(entries))await page.locator(selector.replace('{}',field)).selectOption({label});}
async function chat(){await dismiss();await page.locator('[data-workspace=chat]').click();const mystery=page.locator('[data-chat-room=wcr_new]');if(await mystery.isVisible())await mystery.click();}
async function computer(){await page.locator('[data-workspace=computer]').click();await tick(600);await expect(page.locator('#root')).toBeVisible();}

try{
 // The complete inline game exceeds Chromium's inspector response cache on
 // HTTPS. Verify its bytes before navigation without the inspector cache. Curl
 // also honors the execution environment's HTTPS proxy, unlike Node's direct
 // HTTP client. This reads the exact public URL and never writes game state.
 const build=process.env.SNOWLEY_PUBLIC_URL?(await promisify(execFile)('curl',['--fail','--silent','--show-error','--compressed','--max-time','60',url],{encoding:null,maxBuffer:64*1024*1024})).stdout:await readFile(path.join(directory,'notebook-v1.html'));
 testedHtmlSHA256=createHash('sha256').update(build).digest('hex');
 if(process.env.SNOWLEY_EXPECTED_HTML_SHA256)assert.equal(testedHtmlSHA256,process.env.SNOWLEY_EXPECTED_HTML_SHA256,'published HTML matches the reviewed build');
 const entry=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
 assert.equal(entry.status(),200);
 await accelerateChat();
 assert.equal(await page.evaluate(key=>localStorage.getItem(key),saveKey),null);
 await page.locator('[data-start-language]').click();await expect(page.locator('[data-start-game]')).toHaveText('Start Game');await screenshot('00-start-menu-en');
 await page.locator('[data-start-game]').click();await expect(page.locator('.opening-intro')).toBeVisible();await page.evaluate(()=>document.fonts.ready);await tick(34000);await expect(page.locator('.opening-intro')).toHaveCount(0);
 await tick(7000);await expect(page.locator('.remote-connection-card button')).toBeDisabled();
 await page.locator('[data-chat-action=people]').click();await page.locator('[data-accept-friend]').click();await tick(7000);await localized('opening-chat');assert.equal((await saved()).remoteOpeningRead,true);
 await page.locator('[data-chat-room=gg]').click();await page.locator('.remote-connection-card button').click();await tick(600);
 await app('files');await page.locator('button[data-folder=personal]').click();await page.locator('[data-file=note]').click();await localized('photo-memo');
 await source('Stillwater Hotel','weekly');await chat();await tick(10000);await tick(2500);if((await saved()).workspace==='chat')await computer();await tick(4000);
 await source('Bluebird Photo','profile');await source('Bluebird Photo','directory');
 await app('mail');await page.locator('[data-open=reply]').click();await expect(page.locator('.reader')).toContainText('I still have a print and the original negative');
 await notes(1);await choose('#{}',{surname:'Ward',given:'June',place:'Bluebird Photo',purpose:'Original staff photograph or negative'});await page.locator('#case-form button[type=submit]').click();assert.equal((await saved()).completed,true);
 await localized('chapter-one-reviewed');await screenshot('01-chapter-one-reviewed');await reloadChapter(1);checks.push('Fresh English opening, request/read gate, English clues and Chapter One formal review');console.log('Chapter One passed');

 await chat();await tick(10000);await computer();await filesHome();await page.locator('button[data-folder=personal]').click();await page.locator('button[data-folder=unsorted]').click();await page.locator('[data-file=local-investigation-note]').click();
 await source('Riverbend Community Center','NEWS-007');await source('Lake District Facilities Management Company','NEWS-017');await source('Lucy Walker','NEWS-018');await source('Annie Walker','NEWS-004');await source('Annie Walker','NEWS-024');await source('Bluebird Photo','directory');await source('Walker Bakery','NEWS-034');
 await notes(2);await choose('[data-annie-field="{}"]',{surname:'Walker',given:'Lucy',company:'Lake District Facilities Management Company',tenure:'About six months',occupation:'Bakery owner'});await page.locator('#annie-form button[type=submit]').click();assert.equal(Object.keys((await saved()).annie.reviews).filter(id=>Number(id)<=4).length,4);
 await screenshot('02-chapter-two-reviewed');await reloadChapter(2);console.log('Chapter Two passed');

 await chat();await tick(10000);await computer();await source('Stillwater Hotel','hotel-open-day');await source('Nora Bell','hotel-fifth-floor');await source('Nora Bell','hotel-cleared-room');
 await notes(3);await choose('[data-nora-field="{}"]',{employeeSurname:'Bell',employeeGiven:'Nora',position:'Night receptionist',observation:'B. Rooms were cleared early'});
 await chat();await tick(14000);await expect(page.locator('[data-story-key="xueli.nora-blog.2"]')).toContainText('http://laowang.blog.test/');await computer();
 await source('http://laowang.blog.test/','blog-home');
 for(const id of ['BLOG-01','BLOG-02','BLOG-03','BLOG-04']){if(id!=='BLOG-01')await source('http://laowang.blog.test/','blog-home');const post=page.locator('.blog-post-list [data-web-url]').nth(Number(id.slice(-1))-1);await post.click();await expect(page.locator(`[data-document="${id}"]`)).toBeVisible();await localized(id);}
 await source('Golden Apple Pie Baking Competition','NEWS-016');await source('Vin Diesel Long','baking-dragon-profile');await notes(3);await choose('[data-nora-field="{}"]',{authorSurname:'Parker',authorGiven:'Noel'});await page.locator('#nora-form button[type=submit]').click();await tick(10000);assert.equal((await saved()).vietyInstall.progress,100);await reloadChapter(3);checks.push('English Nora clues, blog URL/four posts, contest and VIETY installation');console.log('Chapter Three passed');

 await checkpoint('start-chapter-4');await app('viety');for(const id of ['CH4-01','CH4-02','CH4-03','CH4-04','CH4-05','CH4-06']){await page.locator(`[data-open="${id}"]`).click();await localized(id);await page.locator('[data-action=back-to-index]').click();}
 await source('The First Meeting Rite','CH4-07');await source('The Confession Rite','CH4-08');await source('Memory Sunday','CH4-09');await source('Thomas Hudson','CH4-10');await source('Thomas Hudson','CH4-11');await source('New Life Program','CH4-12');await source('New Life Program','CH4-14');await source('Paul Miller','CH4-13');
 await notes(4);await choose('[data-viety-field="{}"]',{initiation:'The First Meeting Rite',recording:'Testimony Recording',archive:'Lake District Records Preservation Center',programme:'New Life Program',officerSurname:'Reed',officerGiven:'Matthew'});await page.locator('#viety-case-form button[type=submit]').click();await tick(10000);assert.equal((await saved()).policeInstall.progress,100);await reloadChapter(4);checks.push('English VIETY, all rite/program searches, five formal reviews and Police terminal installation');console.log('Chapter Four passed');

 await checkpoint('start-chapter-5');await chat();await tick(9000);await computer();await source('Paul Miller','CH5-01');await page.locator('.reader .article-end').scrollIntoViewIfNeeded();await page.locator('[data-file-case-news="CH5-01"]').click();await page.locator('[data-case-folder=personal]').click();await page.locator('[data-confirm-case-folder]').click();assert.ok((await saved()).matthew.filedSources.includes('CH5-01'));
 await source('silver pocket recorder','CH5-02');await source('Oak Street Secondhand Shop','CH5-03');await police('evidence','EV',undefined,4);await police('evidence','EV-0719','CH5-EV-0719');await expect(page.locator('.reader')).toContainText('2007');await police('evidence','EV-0718','CH5-EV-0718');
 await source('Snowley Police Department','CH5-05');await source('Public Service','CH5-06');await police('cases','Alan Price','CH5-PERSON-ALAN');await police('cases','07-0526','CH5-CASE-0526');await police('mail','CP-0602','CH5-MAIL-CP0602');await police('cases','CP-0602','CH5-CASE-CP0602');await police('cases','043','CH5-PERSON-043');await source('Matthew Reed','CH5-07');await police('cases','0711','CH5-CASE-0711');await police('mail','0711',undefined,2);await police('mail','0711','CH5-MAIL-0711');await police('mail','0711','CH5-NOTICE-0711');await source('Technological Baptism','CH5-08');
 await notes(5);await choose('[data-matthew-field="{}"]',{month:'6',day:'2',missingEvidence:'Gas station surveillance videotape',recipientSurname:'Price',recipientGiven:'Alan',withdrawalSurname:'Cole',withdrawalGiven:'Brian',busOwner:'Lake District Facilities Management Company',assistedRite:'Technological Baptism'});await page.locator('#matthew-case-form button[type=submit]').click();assert.equal(Object.keys((await saved()).matthew.reviews).length,6);await reloadChapter(5);checks.push('English evidence/case/mail searches, filing and all six Matthew reviews');console.log('Chapter Five passed');

 await notes(6);await checkpoint('start-chapter-6');await chat();await tick(10000);await page.locator('[data-ch6-opening-vera]').click();await expect(page.locator('.reader')).toContainText('Lucy came to Snowley for work');
 await source('17 White Birch Street','CH6-NEWS-01');await source('Grey Crow Investigation Agency','CH6-NEWS-01');await source('Black Pine Information Services','CH6-NEWS-02');await source('Vera Chen','CH6-NEWS-03');await expect(page.locator('.reader')).toContainText('Vera: My favorite is Chrysanthemum Hero and the Peach Blossom Beast.');
 await chat();await tick(10000);await computer();await source('http://vera-chen.home.test/','CH6-VERA-HOME');await page.locator('#vera-password').fill('Chrysanthemum Hero and the Peach Blossom Beast');await page.locator('#vera-site-login button[type=submit]').click();
 for(const id of ['CH6-VERA-NOTE-01','CH6-VERA-NOTE-02']){if(id.endsWith('02')){await source('http://vera-chen.home.test/','CH6-VERA-HOME');}await page.locator(`[data-open="${id}"]`).click();await expect(page.locator(`[data-document="${id}"]`)).toBeVisible();}
 await police('cases','MP-1999-041','CH6-POLICE-MP-1999-041');await police('cases','018','CH6-POLICE-018');await chat();await page.locator('[data-ch6-opening-price]').click();await police('mail','Annie Walker','CH6-POLICE-MAIL-PRICE');await police('evidence','EV-1996-083','CH6-EV-1996-083');await source('Stillwater Hotel basement','CH6-NEWS-BASEMENT');await police('mail','Nora Bell','CH6-POLICE-MAIL-NORA');await police('mail','Nora Bell','CH6-POLICE-MAIL-URGENT');await source('Stephen Dylan','CH6-NEWS-DYLAN');
 await notes(6);await choose('#vera-{}',{company:'Black Pine Information Services',personSurname:'Harris',personGiven:'Peter',helperSurname:'Reed',helperGiven:'Matthew',approverSurname:'Price',approverGiven:'Alan',destination:'Stillwater Hotel',orderSurname:'Price',orderGiven:'Alan',chiefSurname:'Dylan',chiefGiven:'Stephen'});await page.locator('#vera-case-form button[type=submit]').click();assert.equal(Object.keys((await saved()).vera.reviews).length+Object.keys((await saved()).chapterSix.reviews).length,6);await reloadChapter(6);checks.push('Both English sixth-chapter lines, movie password, private records and all six formal reviews');console.log('Chapter Six passed');

 await tick(7000);await until('.chapter-seven-clock');await tick(6000);await expect(page.locator('.desktop-icons [data-app]')).toHaveCount(0);await page.locator('[data-guide-open]').click();await tick(7000);await app('files');await page.locator('[data-file="CH7-URGENT"]').click();await expect(page.locator('.reader')).toContainText('Snowley meteorite');await localized('emergency');
 await checkpoint('start-chapter-7');await source('Snowley meteorite','CH7-NEWS-METEORITE');await source('Black Pine Farm','CH7-NEWS-FARM');await source('North Ridge Land Management Company','CH7-NEWS-NORTH-RIDGE');
 await app('browser');await page.locator('#query').fill('Stephen Dylan');searches.push({system:'public',query:'Stephen Dylan',id:'CH7-DYLAN-BIOGRAPHY'});await page.locator('#query').press('Enter');await tick(25000);await expect(page.locator('[data-document="CH7-DYLAN-BIOGRAPHY"]')).toBeVisible();assert.equal((await saved()).chapterSeven.phase,'complete');await source('2007','CH7-NEWS-ASCENSION');await source('Ascension','CH7-ASCENSION-BOOKLET');await notes(7);await choose('[data-chapter-seven-field="{}"]',{impactPlace:'Black Pine Farm',buyer:'North Ridge Land Management Company',ritual:'Ascension'});await page.locator('#chapter-seven-form button[type=submit]').click();assert.equal(Object.keys((await saved()).chapterSeven.reviews).length,3);await source('Nora Bell','CH7-NEWS-MATTHEW-ARREST');await source('Vera Chen','CH7-NEWS-FARM-SECRETS');
 await app('browser');await page.locator('#query').fill('Vitie');searches.push({system:'public',query:'Vitie',id:'CH7-NEWS-METAL-EXHIBITION'});await page.locator('#query').press('Enter');await page.waitForFunction(()=>window.__voiceEnds.some(src=>src.includes('stephen_vitie_voice.en.mp3')),null,{timeout:25000});await page.locator('[data-open="CH7-NEWS-METAL-EXHIBITION"]').click();await tick(15500);
 await page.waitForFunction(()=>window.__voiceEnds.some(src=>src.includes('stephen_vitie_second.en.mp3')),null,{timeout:25000});await tick(5000);await expect(page.locator('[data-document="CH7-VT-017"]')).toBeVisible();await expect(page.locator('#query')).toHaveValue('VT_0x7F//R3D_A1#%9@!!_00██');
 await page.locator('.reader .article-body > :last-child').scrollIntoViewIfNeeded();await tick(600);await page.locator('.window-title [data-action=close-window]').click();await page.waitForFunction(()=>window.__voiceEnds.some(src=>src.includes('stephen_vitie_invitation.en.mp3')),null,{timeout:50000});await until('[data-accept-invitation]');await localized('invitation');await screenshot('07-invitation-en');await reloadChapter(7);
 const remainingBefore=(await saved()).chapterSeven.deadlineAt;await page.locator('[data-accept-invitation]').click();await tick(500);await expect(page.locator('.chapter-ending-screen')).toContainText('BAD END 1');await expect(page.locator('.chapter-ending-screen')).toContainText('New Life Program');await screenshot('bad-end-1-en');await page.locator('[data-return-ending]').click();await expect(page.locator('[data-accept-invitation]')).toBeVisible();assert.ok((await saved()).chapterSeven.deadlineAt>=remainingBefore-1000);
 const remaining=await page.locator('.invitation-countdown').textContent();const [minutes,seconds]=remaining.split(':').map(Number);await page.clock.fastForward((minutes*60+seconds+2)*1000);await tick(7000);await expect(page.locator('[data-story-key="xueli.chapter-08-reconnect.8"]')).toBeVisible();await expect(page.locator('[data-workspace=computer]')).toBeEnabled();await computer();checks.push('English panic/eye/Emergency, controlled cursor, all three English voice events, BAD END 1 retry and unchanged deadline recovery');console.log('Chapter Seven and BAD END 1 passed');

 await checkpoint('start-chapter-8');await app('casebook');await expect(page.locator('[data-ch8-question]')).toHaveCount(0);await expect(page.locator('.desktop-icons [data-app=browser]')).toContainText('Invincible Search');await app('files');assert.equal(await page.locator('.folder-card').first().getAttribute('data-folder'),'important');await page.locator('button[data-folder=important]').click();await expect(page.locator('[data-file="CH7-VT-017"]')).toBeVisible();
 const records=[['Wang Churen VT-107','CH8-VT-107'],['Stillwater Hotel SH-0722','CH8-SH-0722'],['Nora Bell NW-0724','CH8-NW-0724'],['Annie Walker AW-0722','CH8-AW-0722'],['Vera Chen VC-0916','CH8-VC-0916'],['Matthew Reed MR-0912','CH8-MR-0912'],['Annie Walker VT-4-OBS','CH8-VT-4-OBS-ANNIE'],['Nora Bell VT-4-OBS','CH8-VT-4-OBS-NORA'],['Vera Chen VT-4-OBS','CH8-VT-4-OBS-VERA'],['Matthew Reed VT-4-OBS','CH8-VT-4-OBS-MATTHEW'],['Wang Churen PD-1018','CH8-PD-1018'],['Wang Churen VT-2023-04','CH8-VT-2023-04'],['Wang Churen SYS-1021','CH8-SYS-1021'],['Wang Churen SYS-1022','CH8-SYS-1022']];
 for(const [query,id]of records){await source(query,id);if(id==='CH8-PD-1018')for(const fragment of ['VT-','2023','04'])await expect(page.locator('.reader')).toContainText(fragment);if(id!=='CH8-SYS-1022')await expect(page.locator('[data-ch8-question]')).toHaveCount(0);}
 await expect(page.locator('[data-ch8-question]')).toHaveCount(0);await expect(page.locator('.reader')).toContainText('After I escaped, I found a way to get that computer into your hands');await expect(page.locator('.reader')).toContainText('Now, can you help me figure out who I am?');await page.locator('.reader .article-body > :last-child').scrollIntoViewIfNeeded();await tick(700);await expect(page.locator('[data-ch8-question]')).toBeVisible();await expect.poll(()=>page.evaluate(()=>SnowleyMusic.getState().currentId)).toBe('tired');await reloadChapter(8);
 await page.locator('[data-ch8-identity=annie]').check();await page.locator('#chapter-eight-identity-form button[type=submit]').click();await tick(9000);await expect(page.locator('[data-story-key^="xueli.chapter-08-bad2."]')).toHaveCount(18);await expect(page.locator('.chapter-ending-screen')).toContainText('BAD END 2');await expect(page.locator('.chapter-ending-screen')).toContainText('The Forgotten');await screenshot('bad-end-2-en');
 const readBefore=(await saved()).read;await page.locator('[data-return-ending]').click();assert.deepEqual((await saved()).read,readBefore);for(const id of ['annie','nora','vera','matthew','churen'])await page.locator(`[data-ch8-identity="${id}"]`).check();await page.locator('#chapter-eight-identity-form button[type=submit]').click();await tick(10000);await expect(page.locator('.true-ending-screen h1')).toHaveText('True Ending');await expect(page.locator('.true-ending-screen h2')).toHaveText('A glimmer of hope is born from suffering.');await localized('true-ending');await screenshot('08-true-ending-en');
 await page.reload();await page.locator('[data-start-game]').click();await expect(page.locator('.true-ending-screen h1')).toHaveText('True Ending');assert.equal((await saved()).chapterEight.decision,'true');checks.push('All fourteen English archive queries, all four VT-4-OBS records/fragments, final letter/Tired/empty-until-read notes, all 18 BAD END 2 lines, retry and persisted full English True Ending');
 const voices=voiceEvents;for(const name of ['stephen_vitie_voice.en.mp3','stephen_vitie_second.en.mp3','stephen_vitie_invitation.en.mp3'])assert.ok(voices.some(event=>event.kind==='ended'&&event.src.endsWith(name)),name+' completed naturally');assert.ok(voices.every(event=>event.src.includes('.en.mp3')));
 assert.deepEqual(errors,[]);assert.deepEqual(resourceErrors,[]);const result={passed:true,url,testedCommit:process.env.SNOWLEY_TEST_COMMIT||null,testedHtmlSHA256,freshBrowser:true,saveSeeding:false,progressMutation:false,checks,searches,localizedScreens,voices,browserErrors:errors,resourceErrors};await writeFile(path.join(evidence,'results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({passed:true,url,checks:checks.length,searches:searches.length,browserErrors:errors,resourceErrors},null,2));
}catch(error){await screenshot('failure').catch(()=>{});await writeFile(path.join(evidence,'failure.json'),JSON.stringify({message:error.message,checks,searches,localizedScreens,browserErrors:errors,resourceErrors},null,2));throw error;}
finally{await context.tracing.stop({path:path.join(evidence,'trace.zip')});await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
