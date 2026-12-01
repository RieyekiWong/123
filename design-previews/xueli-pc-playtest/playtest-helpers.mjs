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
