import type { MurojaahViewMode } from '#lib/murojaah/grouping.ts';

export interface MurojaahPrefsState {
	groupSize: number | null;
	colorfulAyahs: boolean;
	hideMode: boolean;
	viewMode: MurojaahViewMode;
	shuffleSeed: number;
	selectedGroupBySurah: Record<number, number | null>;
}

const STORAGE_KEY = 'hifdz_juz30_murojaah_prefs_v1';

const VALID_VIEW_MODES: MurojaahViewMode[] = [
	'list',
	'kanan-kiri',
	'grid',
	'mushaf',
	'acak',
	'kemiripan'
];

function createDefaultPrefs(): MurojaahPrefsState {
	return {
		groupSize: null,
		colorfulAyahs: true,
		hideMode: false,
		viewMode: 'list',
		shuffleSeed: 1,
		selectedGroupBySurah: {}
	};
}

function loadPrefs(): MurojaahPrefsState {
	const defaults = createDefaultPrefs();
	if (typeof window === 'undefined') return defaults;

	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return defaults;
		const parsed = JSON.parse(raw) as Partial<MurojaahPrefsState>;

		const viewMode =
			parsed.viewMode && VALID_VIEW_MODES.includes(parsed.viewMode)
				? parsed.viewMode
				: defaults.viewMode;

		const groupSize =
			parsed.groupSize === null ||
			(typeof parsed.groupSize === 'number' &&
				Number.isFinite(parsed.groupSize) &&
				parsed.groupSize >= 1)
				? parsed.groupSize
				: defaults.groupSize;

		return {
			groupSize,
			colorfulAyahs:
				typeof parsed.colorfulAyahs === 'boolean' ? parsed.colorfulAyahs : defaults.colorfulAyahs,
			hideMode: typeof parsed.hideMode === 'boolean' ? parsed.hideMode : defaults.hideMode,
			viewMode,
			shuffleSeed:
				typeof parsed.shuffleSeed === 'number' && Number.isFinite(parsed.shuffleSeed)
					? parsed.shuffleSeed
					: defaults.shuffleSeed,
			selectedGroupBySurah:
				parsed.selectedGroupBySurah && typeof parsed.selectedGroupBySurah === 'object'
					? parsed.selectedGroupBySurah
					: {}
		};
	} catch {
		return defaults;
	}
}

class MurojaahPrefsStore {
	state = $state<MurojaahPrefsState>(createDefaultPrefs());
	initialized = $state(false);

	init() {
		if (this.initialized) return;
		this.state = loadPrefs();
		this.initialized = true;
	}

	private persist() {
		if (typeof window === 'undefined') return;
		try {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
		} catch {
			// Ignore storage quota / privacy mode errors
		}
	}

	setGroupSize(size: number | null) {
		this.state.groupSize = size;
		this.persist();
	}

	setColorfulAyahs(value: boolean) {
		this.state.colorfulAyahs = value;
		this.persist();
	}

	setHideMode(value: boolean) {
		this.state.hideMode = value;
		this.persist();
	}

	setViewMode(mode: MurojaahViewMode) {
		this.state.viewMode = mode;
		this.persist();
	}

	reshuffle() {
		this.state.shuffleSeed = (this.state.shuffleSeed + 1) % 1_000_000 || 1;
		this.persist();
	}

	replaceState(next: Partial<MurojaahPrefsState>) {
		const defaults = createDefaultPrefs();
		this.state = {
			groupSize:
				next.groupSize === null ||
				(typeof next.groupSize === 'number' &&
					Number.isFinite(next.groupSize) &&
					next.groupSize >= 1)
					? next.groupSize
					: defaults.groupSize,
			colorfulAyahs:
				typeof next.colorfulAyahs === 'boolean' ? next.colorfulAyahs : defaults.colorfulAyahs,
			hideMode: typeof next.hideMode === 'boolean' ? next.hideMode : defaults.hideMode,
			viewMode:
				next.viewMode && VALID_VIEW_MODES.includes(next.viewMode)
					? next.viewMode
					: defaults.viewMode,
			shuffleSeed:
				typeof next.shuffleSeed === 'number' && Number.isFinite(next.shuffleSeed)
					? next.shuffleSeed
					: defaults.shuffleSeed,
			selectedGroupBySurah:
				next.selectedGroupBySurah && typeof next.selectedGroupBySurah === 'object'
					? next.selectedGroupBySurah
					: {}
		};
		this.persist();
	}

	setSelectedGroup(surahNumber: number, groupIndex: number | null) {
		this.state.selectedGroupBySurah = {
			...this.state.selectedGroupBySurah,
			[surahNumber]: groupIndex
		};
		this.persist();
	}
}

export const murojaahPrefsStore = new MurojaahPrefsStore();
