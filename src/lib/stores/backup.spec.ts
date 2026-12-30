import { describe, expect, it } from 'vitest';
import {
	applyProgressBackup,
	createProgressBackup,
	parseProgressBackup,
	serializeProgressBackup
} from './backup.ts';
import { juzStore } from './juz.svelte.ts';
import { progressStore } from './progress.svelte.ts';

describe('Progress backup export/import', () => {
	it('serializes and parses a valid backup roundtrip', () => {
		progressStore.resetProgress();
		juzStore.setActiveJuz(1);
		progressStore.recordAnswer('urutan', 1, true);
		progressStore.toggleMemorized(1);

		const json = serializeProgressBackup(createProgressBackup());
		const parsed = parseProgressBackup(json);

		expect(parsed.app).toBe('hifdz-alquran');
		expect(parsed.version).toBe(1);
		expect(parsed.data.activeJuz).toBe(1);
		expect(parsed.data.progress.totalAnswered).toBe(1);
		expect(parsed.data.progress.surahStats[1].memorized).toBe(true);

		// Reset then restore
		progressStore.resetProgress();
		juzStore.setActiveJuz(30);
		expect(progressStore.state.totalAnswered).toBe(0);

		applyProgressBackup(parsed);
		expect(juzStore.activeJuz).toBe(1);
		expect(progressStore.state.totalAnswered).toBe(1);
		expect(progressStore.state.surahStats[1].memorized).toBe(true);
	});

	it('rejects invalid JSON or non-backup payloads', () => {
		expect(() => parseProgressBackup('{not-json')).toThrow();
		expect(() => parseProgressBackup('{"foo": "bar"}')).toThrow();
	});
});
