import { expect, test } from '@playwright/test';

test.describe('Hifdz Juz 30 App', () => {
	test('renders all 5 quiz modes and murojaah on home page', async ({ page }) => {
		await page.goto('/');

		await expect(page.getByRole('heading', { name: 'Hifdz Juz 30' })).toBeVisible();
		await expect(page.getByText('1. Tebak Urutan Surat')).toBeVisible();
		await expect(page.getByText('2. Tebak Jumlah Ayat')).toBeVisible();
		await expect(page.getByText('3. Tebak Makkiyah / Madaniyah')).toBeVisible();
		await expect(page.getByText('4. Tebak Lanjutan Ayat x di Surat x')).toBeVisible();
		await expect(page.getByText('5. Tebak Sebelum Ayat x di Surat x')).toBeVisible();
		await expect(page.getByText('Murojaah & Baca Mushaf Juz 30')).toBeVisible();
	});

	test('can play Tebak Urutan Surat and persist progress in localStorage', async ({ page }) => {
		await page.goto('/');
		await page.getByText('1. Tebak Urutan Surat').click();

		await expect(page.getByText('1/10')).toBeVisible();
		// Click the first option button inside the quiz card
		await page.locator('button:has-text("1")').first().click();
		await expect(page.getByRole('button', { name: /Soal Berikutnya/ })).toBeVisible();

		const stored = await page.evaluate(() =>
			window.localStorage.getItem('hifdz_juz30_progress_v1')
		);
		expect(stored).not.toBeNull();
		const parsed = JSON.parse(stored!);
		expect(parsed.totalAnswered).toBe(1);
	});

	test('requires selecting a surah first for Tebak Lanjutan Ayat', async ({ page }) => {
		await page.goto('/');
		await page.getByText('4. Tebak Lanjutan Ayat x di Surat x').click();

		await expect(page.getByText('Pilih Surat — Tebak Lanjutan Ayat')).toBeVisible();
		await page.getByText('78', { exact: true }).first().click();

		await expect(page.getByText(/Lanjutan Ayat \d+ di/)).toBeVisible();
		await expect(page.getByText('1/10')).toBeVisible();
	});

	test('updates URL on navigation and preserves page on reload', async ({ page }) => {
		await page.goto('/');
		await page.getByText('1. Tebak Urutan Surat').click();
		await expect(page).toHaveURL(/\/kuis\/urutan$/);

		await page.reload();
		await expect(page).toHaveURL(/\/kuis\/urutan$/);
		await expect(page.getByText('1/10')).toBeVisible();

		await page.goto('/murojaah/114');
		await page.reload();
		await expect(page).toHaveURL(/\/murojaah\/114$/);
		await expect(page.getByText('سُورَةُ النَّاسِ')).toBeVisible();
	});

	test('can reset all progress data from home page', async ({ page }) => {
		await page.goto('/');
		await page.getByText('1. Tebak Urutan Surat').click();
		await page.locator('button:has-text("1")').first().click();
		await page.getByRole('button', { name: /Keluar/ }).click();

		await page.getByRole('button', { name: /Reset Semua Data/ }).click();
		await page.getByRole('button', { name: /Ya, Reset Semua/ }).click();

		await expect(
			page.getByText('Semua data progres, XP, streak, dan status hafalan telah direset.')
		).toBeVisible();

		const stored = await page.evaluate(() =>
			window.localStorage.getItem('hifdz_juz30_progress_v1')
		);
		const parsed = JSON.parse(stored!);
		expect(parsed.totalAnswered).toBe(0);
		expect(parsed.totalXp).toBe(0);
	});

	test('is responsive on mobile viewport without horizontal overflow', async ({ page }) => {
		await page.setViewportSize({ width: 375, height: 812 });
		await page.goto('/');

		const hasHorizontalOverflow = await page.evaluate(
			() => document.documentElement.scrollWidth > document.documentElement.clientWidth
		);
		expect(hasHorizontalOverflow).toBe(false);
	});

	test('murojaah reader supports dividing per 5 or custom x ayahs with distinct ayah colors', async ({
		page
	}) => {
		await page.goto('/murojaah/78');

		// Colorful ayahs active by default with distinct border accents per ayah
		await expect(page.locator('.border-emerald-500').first()).toBeVisible();
		await expect(page.locator('.border-sky-500').first()).toBeVisible();
		await expect(page.locator('.border-amber-500').first()).toBeVisible();
		await expect(page.locator('.border-rose-500').first()).toBeVisible();
		await expect(page.locator('.border-violet-500').first()).toBeVisible();

		// Divide per 5 ayahs (40 ayahs -> 8 sections)
		await page.getByRole('button', { name: 'Per 5 Ayat' }).click();
		await expect(page.getByText('Bagian 1 • Ayat 1–5')).toBeVisible();
		await expect(page.getByText('Bagian 8 • Ayat 36–40')).toBeVisible();

		// Focus on a single 5-ayah section and switch view mode to Mushaf
		await page.getByRole('button', { name: 'Ayat 6–10' }).click();
		await expect(page.getByText('Bagian 2 • Ayat 6–10')).toBeVisible();
		await expect(page.getByText('Bagian 1 • Ayat 1–5')).not.toBeVisible();

		await page.getByRole('button', { name: 'Mushaf' }).click();

		// Reload page and verify state is preserved from localStorage
		await page.reload();
		await expect(page.getByText('Bagian 2 • Ayat 6–10')).toBeVisible();
		await expect(page.getByText('Bagian 1 • Ayat 1–5')).not.toBeVisible();

		// Test Kemiripan Awalan view mode on At-Takwir (81)
		await page.goto('/murojaah/81');
		await page.getByRole('button', { name: 'Kemiripan Awalan' }).click();
		await expect(page.getByText(/Mirip awalan:/).first()).toBeVisible();

		// Custom x ayahs (e.g. 7 ayahs) in Daftar mode
		await page.getByRole('button', { name: 'Daftar', exact: true }).click();
		await page.getByLabel('Jumlah ayat per bagian').fill('7');
		await expect(page.getByText('Bagian 1 • Ayat 1–7')).toBeVisible();
	});

	test('renders all 5 kitab on home page and supports kitab reader modes with persistence', async ({
		page
	}) => {
		await page.goto('/');

		await expect(page.getByText('Nadzom Alala')).toBeVisible();
		await expect(page.getByText('Nadzom Imriti')).toBeVisible();
		await expect(page.getByText('Matan Jurumiyah')).toBeVisible();
		await expect(page.getByText('Nadzom Jazariyah')).toBeVisible();
		await expect(page.getByText('Nadzom Aqidatul Awwam')).toBeVisible();

		await page.getByText('Nadzom Alala').click();
		await expect(page).toHaveURL(/\/kitab\/alala$/);
		await expect(page.getByText('أَلَا لَا تَنَالُ الْعِلْمَ إِلَّا بِسِتَّةٍ')).toBeVisible();

		// Divide per 5 and switch to Grid, then reload to verify persistence
		await page.getByRole('button', { name: 'Per 5' }).click();
		await page.getByRole('button', { name: 'Grid' }).click();
		await page.reload();
		await expect(page.getByText('#1–5 (5)')).toBeVisible();

		// Check Matan Jurumiyah
		await page.goto('/kitab/jurumiyah');
		await expect(page.getByText('مَتْنُ الْآجُرُّوْمِيَّةِ')).toBeVisible();
	});
});
