import type { Surah } from '#lib/data/index.ts';
import {
	generateJumlahAyatQuestions,
	generateLanjutanAyatQuestions,
	generateMakkiyahMadaniyahQuestions,
	generateSebelumAyatQuestions,
	generateUrutanQuestions,
	type QuizQuestion
} from '#lib/quiz/generator.ts';
import type { QuizMode } from '#lib/stores/progress.svelte.ts';

export type GlobalQuizMode = 'urutan' | 'jumlah_ayat' | 'makkiyah_madaniyah';
export type SurahQuizMode = 'lanjutan_ayat' | 'sebelum_ayat' | 'melanjutkan_ayat';

export const MODE_LABELS: Record<QuizMode, string> = {
	urutan: 'Tebak Urutan Surat',
	jumlah_ayat: 'Tebak Jumlah Ayat',
	makkiyah_madaniyah: 'Tebak Makkiyah / Madaniyah',
	lanjutan_ayat: 'Tebak Lanjutan Ayat',
	sebelum_ayat: 'Tebak Sebelum Ayat',
	melanjutkan_ayat: 'Kuis Melanjutkan Ayat'
};

export const MODE_SLUGS: Record<QuizMode, string> = {
	urutan: 'urutan',
	jumlah_ayat: 'jumlah-ayat',
	makkiyah_madaniyah: 'makkiyah-madaniyah',
	lanjutan_ayat: 'lanjutan-ayat',
	sebelum_ayat: 'sebelum-ayat',
	melanjutkan_ayat: 'melanjutkan-ayat'
};

const SLUG_TO_MODE: Record<string, QuizMode> = {
	urutan: 'urutan',
	'jumlah-ayat': 'jumlah_ayat',
	jumlah_ayat: 'jumlah_ayat',
	'makkiyah-madaniyah': 'makkiyah_madaniyah',
	makkiyah_madaniyah: 'makkiyah_madaniyah',
	'lanjutan-ayat': 'lanjutan_ayat',
	lanjutan_ayat: 'lanjutan_ayat',
	'sebelum-ayat': 'sebelum_ayat',
	sebelum_ayat: 'sebelum_ayat',
	'melanjutkan-ayat': 'melanjutkan_ayat',
	melanjutkan_ayat: 'melanjutkan_ayat'
};

export function parseQuizModeSlug(slug: string | undefined): QuizMode | null {
	if (!slug) return null;
	return SLUG_TO_MODE[slug] ?? null;
}

export function isSurahQuizMode(mode: QuizMode): mode is SurahQuizMode {
	return mode === 'lanjutan_ayat' || mode === 'sebelum_ayat' || mode === 'melanjutkan_ayat';
}

export function createGlobalQuizQuestions(mode: GlobalQuizMode, juzNumber = 30): QuizQuestion[] {
	if (mode === 'urutan') return generateUrutanQuestions(10, juzNumber);
	if (mode === 'jumlah_ayat') return generateJumlahAyatQuestions(10, juzNumber);
	return generateMakkiyahMadaniyahQuestions(10, juzNumber);
}

export function createSurahQuizQuestions(
	mode: 'lanjutan_ayat' | 'sebelum_ayat',
	surah: Surah,
	juzNumber?: number
): QuizQuestion[] {
	return mode === 'lanjutan_ayat'
		? generateLanjutanAyatQuestions(surah.number, 10, juzNumber)
		: generateSebelumAyatQuestions(surah.number, 10, juzNumber);
}
