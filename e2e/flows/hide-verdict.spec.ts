import { expect, test } from '../fixtures';
import { app } from '../hooks';

test.describe('hide verdict setting', () => {
	test('toggles Verdict visibility and persists across reload', async ({ page, studio }) => {
		await studio.open('/ja/');
		await studio.until(app.ready);

		await expect(page.locator('#verdict-readout')).toBeVisible();

		await page.locator('#settings-button').click();
		await expect(page.locator('#settings-dialog')).toBeVisible();
		await expect(page.locator('#hide-verdict')).not.toBeChecked();

		await page.locator('#hide-verdict').check();
		await expect(page.locator('#verdict-readout')).toHaveCount(0);
		expect(await page.evaluate(() => localStorage.getItem('voice-hide-verdict'))).toBe('1');

		await page.reload();
		await studio.until(app.ready);
		await expect(page.locator('#verdict-readout')).toHaveCount(0);

		await page.locator('#settings-button').click();
		await expect(page.locator('#hide-verdict')).toBeChecked();

		await page.locator('#hide-verdict').uncheck();
		await expect(page.locator('#verdict-readout')).toBeVisible();
		expect(await page.evaluate(() => localStorage.getItem('voice-hide-verdict'))).toBeNull();
	});
});
