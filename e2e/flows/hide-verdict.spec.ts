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
		await expect(page.locator('html')).toHaveAttribute('data-hide-verdict', '1');
		expect(await page.evaluate(() => localStorage.getItem('voice-hide-verdict'))).toBe('1');

		await page.reload();
		await studio.until(app.ready);
		await expect(page.locator('#verdict-readout')).toHaveCount(0);

		await page.locator('#settings-button').click();
		await expect(page.locator('#hide-verdict')).toBeChecked();

		await page.locator('#hide-verdict').uncheck();
		await expect(page.locator('#verdict-readout')).toBeVisible();
		await expect(page.locator('html')).not.toHaveAttribute('data-hide-verdict', '1');
		expect(await page.evaluate(() => localStorage.getItem('voice-hide-verdict'))).toBeNull();
	});

	test('keeps prerendered Verdict hidden before JS hydration completes', async ({
		page,
		studio
	}) => {
		let releaseHydration!: () => void;
		const hydrationGate = new Promise<void>((resolve) => {
			releaseHydration = resolve;
		});

		await page.route('**/_app/**/*.js', async (route) => {
			await hydrationGate;
			await route.continue();
		});

		await page.addInitScript(() => {
			localStorage.setItem('voice-hide-verdict', '1');
			localStorage.setItem('voice-tour', JSON.stringify({ done: true }));
		});

		await page.goto('/ja/', { waitUntil: 'domcontentloaded' });
		await expect(page.locator('html')).toHaveAttribute('data-hide-verdict', '1');
		await expect(page.locator('#verdict-readout')).toBeHidden();
		expect(await page.evaluate(() => Boolean((window as { voiceApp?: unknown }).voiceApp))).toBe(
			false
		);

		releaseHydration();
		await studio.until(app.ready);
		await expect(page.locator('#verdict-readout')).toHaveCount(0);
	});
});
