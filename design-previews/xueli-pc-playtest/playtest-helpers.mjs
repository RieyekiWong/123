import {expect} from '../../node_modules/@playwright/test/index.mjs';
export async function skipIntro(page) {
  if(await page.locator('.intro-skip').count()) {
    await page.locator('.intro-skip').click();await page.clock.runFor(750);
    await expect(page.locator('.opening-intro')).toHaveCount(0);
  }
}
export async function discoverIntro(page) {
  await filesHome(page);
  await page.locator('[data-folder=personal]').click();
  await page.locator('[data-folder=unsorted]').click();
  await page.locator('[data-file=local-investigation-note]').click();
  await expect(page.locator('.reader')).toHaveAttribute('data-document','local-investigation-note');
  await expect(page.locator('.article-body')).toContainText('2007');
  await page.locator('.article-end [data-action=minimize]').click();
  await expect(page.locator('.desktop-rest')).toBeVisible();
}
export async function filesHome(page) {
  await page.locator('.desktop-icon[data-app=files]').click();
  if(await page.locator('.reader').count()) await page.locator('.browser-nav [data-action=back-to-index]').click();
  while(await page.locator('[data-action=folder-home]').count()) await page.locator('[data-action=folder-home]').click();
}
export async function enterRemote(page) {
  await skipIntro(page);
  await page.clock.runFor(12500);
  await expect(page.locator('.remote-connection-card')).toBeVisible();
  await page.locator('.remote-connection-card [data-connect-remote]').click();
  await page.clock.runFor(500);
  await expect(page.locator('#root')).toBeVisible();
  await page.clock.resume();
}
export async function openPersonalNote(page) {
  await page.locator('.desktop-icon[data-app=files]').click();
  await expect(page.locator('.reader')).toHaveCount(0);
  await expect(page.locator('.folder-card')).toHaveCount(1);
  await expect(page.locator('[data-file=note]')).toHaveCount(0);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')).read)).toEqual([]);
  await page.locator('[data-folder=personal]').click();
  await expect(page.locator('[data-file=note]')).toHaveCount(1);
  await expect(page.locator('[data-file=diary]')).toHaveCount(1);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')).read)).toEqual([]);
  await page.locator('[data-file=note]').click();
  await expect(page.locator('.reader')).toHaveAttribute('data-document','note');
}

// Only these authored personal names may contain middle dots in this playtest.
export function expectNameOnlyMiddleDots(text) {
  const names=['维拉·陈','彼得·哈里斯','斯蒂芬·迪伦','爱丽·皮特','乔治亚·詹姆斯','艾伦·普莱斯','布莱恩·科尔','弗兰克·戴维斯','维拉·陈','丹尼尔·默瑟','托马斯·哈德森','马修·里德','朱恩·沃德','安妮·沃克','露西·沃克','保罗·米勒','玛莎·格林','玛格丽特·沃斯','玛格丽特·希尔','詹姆斯·波特','诺拉·贝尔','丹尼尔·布鲁克斯','诺尔·帕克','范迪塞尔·龙','艾达·里德','罗伯特·沃尔什','安妮·贝克'];
  const rest=names.reduce((value,name)=>value.replaceAll(name,''),String(text));
  expect(rest).not.toContain('\u00b7');
}
