import { describe, expect, it } from 'vitest';
import { JUZ_01_SURAHS, JUZ_30_SURAHS } from '#lib/data/index.ts';
import {
	generateJumlahAyatQuestions,
	generateLanjutanAyatQuestions,
	generateMakkiyahMadaniyahQuestions,
	generateSebelumAyatQuestions,
	generateUrutanQuestions
} from './generator';

describe('Datasets', () => {
	it('contains all 37 surahs from 78 to 114 in Juz 30', () => {
		expect(JUZ_30_SURAHS).toHaveLength(37);
		expect(JUZ_30_SURAHS[0].number).toBe(78);
		expect(JUZ_30_SURAHS[36].number).toBe(114);
	});

	it('contains Al-Fatihah (1-7) and Al-Baqarah (1-141) in Juz 1', () => {
		expect(JUZ_01_SURAHS).toHaveLength(2);
		expect(JUZ_01_SURAHS[0].number).toBe(1);
		expect(JUZ_01_SURAHS[0].numberOfAyahs).toBe(7);
		expect(JUZ_01_SURAHS[1].number).toBe(2);
		expect(JUZ_01_SURAHS[1].numberOfAyahs).toBe(141);
		expect(JUZ_01_SURAHS[1].ayahs[0].number).toBe(1);
		expect(JUZ_01_SURAHS[1].ayahs[140].number).toBe(141);
	});
});

describe('Quiz generators', () => {
	it('generates urutan questions with 4 unique options and valid answer', () => {
		const qs = generateUrutanQuestions(10);
		expect(qs).toHaveLength(10);
		for (const q of qs) {
			expect(q.options).toHaveLength(4);
			expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
		}
	});

	it('generates jumlah ayat questions with 4 unique options and valid answer', () => {
		const qs = generateJumlahAyatQuestions(10);
		expect(qs).toHaveLength(10);
		for (const q of qs) {
			expect(q.options).toHaveLength(4);
			const ids = new Set(q.options.map((o) => o.id));
			expect(ids.size).toBe(4);
			expect(ids.has(q.correctOptionId)).toBe(true);
		}
	});

	it('generates makkiyah/madaniyah questions with balanced Madaniyah inclusion', () => {
		const qs = generateMakkiyahMadaniyahQuestions(10);
		expect(qs).toHaveLength(10);
		const madaniyahCount = qs.filter((q) => q.correctOptionId === 'Madaniyah').length;
		expect(madaniyahCount).toBeGreaterThanOrEqual(2);
		for (const q of qs) {
			expect(q.options).toHaveLength(2);
		}
	});

	it('generates lanjutan ayat questions for normal and 3-ayah surahs', () => {
		const qsNaba = generateLanjutanAyatQuestions(78, 10);
		expect(qsNaba).toHaveLength(10);
		for (const q of qsNaba) {
			expect(q.options).toHaveLength(4);
			expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
		}

		// Al-Kawthar (108) only has 3 ayahs -> max 2 lanjutan questions
		const qsKawthar = generateLanjutanAyatQuestions(108, 10);
		expect(qsKawthar).toHaveLength(2);
		for (const q of qsKawthar) {
			expect(q.options).toHaveLength(4);
			expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
		}
	});

	it('generates sebelum ayat questions for normal and 3-ayah surahs', () => {
		const qsNaba = generateSebelumAyatQuestions(78, 10);
		expect(qsNaba).toHaveLength(10);
		for (const q of qsNaba) {
			expect(q.options).toHaveLength(4);
			expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
		}

		const qsNasr = generateSebelumAyatQuestions(110, 10);
		expect(qsNasr).toHaveLength(2);
		for (const q of qsNasr) {
			expect(q.options).toHaveLength(4);
			expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
		}
	});

	it('generates Juz 1 global and surah questions cleanly', () => {
		const urutanJuz1 = generateUrutanQuestions(10, 1);
		expect(urutanJuz1).toHaveLength(2);
		for (const q of urutanJuz1) {
			expect(q.options).toHaveLength(4);
			expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
		}

		const lanjutanFatihah = generateLanjutanAyatQuestions(1, 10, 1);
		expect(lanjutanFatihah).toHaveLength(6);

		const lanjutanBaqarah = generateLanjutanAyatQuestions(2, 10, 1);
		expect(lanjutanBaqarah).toHaveLength(10);
	});
});
