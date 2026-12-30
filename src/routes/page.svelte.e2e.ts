import { expect, test } from '@playwright/test';

test.describe('Hifdz Al-Quran App', () => {
	test('renders all 5 quiz modes and murojaah on home page', async ({ page }) => {
		await page.goto('/');

		await expect(page.getByRole('heading', { name: "Hifdz Al-Qur'an" })).toBeVisible();
		await expect(page.getByText('1. Tebak Urutan Surat')).toBeVisible();
		await expect(page.getByText('2. Tebak Jumlah Ayat')).toBeVisible();
		await expect(page.getByText('3. Tebak Makkiyah / Madaniyah')).toBeVisible();
		await expect(page.getByText('4. Tebak Lanjutan Ayat x di Surat x')).toBeVisible();
		await expect(page.getByText('5. Tebak Sebelum Ayat x di Surat x')).toBeVisible();
		await expect(page.getByText('Kuis Melanjutkan Ayat (Bacakan)')).toBeVisible();
		await expect(page.getByText('Murojaah & Baca Mushaf Juz 30')).toBeVisible();
	});

	test('can switch to Juz 1 and open Al-Fatihah murojaah', async ({ page }) => {
		await page.goto('/');
		await page.getByRole('button', { name: 'Juz 1' }).click();
		await expect(page.getByText('Murojaah & Baca Mushaf Juz 1')).toBeVisible();
		await expect(page.getByText('Al-Fatihah (1) — Al-Baqarah (2: 1–141)')).toBeVisible();

		await page.getByText('Murojaah & Baca Mushaf Juz 1').click();
		await expect(page).toHaveURL(/\/murojaah$/);
		await page.getByText('1', { exact: true }).first().click();
		await expect(page).toHaveURL(/\/murojaah\/1$/);
		await expect(page.getByText('سُورَةُ ٱلْفَاتِحَةِ')).toBeVisible();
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

	test('can play Kuis Melanjutkan Ayat from ayah 1 or ayah x and persist state in localStorage', async ({
		page
	}) => {
		await page.goto('/');
		await page.getByText('Kuis Melanjutkan Ayat (Bacakan)').click();

		await expect(page).toHaveURL(/\/kuis\/melanjutkan-ayat$/);
		await expect(page.getByText('Pilih Surat — Kuis Melanjutkan Ayat')).toBeVisible();

		// Select An-Nas (114, 6 ayahs)
		await page.getByText('114', { exact: true }).first().click();
		await expect(page).toHaveURL(/\/kuis\/melanjutkan-ayat\/114$/);

		// Start from ayah 4 directly
		await page.getByLabel(/Langsung Mulai dari Ayat X/).fill('4');
		await page.getByRole('button', { name: 'Mulai dari Ayat 4' }).click();

		await expect(page.getByText('Bacakan ayat selanjutnya (Ayat 5)')).toBeVisible();
		await page.getByRole('button', { name: 'Munculkan Jawaban' }).click();

		await expect(page.getByText('Jawaban — Ayat 5')).toBeVisible();
		await expect(page.getByText('Apakah jawaban Anda benar?')).toBeVisible();

		// Reload mid-question and verify revealed state & current ayah are preserved
		await page.reload();
		await expect(page.getByText('Jawaban — Ayat 5')).toBeVisible();
		await expect(page.getByText('Apakah jawaban Anda benar?')).toBeVisible();

		// Mark correct -> advances to Ayat 6
		await page.getByRole('button', { name: /Benar/ }).click();
		await expect(page.getByText('Bacakan ayat selanjutnya (Ayat 6)')).toBeVisible();

		// Reveal and mark wrong -> finishes quiz
		await page.getByRole('button', { name: 'Munculkan Jawaban' }).click();
		await page.getByRole('button', { name: /Salah/ }).click();
		await expect(page.getByText('1/2')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Ulangi dari Ayat 4' })).toBeVisible();

		// Verify localStorage persistence
		const storedMelanjutkan = await page.evaluate(() =>
			window.localStorage.getItem('hifdz_juz30_melanjutkan_ayat_v1')
		);
		expect(storedMelanjutkan).not.toBeNull();
		const parsedMelanjutkan = JSON.parse(storedMelanjutkan!) as {
			sessionsBySurah: Record<string, { finished: boolean; score: number }>;
		};
		expect(parsedMelanjutkan.sessionsBySurah['114'].finished).toBe(true);
		expect(parsedMelanjutkan.sessionsBySurah['114'].score).toBe(1);

		const storedProgress = await page.evaluate(() =>
			window.localStorage.getItem('hifdz_juz30_progress_v1')
		);
		const parsedProgress = JSON.parse(storedProgress!) as {
			modeStats: { melanjutkan_ayat: { played: number } };
		};
		expect(parsedProgress.modeStats.melanjutkan_ayat.played).toBe(2);
	});

	test('can use Proses Menghafal Urutan Surat across all 3 stages and persist in localStorage', async ({
		page
	}) => {
		await page.goto('/');
		await page.getByText('Proses Menghafal Urutan Surat').click();

		await expect(page).toHaveURL(/\/hafal-urutan$/);
		await expect(page.getByText('Daftar Urutan (78–82)')).toBeVisible();

		// Stage 1: Toggle Mode Samar and mark first surah mastered
		await page.getByRole('button', { name: /Mode Samar/ }).click();
		await expect(page.getByText('Ketuk untuk intip').first()).toBeVisible();
		await page.getByRole('button', { name: 'Tandai', exact: true }).first().click();
		await expect(page.getByText('1/37 (3%)')).toBeVisible();

		// Stage 2: Sambung Urutan (78 -> 79)
		await page.getByRole('button', { name: '2. Sambung Urutan' }).click();
		await expect(page.getByText('Sebutkan surat berikutnya (ke-79)')).toBeVisible();
		await page.getByRole('button', { name: 'Munculkan Jawaban' }).click();
		await expect(page.getByText('Jawaban — Surat ke-79')).toBeVisible();
		await page.getByRole('button', { name: /Benar \/ Hafal/ }).click();
		await expect(page.getByText('Sebutkan surat berikutnya (ke-80)')).toBeVisible();

		// Stage 3: Susun Urutan
		await page.getByRole('button', { name: '3. Susun Urutan' }).click();
		await expect(page.getByText('Urutan Terpilih (0/5)')).toBeVisible();

		// Reload and verify stage + mastered count persisted in localStorage
		await page.reload();
		await expect(page.getByText('Urutan Terpilih (0/5)')).toBeVisible();
		const stored = await page.evaluate(() =>
			window.localStorage.getItem('hifdz_juz30_hafal_urutan_v1')
		);
		expect(stored).not.toBeNull();
		const parsed = JSON.parse(stored!) as {
			stage: string;
			masteredSurahs: Record<string, boolean>;
		};
		expect(parsed.stage).toBe('susun');
		expect(parsed.masteredSurahs['78']).toBe(true);
		expect(parsed.masteredSurahs['79']).toBe(true);
	});

	test('can export and import progress data from home page', async ({ page }) => {
		await page.goto('/murojaah/1');
		await page.getByRole('button', { name: 'Tandai Hafal' }).click();

		await page.goto('/');
		const [download] = await Promise.all([
			page.waitForEvent('download'),
			page.getByRole('button', { name: 'Export Progres' }).click()
		]);
		expect(download.suggestedFilename()).toMatch(/^hifdz-progres-\d{4}-\d{2}-\d{2}\.json$/);
		const filePath = await download.path();
		expect(filePath).not.toBeNull();

		// Reset all data
		await page.getByRole('button', { name: 'Reset Semua Data' }).click();
		await page.getByRole('button', { name: 'Ya, Reset Semua' }).click();
		await expect(page.getByText('Semua data progres, XP, streak, dan status hafalan telah direset.')).toBeVisible();

		// Import the exported file back
		await page.setInputFiles('input[aria-label="Import file backup progres"]', filePath!);
		await expect(page.getByText('Data progres berhasil diimpor dan diterapkan.')).toBeVisible();

		const stored = await page.evaluate(() =>
			window.localStorage.getItem('hifdz_juz30_progress_v1')
		);
		expect(stored).not.toBeNull();
		const parsed = JSON.parse(stored!) as {
			surahStats: Record<string, { memorized: boolean }>;
		};
		expect(parsed.surahStats['1'].memorized).toBe(true);
	});
});
