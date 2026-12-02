import {enterRemote,openPersonalNote,skipIntro,discoverIntro,filesHome} from './playtest-helpers.mjs';
import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import{readFileSync}from'node:fs';import{createHash}from'node:crypto';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const base=process.env.SNOWLEY_BASE || 'http://127.0.0.1:3139';
const digest=b=>createHash('sha256').update(b).digest('hex');
try {
 for(const path of ['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/']) {
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.install();await page.goto(base+path);await skipIntro(page);await enterRemote(page);await openPersonalNote(page);await expect(page.locator('.reader')).toHaveAttribute('data-document','note');
 await page.locator('.desktop-icon[data-app=browser]').click();await page.locator('#query').fill('静水旅馆');await page.locator('#search-form button').click();
 for(const [id,file,asset] of [['weekly',new URL('../xueli-21-chapter-01/art/hotel-staff.png', import.meta.url),'photo-anniversary'],['profile',new URL('../xueli-21-chapter-01/art/june-at-work.png', import.meta.url),'portrait-june'],['diary',new URL('../xueli-21-chapter-01/art/diary-october-03.png', import.meta.url),'photo-diary-rain'],['NEWS-007',new URL('../xueli-21-chapter-01/art/recruitment-bus.png', import.meta.url),'photo-recruitment-bus'],['NEWS-018',new URL('../xueli-21-chapter-01/art/lucy-portrait.png', import.meta.url),'portrait-lucy'],['NEWS-024',new URL('../xueli-21-chapter-01/art/lucy-red-sweater.png', import.meta.url),'photo-lucy-red-sweater'],['NEWS-034',new URL('../xueli-21-chapter-01/art/closed-bakery.png', import.meta.url),'photo-closed-bakery'],['NEWS-011',new URL('../xueli-21-chapter-01/art/pupils-after-school.png', import.meta.url),'photo-pupils-after-school'],['NEWS-004',new URL('../xueli-21-chapter-01/art/ice-fishing.png', import.meta.url),'photo-ice-fishing'],['NEWS-012',new URL('../xueli-21-chapter-01/art/burger-date.png', import.meta.url),'photo-burger-date']]) {
  if(id==='NEWS-007'){
   await page.locator('.desktop-icon[data-app=casebook]').click();
   for(const[field,value]of Object.entries({surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}))await page.locator('#'+field).selectOption(value);
   await page.locator('#case-form button[type=submit]').click();await discoverIntro(page);await page.locator('.desktop-icon[data-app=browser]').click();
  }
  if(id.startsWith('NEWS-')){await page.locator('#query').fill({'NEWS-007':'河湾社区中心','NEWS-018':'露西沃克','NEWS-024':'安妮沃克','NEWS-034':'沃克家族','NEWS-011':'雪梨镇小学','NEWS-004':'记忆星期日','NEWS-012':'玛格丽特沃斯 校长'}[id]);await page.locator('#search-form button').click();}
  if(id==='profile'){await page.locator('#query').fill('青鸟照相馆');await page.locator('#search-form button').click();}
  if(id==='diary'){await filesHome(page);await page.locator('[data-folder=personal]').click();await page.locator('[data-file=diary]').click();await expect(page.locator('.article-caption')).toHaveCount(0);}
  else await page.locator(`.search-result [data-open=${id}]`).click();
  if(id.startsWith('NEWS-'))await expect(page.locator('.article-caption')).toHaveCount(0);
  const photo=page.locator(`.article-photo [data-asset=${asset}] img`);await expect(photo).toBeVisible();
  const dimensions=await photo.evaluate(async el=>{await el.decode();const r=el.getBoundingClientRect();return {width:r.width,height:r.height,nw:el.naturalWidth,nh:el.naturalHeight,src:el.src};});
  const layout = await page.locator('.reader').evaluate(el => {
    const body=el.querySelector('.article-body'),figure=el.querySelector('.article-photo');
    const a=body.getBoundingClientRect(),b=figure.getBoundingClientRect();
    const inline=body.contains(figure);
    const before=inline?[...body.children].slice(0,[...body.children].indexOf(figure)).filter(node=>node.tagName==='P'&&!node.classList.contains('article-caption')).length:0;
    return {textWidth:a.width,imageWidth:b.width,centerDelta:Math.abs((a.left+a.width/2)-(b.left+b.width/2)),inline,paragraphsBefore:before,afterText:!inline&&Boolean(body.compareDocumentPosition(figure)&Node.DOCUMENT_POSITION_FOLLOWING),figures:el.querySelectorAll('.article-photo').length};
  });
  expect(layout.imageWidth).toBeLessThanOrEqual(800);
  expect(layout.imageWidth).toBeGreaterThanOrEqual(layout.textWidth);
  expect(layout.imageWidth-layout.textWidth).toBeLessThanOrEqual(40);
  expect(layout.centerDelta).toBeLessThan(1);
  expect(layout.figures).toBe(1);expect(layout.afterText).toBe(id==='diary');
  const positions={'NEWS-007':1,'NEWS-018':2,'NEWS-024':8,'NEWS-034':1,'NEWS-011':3,'NEWS-004':1,'NEWS-012':5};
  expect(layout.inline).toBe(id.startsWith('NEWS-'));
  if(id.startsWith('NEWS-'))expect(layout.paragraphsBefore).toBe(positions[id]);
  expect(dimensions.width).toBeGreaterThan(600);expect(dimensions.width/dimensions.height).toBeCloseTo(dimensions.nw/dimensions.nh,2);
  if(dimensions.src.startsWith('data:'))expect(digest(Buffer.from(dimensions.src.split(',')[1],'base64'))).toBe(digest(readFileSync(file)));
  await page.locator(`button[data-photo=${id}]`).scrollIntoViewIfNeeded();
  await page.evaluate(()=>new Promise(requestAnimationFrame));
  await page.waitForFunction(()=>{const s=JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1'));return s.scroll[s.doc]===document.querySelector('.window-content').scrollTop;});
  const before=await page.evaluate(()=>({save:localStorage.getItem('stillwater-xueli-sample:v1'),scroll:document.querySelector('.window-content').scrollTop}));
  await page.locator(`button[data-photo=${id}]`).click();await expect(page.locator('.photo-dialog')).toBeVisible();
  const stage=page.locator('.photo-stage');const fitWidth=await page.locator('.photo-surface').evaluate(el=>el.getBoundingClientRect().width);
  for(let i=0;i<6;i++)await page.locator('[data-photo-zoom=in]').click();
  await expect(page.locator('.photo-scale')).toHaveText('800%');await expect(page.locator('[data-photo-zoom=in]')).toBeDisabled();
  const zoomWidth=await page.locator('.photo-surface').evaluate(el=>el.getBoundingClientRect().width);expect(zoomWidth/fitWidth).toBeCloseTo(8,2);
  const oldLeft=await stage.evaluate(el=>el.scrollLeft);const rect=await stage.boundingBox();
  await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await page.mouse.down();await page.mouse.move(rect.x+rect.width/2-120,rect.y+rect.height/2-80,{steps:8});await page.mouse.up();
  expect(await stage.evaluate(el=>el.scrollLeft)).toBeGreaterThan(oldLeft);
  await page.locator('[data-photo-zoom=fit]').click();await expect(page.locator('.photo-scale')).toHaveText('100%');
  await page.locator('[data-photo-zoom=native]').click();expect(await page.locator('.photo-surface').evaluate(el=>el.getBoundingClientRect().width)).toBeCloseTo(dimensions.nw,0);
  await page.keyboard.press('Escape');await expect(page.locator('.photo-dialog')).toHaveCount(0);
  const after=await page.evaluate(()=>({save:localStorage.getItem('stillwater-xueli-sample:v1'),scroll:document.querySelector('.window-content').scrollTop}));
  expect(after.save).toBe(before.save);expect(after.scroll).toBe(before.scroll);await expect(page.locator(`button[data-photo=${id}]`)).toBeFocused();
  if(path.includes('pc-playtest'))await page.screenshot({path:`/tmp/snowley-${id}-uploaded.png`});
 }
 await page.locator('[data-workspace=chat]').click();await page.locator('[data-case-language]').click();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);await page.locator('button[data-photo=NEWS-012]').click();await expect(page.locator('[data-photo-zoom=fit]')).toHaveText('Fit to window');await page.locator('[data-photo-close]').click();await expect(page.locator('.photo-dialog')).toHaveCount(0);
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS original uploads, full-size articles, 800% zoom, native size, panning, Escape, focus/scroll/save preservation, bilingual controls',path);await page.close();
 }
} finally {await browser.close();}
