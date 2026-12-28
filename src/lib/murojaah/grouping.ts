import type { Ayah } from '#lib/data/juz30.ts';

export type MurojaahViewMode =
	| 'list'
	| 'kanan-kiri'
	| 'grid'
	| 'mushaf'
	| 'acak'
	| 'kemiripan';

export interface AyahGroup {
	index: number;
	startAyah: number;
	endAyah: number;
	label?: string;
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

/**
 * Returns a deterministic or seeded Fisher-Yates shuffled copy of ayahs.
 */
export function shuffleAyahs(ayahs: Ayah[], seed: number): Ayah[] {
	const copy = [...ayahs];
	let state = (seed >>> 0) || 1;
	for (let i = copy.length - 1; i > 0; i--) {
		// Linear congruential generator for reproducible shuffles per seed
		state = (state * 1664525 + 1013904223) >>> 0;
		const j = state % (i + 1);
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

/**
 * Normalizes an Arabic word by removing diacritics/harakat and unifying alef/ya/ta-marbuta forms.
 */
export function normalizeArabicWord(word: string): string {
	return word
		.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
		.replace(/[ٱأإآ]/g, 'ا')
		.replace(/ى/g, 'ي')
		.replace(/ة/g, 'ه')
		.trim();
}

function getOpeningKey(text: string): { key: string; displayWord: string } {
	const firstRawWord = text.trim().split(/\s+/)[0] ?? '';
	const normalized = normalizeArabicWord(firstRawWord);
	// Strip leading conjunction و or ف when followed by at least 2 characters (e.g. واذا -> اذا)
	const key =
		(normalized.startsWith('و') || normalized.startsWith('ف')) && normalized.length >= 3
			? normalized.slice(1)
			: normalized;
	return { key: key || normalized, displayWord: firstRawWord };
}

/**
 * Groups ayahs by similarity of their opening word (kemiripan awalan).
 * Clusters with 2+ ayahs sharing an opening appear first; remaining ayahs are grouped under "Awalan Unik".
 */
export function groupAyahsByOpeningSimilarity(ayahs: Ayah[]): AyahGroup[] {
	if (ayahs.length === 0) return [];

	const buckets = new Map<string, { displayWord: string; ayahs: Ayah[] }>();

	for (const ayah of ayahs) {
		const { key, displayWord } = getOpeningKey(ayah.text);
		const existing = buckets.get(key);
		if (existing) {
			existing.ayahs.push(ayah);
		} else {
			buckets.set(key, { displayWord, ayahs: [ayah] });
		}
	}

	const sharedClusters: { displayWord: string; ayahs: Ayah[] }[] = [];
	const uniqueAyahs: Ayah[] = [];

	for (const bucket of buckets.values()) {
		if (bucket.ayahs.length >= 2) {
			sharedClusters.push(bucket);
		} else {
			uniqueAyahs.push(...bucket.ayahs);
		}
	}

	// Sort shared clusters by size descending, then by first ayah number ascending
	sharedClusters.sort((a, b) => {
		if (b.ayahs.length !== a.ayahs.length) return b.ayahs.length - a.ayahs.length;
		return a.ayahs[0].number - b.ayahs[0].number;
	});

	uniqueAyahs.sort((a, b) => a.number - b.number);

	const groups: AyahGroup[] = sharedClusters.map((cluster, idx) => ({
		index: idx,
		startAyah: cluster.ayahs[0].number,
		endAyah: cluster.ayahs[cluster.ayahs.length - 1].number,
		label: `Mirip awalan: ${cluster.displayWord}`,
		ayahs: cluster.ayahs
	}));

	if (uniqueAyahs.length > 0) {
		groups.push({
			index: groups.length,
			startAyah: uniqueAyahs[0].number,
			endAyah: uniqueAyahs[uniqueAyahs.length - 1].number,
			label: groups.length > 0 ? 'Awalan Lainnya' : 'Semua Ayat',
			ayahs: uniqueAyahs
		});
	}

	return groups;
}
