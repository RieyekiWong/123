import {BY_ID} from '../xueli-21-chapter-01/chapter-data.js';
import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {expectNameOnlyMiddleDots,enterRemote,openPersonalNote,skipIntro,discoverIntro,filesHome} from './playtest-helpers.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3144';
const paths=process.env.SNOWLEY_PATHS?process.env.SNOWLEY_PATHS.split(','):['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'];
const output=process.env.SNOWLEY_TEST_OUTPUT||'/tmp/snowley-chapter-three-checks';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const reports=[];
try{
 for(const path of paths)for(const lang of ['zh','en']){
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();page.setDefaultTimeout(10000);
  const errors=[],outside=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(new URL(r.url()).hostname.endsWith('.test'))outside.push(r.url());});
  const snapshot=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')));
  const chat=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-chat:v1')));
  const query=async q=>{await page.locator('#query').fill(q);await page.locator('#search-form button').click();};
  const read=async(q,id)=>{if(!await page.locator('#query').count())await page.locator('.desktop-icon[data-app=browser]').click();await query(q);await page.locator(`.search-result [data-open="${id}"]`).click();await expect(page.locator('.reader')).toHaveAttribute('data-document',id);};
  const notes=async chapter=>{
   if(await page.locator('.notebook-panel header [data-action=toggle-notebook]').count())await page.locator('.notebook-panel header [data-action=toggle-notebook]').click();
   if(await page.locator('.window-title:not([data-app=casebook])').count())await page.locator('.window-title [data-action=minimize]').click();
   if(!await page.locator('.window-title[data-app=casebook]').count())await page.locator('.desktop-icon[data-app=casebook]').click();
   await page.locator(`[data-case-chapter="${chapter}"]`).first().click();
  };
  const lookup=async url=>{await query(url);await expect(page.locator('.search-result')).toHaveCount(1);await page.locator('.search-result [data-open]').click();};
  console.log('Checking all three chapters',path,lang);
  await page.clock.install();await page.goto(base+path+'#web='+encodeURIComponent('http://laowang.blog.test/'));await skipIntro(page);await expect(page.locator('.outside-blog')).toHaveCount(0);
  if(lang==='en')await page.locator('[data-case-language]').click();
  await enterRemote(page);await openPersonalNote(page);
  await read(lang==='zh'?'静水旅馆':'Stillwater Hotel','weekly');
  await expect(page.locator('.search-result [data-open=hotel-open-day]')).toHaveCount(0);
  for(const blogUrl of ['http://laowang.blog.test/','http://outside-window.blog.test/']){await query(blogUrl);await expect(page.locator('.search-result')).toHaveCount(0);await expect(page.locator('.outside-blog')).toHaveCount(0);}
  await read('青鸟照相馆','profile');await read('Bluebird Photo','directory');
  await page.locator('.desktop-icon[data-app=mail]').click();await page.locator('[data-open=reply]').click();
  await notes(1);
  for(const [field,value]of Object.entries({surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}))await page.locator('#'+field).selectOption(value);
  await page.locator('#case-form button[type=submit]').click();
  await page.locator('[data-workspace=chat]').click();await page.clock.runFor(5000);
  await page.locator('[data-chat-action=people]').click();await page.locator('[data-accept-friend]').click();await page.clock.runFor(70000);
  await page.locator('.chat-heading [data-connect-remote]').click();await page.clock.runFor(500);
  await discoverIntro(page);await read('河湾社区中心','NEWS-007');await read('露西沃克','NEWS-018');await read('湖区设施管理公司','NEWS-017');
  for(const term of ['安妮沃克','安妮 沃克','安妮·沃克','Annie Walker']){
   await query(term);const result=page.locator('.search-result [data-open="NEWS-004"]');await expect(result).toHaveText(BY_ID['NEWS-004'].title[lang]);await result.click();await expect(page.locator('.reader')).toHaveAttribute('data-document','NEWS-004');await expect(page.locator('.article-heading h1')).toHaveText(BY_ID['NEWS-004'].title[lang]);
  }
  await read(lang==='zh'?'安妮沃克':'Annie Walker','NEWS-024');
  await expect(page.locator('.article-body > p').last()).toHaveText(lang==='zh'?'采访结束时，安妮看了一眼时间，说自己还得赶回橡树街的店里帮忙。':'At the end of the interview, Annie glanced at the time and said she had to get back to the shop on Oak Street to help out.');
  await read(lang==='zh'?'青鸟照相馆':'Bluebird Photo','directory');await expect(page.locator('.article-heading h1')).toHaveText(lang==='zh'?'桦树街和橡树街商户目录':'Birch Street and Oak Street Business Directory');
  await expect(page.locator('.article-body')).toContainText(lang==='zh'?'经营者：安妮·沃克':'Owner: Annie Walker');
  await expect(page.locator('.article-body')).toContainText(lang==='zh'?'沃克面包店':'Walker Bakery');
  if(lang==='zh')await expect(page.locator('.article-body .search-term').filter({hasText:'安妮·沃克'})).toHaveCount(1);
  await notes(2);await expect(page.locator('#annie-occupation option[value="面包店经营者"]')).toHaveCount(1);
  await read(lang==='zh'?'沃克面包店':'Walker Bakery','NEWS-034');
  await notes(2);
  for(const [field,value]of Object.entries({surname:'walker',given:'lucy',company:'湖区设施管理公司',tenure:'约半年'}))await page.locator('#annie-'+field).selectOption(value);
  await page.locator('#annie-form button[type=submit]').click();await expect(page.locator('[data-case-chapter="3"]')).toHaveCount(0);
  await page.locator('#annie-occupation').selectOption('面包店经营者');await expect(page.locator('[data-case-chapter="3"]')).toHaveCount(0);
  await page.locator('#annie-form button[type=submit]').click();await notes(3);
  await page.clock.runFor(60000);await expect(page.locator('#root')).toBeVisible();
  const guideSpec=await page.evaluate(lang=>{const data=globalThis.StillwaterStoryData,keys=Array.from(data.batches['xueli.chapter-02'].keys);return {keys,texts:keys.map(key=>data.messages[key].text[lang==='en'?1:0])};},lang);
  const guidance=(await chat()).messages.filter(m=>m.key?.startsWith('xueli.chapter-02.'));expect(guidance.map(m=>m.key)).toEqual(guideSpec.keys);
  await page.locator('[data-workspace=chat]').click();await page.locator('[data-chat-room=wcr_new]').first().click();
  const guideBubbles=await page.locator('.chat-bubble').allTextContents();for(const text of guideSpec.texts)expect(guideBubbles).toContain(text);
  await expect(page.locator('.chat-messages')).toContainText(lang==='zh'?'静水旅馆':'Stillwater Hotel');
  await page.reload();await page.clock.runFor(15000);expect((await chat()).messages.filter(m=>m.key?.startsWith('xueli.chapter-02.'))).toHaveLength(guideSpec.keys.length);
  await page.locator('.chat-heading [data-connect-remote]').click();await page.clock.runFor(500);
  console.log('Chapter three opened',lang);await expect(page.locator('.nora-casebook h1')).not.toContainText(lang==='zh'?'诺拉 贝尔':'Nora Bell');await expect(page.locator('.nora-question')).toHaveCount(4);await expect(page.locator('#nora-form select')).toHaveCount(6);
  await expect(page.locator('.nora-question[data-question="5"],[data-question="10"],[data-question="11"]')).toHaveCount(0);
  await expect(page.locator('#nora-authorGiven option[value=noel]')).toHaveCount(1);
  await page.locator('.desktop-icon[data-app=browser]').click();
  for(const term of ['静水','旅馆','诺拉','贝尔','Nora','Bell','Noel','Parker','朱恩','沃德','June','Ward','NEWS-016','金苹果派烘焙大赛','王楚人','photo-notes.txt','June_Ward_reply_2023-10-15.eml']){await query(term);await expect(page.locator('.search-result')).toHaveCount(0);}
  for(const blogUrl of ['http://laowang.blog.test/','http://outside-window.blog.test/']){await query(blogUrl);await expect(page.locator('.search-result')).toHaveCount(0);await expect(page.locator('.outside-blog')).toHaveCount(0);}
  await filesHome(page);await expect(page.locator('[data-folder=hotel]')).toHaveCount(0);
  await page.locator('.desktop-icon[data-app=browser]').click();
  for(const name of ['诺拉 贝尔','Nora Bell']){await query(name);await expect(page.locator('.search-result')).toHaveCount(0);}
  await query(lang==='zh'?'静水旅馆':'Stillwater Hotel');await expect(page.locator('.search-result')).toHaveCount(1);await expect(page.locator('.search-result [data-open=hotel-open-day]')).toHaveCount(1);
  await page.locator('.search-result [data-open=hotel-open-day]').click();await expect(page.locator('.article-body li')).toHaveCount(11);
  await expect(page.locator('.article-body')).toContainText(lang==='zh'?'员工周年大奖获得者：诺拉 贝尔':'Anniversary Staff Award Winner: Nora Bell');
  await expect(page.locator('.reader .article-photo img')).toBeVisible();await expect.poll(()=>page.locator('.reader .article-photo img').evaluate(img=>[img.naturalWidth,img.naturalHeight])).toEqual([800,533]);
  await page.locator('.reader [data-photo=hotel-open-day]').click();await expect(page.locator('.photo-dialog')).toBeVisible();const scale=await page.locator('.photo-scale').innerText();await page.locator('[data-photo-zoom=in]').click();await expect(page.locator('.photo-scale')).not.toHaveText(scale);await page.keyboard.press('Escape');await expect(page.locator('.photo-dialog')).toHaveCount(0);
  for(const name of ['静水旅馆','Stillwater Hotel']){await query(name);await expect(page.locator('.search-result')).toHaveCount(1);await expect(page.locator('.search-result [data-open=hotel-open-day]')).toHaveCount(1);}
  await page.locator('.search-result [data-open=hotel-open-day]').click();
  const staff=await page.locator('.article-body ul').nth(1).innerText();expect(staff).not.toMatch(/前台|经理|receptionist|manager/);
  if(lang==='zh')expect(staff).not.toMatch(/[a-z]/i);
  for(const name of ['诺拉 贝尔','Nora Bell']){await query(name);expect(await page.locator('.search-result [data-open]').evaluateAll(nodes=>nodes.map(n=>n.dataset.open))).toEqual(['hotel-fifth-floor','hotel-cleared-room']);}
  await read(lang==='zh'?'诺拉 贝尔':'Nora Bell','hotel-fifth-floor');
  await expect.poll(()=>page.locator('.reader .article-photo img').evaluate(img=>[img.naturalWidth,img.naturalHeight])).toEqual([2048,1536]);await page.locator('.reader [data-photo=hotel-fifth-floor]').click();await expect(page.locator('.photo-dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('.photo-dialog')).toHaveCount(0);
  await read(lang==='zh'?'诺拉 贝尔':'Nora Bell','hotel-cleared-room');await read(lang==='zh'?'旅馆 免费住宿':'hotel free stay','hotel-free-stay');
  await filesHome(page);await expect(page.locator('[data-folder=hotel]')).toHaveCount(1);
  await notes(3);
  for(const [field,value]of Object.entries({employeeSurname:'bell',employeeGiven:'nora',position:'night-receptionist'}))await page.locator('#nora-'+field).selectOption(value);
  await page.locator('#nora-form button[type=submit]').click();
  expect((await snapshot()).chapterMail['chapter-03-blog']).toBeUndefined();
  await page.locator('#nora-observation').selectOption('cleared-early');await page.reload();
  await expect(page.locator('#nora-observation')).toHaveValue('cleared-early');expect((await snapshot()).chapterMail['chapter-03-blog'].announced).toBe(true);
  await page.locator('#nora-form button[type=submit]').click();await expect(page.locator('#root')).toBeVisible();
  await page.clock.runFor(5000);await page.reload();await page.clock.runFor(120000);
  await expect(page.locator('#root')).toBeVisible();expect((await snapshot()).chapterMail['chapter-03-blog'].read).toBe(false);
  console.log('Nora first three reviewed; reading persistent message batch',lang);const blogMessages=(await chat()).messages.filter(m=>m.key?.startsWith('xueli.nora-blog.'));
  expect(blogMessages).toHaveLength(4);expect(new Set(blogMessages.map(m=>m.key)).size).toBe(4);expect(blogMessages.every(m=>m.conversation==='wcr_new')).toBe(true);
  expect((await snapshot()).read.some(id=>id.startsWith('BLOG-'))).toBe(false);
  await page.locator('[data-workspace=chat]').click();await page.locator('[data-chat-room=wcr_new]').first().click();await page.clock.runFor(400);
  await page.locator('.chat-messages').evaluate(el=>{el.scrollTop=el.scrollHeight;});
  const sharedBlogUrl=page.locator('.chat-bubble').filter({hasText:/^http:\/\/laowang\.blog\.test\/$/});await expect(sharedBlogUrl).toHaveCount(1);await expect(sharedBlogUrl.locator('a')).toHaveCount(0);await expect(page.locator('[data-remote-url]')).toHaveCount(0);const copiedBlogUrl=await sharedBlogUrl.innerText();
  await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);await page.locator('.desktop-icon[data-app=browser]').click();await expect(page.locator('.outside-blog')).toHaveCount(0);await query(copiedBlogUrl);
  await expect(page.locator('.search-result [data-open=blog-home]')).toHaveCount(1);expect((await snapshot()).read).not.toContain('blog-home');await page.locator('.search-result [data-open=blog-home]').click();
  await expect(page.locator('.outside-blog')).toBeVisible();await expect(page.locator('#address-form,#web-address')).toHaveCount(0);await expect(page.locator('.window-content input[type=search]')).toHaveCount(1);
  await expect(page.locator('.blog-banner strong')).toHaveText(lang==='zh'?'隔壁老王':'The Wang Next Door');await expect(page).toHaveTitle(lang==='zh'?'隔壁老王 雪梨镇':'The Wang Next Door Snowley');
  expect(page.url()).toBe(base+path);expect(context.pages()).toHaveLength(1);expect(await page.locator('.blog-nav a').first().getAttribute('href')).toMatch(/^#web=/);
  await page.locator('.blog-nav [data-web-url$="/about/"]').click();await expect(page.locator('.blog-main')).toContainText(lang==='zh'?'我是神秘人':"I'm a mystery.");await expect(page.locator('.blog-main')).not.toContainText('Noel');
  await page.locator('.blog-nav [data-web-url$="/archive/"]').click();await expect(page.locator('.blog-archive-month li')).toHaveCount(4);
  await page.locator('.blog-nav [data-web-url$="/links/"]').click();await expect(page.locator('.blog-main li')).toHaveCount(4);
  await lookup('http://outside-window.blog.test/archive/');await expect(page.locator('.blog-archive-month li')).toHaveCount(4);await expect(page.locator('.reader')).toHaveAttribute('data-document','blog-archive');
  expect(await page.locator('.outside-blog [data-web-url]').evaluateAll(nodes=>nodes.every(n=>n.dataset.webUrl.startsWith('http://laowang.blog.test/')))).toBe(true);
  for(const [slug,count]of [['2006/06/18/lousy-job/',2],['2006/06/24/lousy-hotel/',3],['2006/07/08/lousy-fridge/',2],['2006/07/23/lousy-contest/',3]]){
   await lookup('http://outside-window.blog.test/'+slug);await expect(page.locator('.blog-footer')).toHaveText('http://laowang.blog.test/');await expect(page.locator('.blog-comments article')).toHaveCount(count);
  }
  await expect(page.locator('.blog-post .article-body')).toContainText(lang==='zh'?'第十二届雪梨镇金苹果派烘焙大赛':'12th Annual Snowley Golden Apple Pie Baking Competition');
  await expect(page.locator('.blog-post .article-body a')).toHaveCount(0);await expect(page.locator('.blog-post .search-term').first()).toBeVisible();
  await page.locator('.window-content').evaluate(el=>{el.scrollTop=240;el.dispatchEvent(new Event('scroll',{bubbles:true}));});
  const before=await snapshot();expect(before.read).not.toContain('NEWS-016');
  await page.locator('[data-workspace=chat]').click();await page.locator('.chat-heading [data-connect-remote]').click();await page.clock.runFor(500);
  await expect(page.locator('.reader')).toHaveAttribute('data-document','BLOG-04');
  expect((await snapshot()).appViews.browser.scroll['doc:BLOG-04']).toBe(before.appViews.browser.scroll['doc:BLOG-04']);
  await page.screenshot({path:output+'/'+(path.includes('xueli-21')?'source':'bundle')+'-blog-'+lang+'.png'});
  await query('苹果派');await expect(page.locator('.search-result')).toHaveCount(0);
  await read(lang==='zh'?'雪梨镇 烘焙大赛':'Golden Apple Pie Baking Competition','NEWS-016');
  await expect(page.locator('.article-body')).toContainText(lang==='zh'?'诺尔':'Noel');
  await expect(page.locator('.article-body')).toContainText(lang==='zh'?'黄色鸭子':'yellow duck');
  await notes(3);await page.locator('#nora-authorSurname').selectOption('parker');await page.locator('#nora-authorGiven').selectOption('noel');
  await expect(page.locator('.chapter-continuation')).toHaveCount(0);await page.reload();await expect(page.locator('#nora-authorGiven')).toHaveValue('noel');await expect(page.locator('.chapter-continuation')).toHaveCount(0);
  await page.locator('#nora-form button[type=submit]').click();await expect(page.locator('.chapter-continuation')).toBeVisible();await expect(page.locator('.viety-installer')).toBeVisible();await page.locator('[data-viety-close]').click();
  await page.reload();await expect(page.locator('.chapter-continuation')).toBeVisible();await expect(page.locator('.reviewed-answer')).toHaveCount(4);
  await page.locator('#nora-form button[type=submit]').click();await page.clock.runFor(12000);
  expect((await chat()).messages.filter(m=>m.key==='xueli.nora-blog.2')).toHaveLength(1);
  expect((await chat()).messages.filter(m=>m.key==='xueli.chapter-03.0')).toHaveLength(1);
  await expect(page.locator('[data-case-chapter="4"]')).toHaveCount(0);expectNameOnlyMiddleDots(await page.locator('body').innerText());
  await page.screenshot({path:output+'/'+(path.includes('xueli-21')?'source':'bundle')+'-reviewed-'+lang+'.png'});
  const final=await snapshot();expect(final.completed).toBe(true);expect(Object.keys(final.annie.reviews)).toHaveLength(4);expect(Object.keys(final.nora.reviews)).toHaveLength(4);
  // A stale/forged later reader and delivered chat batch must not expose the
  // blog when a prerequisite review is absent, even if writes are denied.
  await page.goto(base+path+'#web='+encodeURIComponent('http://laowang.blog.test/2006/07/23/lousy-contest/'));await expect(page.locator('.reader')).toHaveAttribute('data-document','BLOG-04');expect(page.url()).toBe(base+path);
  const cachedChat=await chat(),early=structuredClone(final);delete early.nora.reviews[3];early.nora.blogAnswers=null;early.nora.draft.observation='locked-rooms';
  Object.assign(early,{workspace:'chat',app:'browser',doc:'BLOG-04',notebookOpen:false});
  cachedChat.ui.conversation='wcr_new';cachedChat.story.opening.queue=['xueli.nora-blog','xueli.chapter-03'];
  await page.addInitScript(({early,cachedChat})=>{
   localStorage.setItem('stillwater-xueli-sample:v1',JSON.stringify(early));localStorage.setItem('stillwater-xueli-chat:v1',JSON.stringify(cachedChat));
   Storage.prototype.setItem=function(){throw new DOMException('Read-only test','QuotaExceededError');};
  },{early,cachedChat});
  await page.reload();await page.clock.runFor(20000);
  await expect(page.locator('.chat-messages')).not.toContainText('http://laowang.blog.test/');
  await expect(page.locator('[data-remote-url]')).toHaveCount(0);
  await page.locator('.chat-heading [data-connect-remote]').click();await page.clock.runFor(500);
  await expect(page.locator('.outside-blog')).toHaveCount(0);await expect(page.locator('.outside-blog')).toHaveCount(0);
  await query('金苹果派烘焙大赛');await expect(page.locator('.search-result')).toHaveCount(0);
  expect(errors).toEqual([]);expect(outside).toEqual([]);
  reports.push({path,lang,chapterOne:true,chapterTwoFourReviews:true,chapterGuideMessageOnce:true,blogAutoSentFromCorrectFirstThreeDraftAnswers:true,hotelProgrammeOnlySearch:true,userOpenDayPhotoAndZoom:true,userFifthFloorPhotoAndViewer:true,noraReportsRequireProgrammeAndFullName:true,oakStreetDirectoryRevisit:true,annieFullNameFindsNews004:true,bakerySearchAndFourthAnswer:true,noraFourQuestions:true,exactMessageBatchOnce:true,unreadPersists:true,noForcedSwitch:true,internalBlogWebsite:true,allPostsAndComments:true,manualCompetitionSearch:true,refreshAndReconnect:true,crossSourceIdentity:true,futureLocked:true,noExternalBlogRequest:true,newBlogNameAndCanonicalUrl:true,legacyBlogRoutes:true,copiedWechatUrlSearch:true,singleSearchFieldWithoutAddressBar:true,cachedFutureReaderAndChatBlockedWithReadOnlyStorage:true});
  console.log('PASS',path,lang);await context.close();
 }
 await writeFile(output+'/results.json',JSON.stringify(reports,null,2)+'\n');console.log(JSON.stringify(reports,null,2));
}finally{await browser.close();}
