import {expect} from '../../node_modules/@playwright/test/index.mjs';
export async function enterRemote(page) {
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
