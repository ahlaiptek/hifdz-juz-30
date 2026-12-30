import { hafalUrutanStore, type HafalUrutanStorageState } from './hafalUrutan.svelte.ts';
import { juzStore } from './juz.svelte.ts';
import {
	melanjutkanAyatStore,
	type MelanjutkanAyatStorageState
} from './melanjutkanAyat.svelte.ts';
import { murojaahPrefsStore, type MurojaahPrefsState } from './murojaah.svelte.ts';
import { progressStore, type ProgressState } from './progress.svelte.ts';

export interface ProgressBackup {
	app: 'hifdz-alquran';
	version: 1;
	exportedAt: string;
	data: {
		activeJuz: number;
		progress: ProgressState;
		melanjutkanAyat: MelanjutkanAyatStorageState;
		hafalUrutan: HafalUrutanStorageState;
		murojaahPrefs: MurojaahPrefsState;
	};
}

export function createProgressBackup(): ProgressBackup {
	return {
		app: 'hifdz-alquran',
		version: 1,
		exportedAt: new Date().toISOString(),
		data: {
			activeJuz: juzStore.activeJuz,
			progress: JSON.parse(JSON.stringify(progressStore.state)) as ProgressState,
			melanjutkanAyat: JSON.parse(
				JSON.stringify(melanjutkanAyatStore.state)
			) as MelanjutkanAyatStorageState,
			hafalUrutan: JSON.parse(JSON.stringify(hafalUrutanStore.state)) as HafalUrutanStorageState,
			murojaahPrefs: JSON.parse(JSON.stringify(murojaahPrefsStore.state)) as MurojaahPrefsState
		}
	};
}

export function serializeProgressBackup(backup: ProgressBackup = createProgressBackup()): string {
	return JSON.stringify(backup, null, 2);
}

export function parseProgressBackup(raw: string): ProgressBackup {
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		throw new Error('File bukan JSON yang valid.');
	}

	if (!parsed || typeof parsed !== 'object') {
		throw new Error('Format file backup tidak valid.');
	}

	const obj = parsed as Record<string, unknown>;
	if (obj.app !== 'hifdz-alquran' || obj.version !== 1 || !obj.data || typeof obj.data !== 'object') {
		throw new Error('File ini bukan backup progres Hifdz Al-Qur\'an yang valid.');
	}

	const data = obj.data as Record<string, unknown>;
	if (!data.progress || typeof data.progress !== 'object') {
		throw new Error('Data progres utama tidak ditemukan di dalam file backup.');
	}

	return obj as unknown as ProgressBackup;
}

export function applyProgressBackup(backup: ProgressBackup): void {
	const { data } = backup;
	if (typeof data.activeJuz === 'number') {
		juzStore.setActiveJuz(data.activeJuz);
	}
	if (data.progress) {
		progressStore.replaceState(data.progress);
	}
	if (data.melanjutkanAyat) {
		melanjutkanAyatStore.replaceState(data.melanjutkanAyat);
	}
	if (data.hafalUrutan) {
		hafalUrutanStore.replaceState(data.hafalUrutan);
	}
	if (data.murojaahPrefs) {
		murojaahPrefsStore.replaceState(data.murojaahPrefs);
	}
}

export function downloadProgressBackup(): string {
	const json = serializeProgressBackup();
	const datePart = new Date().toISOString().slice(0, 10);
	const filename = `hifdz-progres-${datePart}.json`;

	if (typeof document !== 'undefined') {
		const blob = new Blob([json], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
	}

	return filename;
}
