import { describe, expect, it } from 'vitest';
import type { Ayah } from '#lib/data/juz30.ts';
import { groupAyahs } from './grouping.ts';

function makeAyahs(count: number): Ayah[] {
	return Array.from({ length: count }, (_, idx) => ({
		number: idx + 1,
		text: `Ayat ${idx + 1}`
	}));
}

describe('groupAyahs', () => {
	it('returns empty array for empty input', () => {
		expect(groupAyahs([], 5)).toEqual([]);
	});

	it('returns a single full group when groupSize is null or non-positive', () => {
		const ayahs = makeAyahs(7);
		expect(groupAyahs(ayahs, null)).toEqual([
			{ index: 0, startAyah: 1, endAyah: 7, ayahs }
		]);
		expect(groupAyahs(ayahs, 0)).toEqual([
			{ index: 0, startAyah: 1, endAyah: 7, ayahs }
		]);
	});

	it('splits ayahs into equal groups of 5 with remainder in final group', () => {
		const ayahs = makeAyahs(12);
		const groups = groupAyahs(ayahs, 5);

		expect(groups).toHaveLength(3);
		expect(groups[0]).toMatchObject({ index: 0, startAyah: 1, endAyah: 5 });
		expect(groups[0].ayahs).toHaveLength(5);
		expect(groups[1]).toMatchObject({ index: 1, startAyah: 6, endAyah: 10 });
		expect(groups[1].ayahs).toHaveLength(5);
		expect(groups[2]).toMatchObject({ index: 2, startAyah: 11, endAyah: 12 });
		expect(groups[2].ayahs).toHaveLength(2);
	});

	it('supports custom group sizes like 3 or 1', () => {
		const ayahs = makeAyahs(4);
		const byThree = groupAyahs(ayahs, 3);
		expect(byThree).toHaveLength(2);
		expect(byThree[0]).toMatchObject({ startAyah: 1, endAyah: 3 });
		expect(byThree[1]).toMatchObject({ startAyah: 4, endAyah: 4 });

		const byOne = groupAyahs(ayahs, 1);
		expect(byOne).toHaveLength(4);
		expect(byOne[3]).toMatchObject({ index: 3, startAyah: 4, endAyah: 4 });
	});
});
