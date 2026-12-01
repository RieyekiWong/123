import {enterRemote} from './playtest-helpers.mjs';
import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
const base=process.env.SNOWLEY_BASE || 'http://127.0.0.1:3139';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const reports=[];
try {
 for(const path of ['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/']) for(const lang of ['zh','en']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000);
  console.log('Checking chapter two',path,lang);
  await page.clock.install();await page.goto(base+path);
  if(lang==='en')await page.locator('[data-case-language]').click();
  await enterRemote(page);
  await page.locator('.desktop-icon[data-app=files]').click();
  await expect(page.locator('.reader')).toHaveAttribute('data-document','note');
  await expect(page.locator('.article-end .primary')).toHaveCount(0);
  await expect(page.locator('.article-body')).not.toContainText('背面');
  await page.locator('.desktop-icon[data-app=files]').click();
  await expect(page.locator('[data-folder=mail]')).toHaveCount(0);
  await page.locator('.desktop-icon[data-app=mail]').click();
  await page.locator('[data-open=reply]').click();
  await expect(page.locator('.reader')).toHaveAttribute('data-document','reply');
  await expect(page.locator('.window-title')).toContainText(lang==='zh'?'邮件':'Mail');
  await expect(page.locator('.article-body')).toContainText(lang==='zh'?'下午三点':'three in the afternoon');
  await page.locator('.desktop-icon[data-app=files]').click();
  await expect(page.locator('[data-folder=mail]')).toHaveCount(1);
  await page.locator('.desktop-icon[data-app=browser]').click();
  await page.locator('[data-action=toggle-favorites]').click();
  await expect(page.locator('.local-favorites')).toBeVisible();
  await expect(page.locator('.local-favorites')).not.toContainText('Lucy');
  await expect(page.locator('.local-favorites [data-open=NEWS-007]')).toBeDisabled();
  const query=async q=>{await page.locator('#query').fill(q);await page.locator('#search-form button').click();};
  for(const q of ['露西·沃克','Lucy Walker','1996','2007','记忆星期日','news-018.html','June_Ward_reply_2023-10-15.eml','王楚人','W.C.']){await query(q);await expect(page.locator('.search-result [data-open^="NEWS-"]')).toHaveCount(0);if(q!=='2007')await expect(page.locator('.search-result')).toHaveCount(0);}
  // An injected direct click still passes through the model gate.
  await page.locator('.local-favorites [data-open=NEWS-007]').evaluate(el=>el.disabled=false);
  await page.locator('.local-favorites [data-open=NEWS-007]').click();await expect(page.locator('.reader')).toHaveCount(0);
  await page.locator('.desktop-icon[data-app=casebook]').click();
  for(const [field,value]of Object.entries({surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}))await page.locator('#'+field).selectOption(value);
  await expect(page.locator('[data-case-chapter="2"]').first()).toBeDisabled();
  await page.locator('#case-form button[type=submit]').click();
  await expect(page.locator('[data-case-chapter="2"]').first()).toBeEnabled();
  await page.locator('.desktop-icon[data-app=browser]').click();
  await expect(page.locator('.local-favorites [data-open=NEWS-007]')).toBeEnabled();
  await page.locator('.local-favorites [data-open=NEWS-007]').click();
  await expect(page.locator('.reader')).toHaveAttribute('data-document','NEWS-007');
  await page.locator('[data-action=toggle-favorites]').click();
  await query(lang==='zh'?'露西 沃克':'Lucy Walker');
  await expect(page.locator('[data-open=NEWS-018]').first()).toBeVisible();
  await page.locator('.search-result [data-open=NEWS-018]').click();
  await expect(page.locator('.article-body')).toContainText(lang==='zh'?'星期日都到我家来吃晚饭':'dinner every Sunday');
  await query('2500');await page.locator('.search-result [data-open=NEWS-017]').click();
  await expect(page.locator('.article-body')).toContainText(lang==='zh'?'湖区设施管理公司':'Lake District Facilities Management Company');
  if(!await page.locator('[data-case-chapter="2"]').count()) await page.locator('.desktop-icon[data-app=casebook]').click();
  await page.locator('[data-case-chapter="2"]').first().click();
  await expect(page.locator('.annie-question')).toHaveCount(9);
  await expect(page.locator('[data-question="10"],[data-question="11"]')).toHaveCount(0);
  await page.locator('#annie-surname').selectOption('walker');await page.locator('#annie-given').selectOption('lucy');
  await expect(page.locator('#annie-feedback')).toHaveCount(0);
  await expect(page.locator('[data-case-chapter="3"]')).toHaveCount(0);
  await page.locator('#annie-form button[type=submit]').click();
  await expect(page.locator('[data-case-chapter="3"]')).toHaveCount(0);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')));
  expect(Object.keys(saved.annie.reviews)).toEqual(['1']);expect(saved.annie.draft.company).toBe('');
  await page.locator('#annie-company').fill(lang==='zh'?'湖区设施管理公司':'Lake District Facilities Management Company');
  await page.locator('#annie-tenure').fill(lang==='zh'?'约半年':'about six months');
  await page.locator('#annie-dormitory').fill('玩家暂记，之后核实');
  await expect(page.locator('#annie-feedback')).toHaveCount(0);await expect(page.locator('[data-case-chapter="3"]')).toHaveCount(0);
  await page.reload();await expect(page.locator('#annie-dormitory')).toHaveValue('玩家暂记，之后核实');
  await expect(page.locator('[data-case-chapter="3"]')).toHaveCount(0);
  await page.locator('#annie-form button[type=submit]').click();
  await expect(page.locator('[data-case-chapter="3"]').first()).toBeEnabled();
  await page.locator('[data-case-chapter="3"]').first().click();await expect(page.locator('.chapter-continuation')).toBeVisible();
  await page.locator('.chapter-continuation [data-case-chapter="2"]').click();
  await expect(page.locator('#annie-dormitory')).toHaveValue('玩家暂记，之后核实');
  await expect(page.locator('[data-question="10"],[data-question="11"]')).toHaveCount(0);
  await page.locator('.desktop-icon[data-app=browser]').click();
  for(const q of ['NEWS-085','NEWS-102','人体资源档案','Nora Bell','NULL','photo-notes.txt','June_Ward_reply_2023-10-15.eml']){await query(q);await expect(page.locator('.search-result')).toHaveCount(0);}
  for(const [q,id] of [['记忆星期日','NEWS-004'],['第16年','NEWS-024'],['苹果派','NEWS-034'],['奇怪手册','NEWS-011'],['周末约会','NEWS-012']]) {
    await query(q);await page.locator(`.search-result [data-open=${id}]`).click();await expect(page.locator('.reader')).toHaveAttribute('data-document',id);
    if(id==='NEWS-034')await expect(page.locator('.article-body')).not.toContainText('安妮');
    await expect(page.locator('body')).not.toContainText('·');
  }
  await page.locator('.desktop-icon[data-app=files]').click();await expect(page.locator('[data-folder=scan]')).toHaveCount(0);await expect(page.locator('[data-file=back]')).toHaveCount(0);
  expect(errors).toEqual([]);reports.push({path,lang,firstChapter:true,localMail:true,bookmarkGate:true,searchGate:true,nineQuestions:true,formalReview:true,firstThreeOnly:true,thirdChapterEntry:true,laterDrafts:true,lateArchivesLocked:true});
  if(lang==='zh'&&path.includes('pc-playtest'))await page.screenshot({path:'/tmp/snowley-annie-archive.png'});
  await context.close();
 }
 console.log(JSON.stringify(reports,null,2));
}finally{await browser.close();}
