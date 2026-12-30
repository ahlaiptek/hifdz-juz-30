import type { UrutanDirection, UrutanStage } from '#lib/urutan/process.ts';

export interface HafalUrutanStorageState {
	direction: UrutanDirection;
	groupSize: number | null;
	selectedGroupIndex: number;
	stage: UrutanStage;
	blurNames: boolean;
	masteredSurahs: Record<number, boolean>;
}

const STORAGE_KEY = 'hifdz_juz30_hafal_urutan_v1';

function createDefaultState(): HafalUrutanStorageState {
	return {
		direction: 'maju',
		groupSize: 5,
		selectedGroupIndex: 0,
		stage: 'hafalkan',
		blurNames: false,
		masteredSurahs: {}
	};
}

function loadState(): HafalUrutanStorageState {
	const defaults = createDefaultState();
	if (typeof window === 'undefined') return defaults;

	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return defaults;
		const parsed = JSON.parse(raw) as Partial<HafalUrutanStorageState>;
		return {
			direction: parsed.direction === 'mundur' ? 'mundur' : 'maju',
			groupSize:
				parsed.groupSize === null
					? null
					: typeof parsed.groupSize === 'number' &&
						  Number.isFinite(parsed.groupSize) &&
						  parsed.groupSize >= 1
						? Math.floor(parsed.groupSize)
						: defaults.groupSize,
			selectedGroupIndex:
				typeof parsed.selectedGroupIndex === 'number' && parsed.selectedGroupIndex >= 0
					? Math.floor(parsed.selectedGroupIndex)
					: 0,
			stage: parsed.stage === 'sambung' || parsed.stage === 'susun' ? parsed.stage : 'hafalkan',
			blurNames: typeof parsed.blurNames === 'boolean' ? parsed.blurNames : false,
			masteredSurahs:
				parsed.masteredSurahs && typeof parsed.masteredSurahs === 'object'
					? parsed.masteredSurahs
					: {}
		};
	} catch {
		return defaults;
	}
}

class HafalUrutanStore {
	state = $state<HafalUrutanStorageState>(createDefaultState());
	initialized = $state(false);

	init() {
		if (this.initialized || typeof window === 'undefined') return;
		this.state = loadState();
		this.initialized = true;
	}

	private persist() {
		if (typeof window === 'undefined') return;
		try {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
		} catch {
			// Ignore storage quota errors
		}
	}

	setDirection(direction: UrutanDirection) {
		this.state.direction = direction;
		this.state.selectedGroupIndex = 0;
		this.persist();
	}

	setGroupSize(size: number | null) {
		this.state.groupSize = size === null ? null : Math.max(1, Math.floor(size));
		this.state.selectedGroupIndex = 0;
		this.persist();
	}

	setSelectedGroupIndex(index: number) {
		this.state.selectedGroupIndex = Math.max(0, Math.floor(index));
		this.persist();
	}

	setStage(stage: UrutanStage) {
		this.state.stage = stage;
		this.persist();
	}

	toggleBlurNames() {
		this.state.blurNames = !this.state.blurNames;
		this.persist();
	}

	setSurahMastered(surahNumber: number, mastered: boolean) {
		this.state.masteredSurahs = {
			...this.state.masteredSurahs,
			[surahNumber]: mastered
		};
		this.persist();
	}

	toggleSurahMastered(surahNumber: number) {
		const current = Boolean(this.state.masteredSurahs[surahNumber]);
		this.setSurahMastered(surahNumber, !current);
	}

	markGroupMastered(surahNumbers: number[], mastered: boolean) {
		const next = { ...this.state.masteredSurahs };
		for (const num of surahNumbers) {
			next[num] = mastered;
		}
		this.state.masteredSurahs = next;
		this.persist();
	}

	get masteredCount(): number {
		return Object.values(this.state.masteredSurahs).filter(Boolean).length;
	}

	get hasAnyData(): boolean {
		return this.masteredCount > 0;
	}

	replaceState(next: Partial<HafalUrutanStorageState>) {
		const defaults = createDefaultState();
		this.state = {
			direction: next.direction === 'mundur' ? 'mundur' : 'maju',
			groupSize:
				next.groupSize === null
					? null
					: typeof next.groupSize === 'number' &&
						  Number.isFinite(next.groupSize) &&
						  next.groupSize >= 1
						? Math.floor(next.groupSize)
						: defaults.groupSize,
			selectedGroupIndex:
				typeof next.selectedGroupIndex === 'number' && next.selectedGroupIndex >= 0
					? Math.floor(next.selectedGroupIndex)
					: 0,
			stage: next.stage === 'sambung' || next.stage === 'susun' ? next.stage : 'hafalkan',
			blurNames: typeof next.blurNames === 'boolean' ? next.blurNames : false,
			masteredSurahs:
				next.masteredSurahs && typeof next.masteredSurahs === 'object'
					? next.masteredSurahs
					: {}
		};
		this.persist();
	}

	resetAll() {
		this.state = createDefaultState();
		if (typeof window !== 'undefined') {
			try {
				window.localStorage.removeItem(STORAGE_KEY);
			} catch {
				// Ignore storage errors
			}
		}
		this.persist();
	}
}

export const hafalUrutanStore = new HafalUrutanStore();
