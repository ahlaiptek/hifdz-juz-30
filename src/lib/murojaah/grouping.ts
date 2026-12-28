import type { Ayah } from '#lib/data/juz30.ts';

export interface AyahGroup {
	index: number;
	startAyah: number;
	endAyah: number;
	ayahs: Ayah[];
}

/**
 * Splits a list of ayahs into consecutive groups of `groupSize` ayahs.
 * Returns a single group containing all ayahs when `groupSize` is null or <= 0.
 */
export function groupAyahs(ayahs: Ayah[], groupSize: number | null): AyahGroup[] {
	if (ayahs.length === 0) return [];

	if (groupSize === null || !Number.isFinite(groupSize) || groupSize <= 0) {
		return [
			{
				index: 0,
				startAyah: ayahs[0].number,
				endAyah: ayahs[ayahs.length - 1].number,
				ayahs
			}
		];
	}

	const size = Math.max(1, Math.floor(groupSize));
	const groups: AyahGroup[] = [];

	for (let i = 0; i < ayahs.length; i += size) {
		const slice = ayahs.slice(i, i + size);
		groups.push({
			index: groups.length,
			startAyah: slice[0].number,
			endAyah: slice[slice.length - 1].number,
			ayahs: slice
		});
	}

	return groups;
}
