import { chromium, expect } from '../../node_modules/@playwright/test/index.mjs';
const browser = await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try {
const page = await browser.newPage({viewport:{width:1440,height:1000}});
page.setDefaultTimeout(7000);
const errors=[]; page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message);});
await page.goto(process.env.SNOWLEY_URL || 'http://127.0.0.1:3136/design-previews/xueli-pc-playtest/');
await expect(page.locator('#chat-title')).toHaveText('GGbond');
await page.locator('[data-workspace=computer]').click();
await expect(page.locator('.desktop-rest')).not.toContainText('机器很旧');
await page.locator('.desktop-icon[data-app=files]').click();
await expect(page.locator('.folder-card')).toHaveCount(6);
await page.locator('[data-folder=personal]').click(); await page.locator('[data-file=note]').click();
await page.locator('[data-open=weekly]').click();
await page.locator('.browser-nav [data-app=notebook]').click();
await page.locator('.article-body p').first().evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);const s=window.getSelection();s.removeAllRanges();s.addRange(r);const data=new DataTransfer();el.dispatchEvent(new ClipboardEvent('copy',{bubbles:true,clipboardData:data}));window.testClipboard=data;});
await page.locator('[data-open=letter]').click();
await page.locator('#note-draft').evaluate(el=>el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,clipboardData:window.testClipboard})));
await page.locator('#note-draft').fill('来自周刊的摘录');
// Attribution must stay with Weekly even though Letter is open.
await page.locator('[data-action=save-clipping]').click();
await expect(page.locator('.clipping')).toContainText('静水旅馆举办十九周年聚会');
await page.reload();
await expect(page.locator('.clipping')).toContainText('来自周刊的摘录');
await page.locator('.desktop-icon[data-app=files]').click();
await page.locator('[data-folder=weekly]').click();
await expect(page.locator('[data-file=weekly]')).toHaveCount(1);
await expect(page.locator('[data-file=letter]')).toHaveCount(1);
await page.locator('.desktop-icon[data-app=casebook]').click();
await expect(page.locator('#case-form select')).toHaveCount(4);
await page.locator('#surname').selectOption({index:1});
await expect(page.locator('#feedback')).toHaveCount(0);
await page.reload(); await expect(page.locator('#surname')).not.toHaveValue('');
await page.screenshot({path:'/tmp/snowley-pc.png'});
if(errors.length)throw Error(errors.join('\n'));
console.log('PASS folders, copy attribution after navigation, refresh persistence, original four selectors, no immediate verdict; no JS errors');
} finally {await browser.close();}
