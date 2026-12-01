import {expect} from '../../node_modules/@playwright/test/index.mjs';
export async function enterRemote(page) {
  await page.clock.runFor(12500);
  await expect(page.locator('.remote-connection-card')).toBeVisible();
  await page.locator('.remote-connection-card [data-connect-remote]').click();
  await page.clock.runFor(500);
  await expect(page.locator('#root')).toBeVisible();
  await page.clock.resume();
}
