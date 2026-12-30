import type { Surah } from '#lib/data/index.ts';

export type UrutanDirection = 'maju' | 'mundur';
export type UrutanStage = 'hafalkan' | 'sambung' | 'susun';

export interface SurahGroup {
	index: number;
	startNumber: number;
	endNumber: number;
	surahs: Surah[];
}

/**
 * Returns surahs ordered either forward (78 -> 114) or backward (114 -> 78).
 */
export function getOrderedSurahs(surahs: Surah[], direction: UrutanDirection): Surah[] {
	const sorted = [...surahs].sort((a, b) =>
		direction === 'maju' ? a.number - b.number : b.number - a.number
	);
	return sorted;
}

/**
 * Splits ordered surahs into consecutive groups of `groupSize`.
 * Returns a single group containing all surahs when `groupSize` is null or <= 0.
 */
export function groupSurahs(surahs: Surah[], groupSize: number | null): SurahGroup[] {
	if (surahs.length === 0) return [];

	if (groupSize === null || !Number.isFinite(groupSize) || groupSize <= 0) {
		return [
			{
				index: 0,
				startNumber: surahs[0].number,
				endNumber: surahs[surahs.length - 1].number,
				surahs
			}
		];
	}

	const size = Math.max(1, Math.floor(groupSize));
	const groups: SurahGroup[] = [];

	for (let i = 0; i < surahs.length; i += size) {
		const slice = surahs.slice(i, i + size);
		groups.push({
			index: groups.length,
			startNumber: slice[0].number,
			endNumber: slice[slice.length - 1].number,
			surahs: slice
		});
	}

	return groups;
}

/**
 * Returns a deterministic Fisher-Yates shuffled copy of surahs using a seed.
 */
export function shuffleSurahs(surahs: Surah[], seed: number): Surah[] {
	const copy = [...surahs];
	let state = seed >>> 0 || 1;
	for (let i = copy.length - 1; i > 0; i--) {
		state = (state * 1664525 + 1013904223) >>> 0;
		const j = state % (i + 1);
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}
