import { SURAH_001 } from '../surahs/001.ts';
import { SURAH_002 } from '../surahs/002.ts';
import type { JuzMeta, SurahInJuz } from '../types.ts';
import { buildJuzSurahs } from './helpers.ts';

export const JUZ_01_META: JuzMeta = {
	number: 1,
	arabicName: 'الْجُزْءُ الْأَوَّلُ',
	title: 'Juz 1',
	subtitle: 'Al-Fatihah (1) — Al-Baqarah (2: 1–141)',
	segments: [
		{ surahNumber: 1, startAyah: 1, endAyah: 7 },
		{ surahNumber: 2, startAyah: 1, endAyah: 141 }
	]
};

export const JUZ_01_SURAHS: SurahInJuz[] = buildJuzSurahs(JUZ_01_META, {
	1: SURAH_001,
	2: SURAH_002
});
