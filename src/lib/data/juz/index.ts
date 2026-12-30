import type { JuzMeta, SurahInJuz } from '../types.ts';
import { JUZ_01_META, JUZ_01_SURAHS } from './juz01.ts';
import { JUZ_30_META, JUZ_30_SURAHS } from './juz30.ts';

export interface JuzEntry {
	meta: JuzMeta;
	surahs: SurahInJuz[];
}

export const JUZ_REGISTRY: Record<number, JuzEntry> = {
	1: { meta: JUZ_01_META, surahs: JUZ_01_SURAHS },
	30: { meta: JUZ_30_META, surahs: JUZ_30_SURAHS }
};

export const AVAILABLE_JUZ_NUMBERS: number[] = Object.keys(JUZ_REGISTRY)
	.map(Number)
	.sort((a, b) => a - b);

export const AVAILABLE_JUZ_LIST: JuzMeta[] = AVAILABLE_JUZ_NUMBERS.map(
	(num) => JUZ_REGISTRY[num].meta
);

export const ALL_AVAILABLE_SURAHS: SurahInJuz[] = AVAILABLE_JUZ_NUMBERS.flatMap(
	(num) => JUZ_REGISTRY[num].surahs
);

export function getJuzMeta(juzNumber: number): JuzMeta | undefined {
	return JUZ_REGISTRY[juzNumber]?.meta;
}

export function getSurahsByJuz(juzNumber: number): SurahInJuz[] {
	return JUZ_REGISTRY[juzNumber]?.surahs ?? [];
}

export function getSurahByNumber(
	surahNumber: number,
	preferredJuz?: number
): SurahInJuz | undefined {
	if (preferredJuz !== undefined) {
		const inPreferred = JUZ_REGISTRY[preferredJuz]?.surahs.find(
			(s) => s.number === surahNumber
		);
		if (inPreferred) return inPreferred;
	}
	return ALL_AVAILABLE_SURAHS.find((s) => s.number === surahNumber);
}

export { JUZ_01_META, JUZ_01_SURAHS, JUZ_30_META, JUZ_30_SURAHS };
