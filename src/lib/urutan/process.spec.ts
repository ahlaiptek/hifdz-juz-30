import { describe, expect, it } from 'vitest';
import { JUZ_30_SURAHS } from '#lib/data/juz30.ts';
import { getOrderedSurahs, groupSurahs, shuffleSurahs } from './process.ts';

describe('urutan process helpers', () => {
	it('orders surahs forward (78 -> 114) and backward (114 -> 78)', () => {
		const maju = getOrderedSurahs(JUZ_30_SURAHS, 'maju');
		expect(maju[0].number).toBe(78);
		expect(maju[maju.length - 1].number).toBe(114);

		const mundur = getOrderedSurahs(JUZ_30_SURAHS, 'mundur');
		expect(mundur[0].number).toBe(114);
		expect(mundur[mundur.length - 1].number).toBe(78);
	});

	it('groups 37 surahs per 5 into 8 groups with remainder 2', () => {
		const maju = getOrderedSurahs(JUZ_30_SURAHS, 'maju');
		const groups = groupSurahs(maju, 5);
		expect(groups).toHaveLength(8);
		expect(groups[0].startNumber).toBe(78);
		expect(groups[0].endNumber).toBe(82);
		expect(groups[0].surahs).toHaveLength(5);
		expect(groups[7].startNumber).toBe(113);
		expect(groups[7].endNumber).toBe(114);
		expect(groups[7].surahs).toHaveLength(2);
	});

	it('returns single group when groupSize is null', () => {
		const mundur = getOrderedSurahs(JUZ_30_SURAHS, 'mundur');
		const groups = groupSurahs(mundur, null);
		expect(groups).toHaveLength(1);
		expect(groups[0].startNumber).toBe(114);
		expect(groups[0].endNumber).toBe(78);
		expect(groups[0].surahs).toHaveLength(37);
	});

	it('shuffles surahs deterministically per seed without mutating input', () => {
		const sample = JUZ_30_SURAHS.slice(0, 5);
		const shuffledA = shuffleSurahs(sample, 42);
		const shuffledB = shuffleSurahs(sample, 42);
		expect(shuffledA.map((s) => s.number)).toEqual(shuffledB.map((s) => s.number));
		expect(shuffledA.map((s) => s.number).sort((a, b) => a - b)).toEqual(
			sample.map((s) => s.number).sort((a, b) => a - b)
		);
		expect(sample.map((s) => s.number)).toEqual([78, 79, 80, 81, 82]);
	});
});
