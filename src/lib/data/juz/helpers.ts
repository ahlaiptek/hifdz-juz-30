import type { JuzMeta, Surah, SurahInJuz } from '../types.ts';

/**
 * Builds the list of SurahInJuz segments for a Juz from its manifest and surah map.
 */
export function buildJuzSurahs(
	juzMeta: JuzMeta,
	surahMap: Record<number, Surah>
): SurahInJuz[] {
	return juzMeta.segments.map((segment) => {
		const base = surahMap[segment.surahNumber];
		if (!base) {
			throw new Error(
				`Missing surah ${segment.surahNumber} for Juz ${juzMeta.number}`
			);
		}
		const ayahs = base.ayahs.filter(
			(a) => a.number >= segment.startAyah && a.number <= segment.endAyah
		);
		return {
			number: base.number,
			arabicName: base.arabicName,
			numberOfAyahs: ayahs.length,
			totalSurahAyahs: base.numberOfAyahs,
			revelationType: base.revelationType,
			ayahs,
			juzNumber: juzMeta.number,
			startAyah: segment.startAyah,
			endAyah: segment.endAyah
		};
	});
}
