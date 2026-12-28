export type KitabViewMode = 'bait' | 'grid' | 'mushaf' | 'acak';

export interface KitabPrefsState {
	viewMode: KitabViewMode;
	colorful: boolean;
	hideMode: boolean;
	groupSize: number | null;
	shuffleSeed: number;
	selectedSectionByKitab: Record<string, number | null>;
	memorizedByKitab: Record<string, boolean>;
}

const STORAGE_KEY = 'hifdz_juz30_kitab_prefs_v1';

const VALID_VIEW_MODES: KitabViewMode[] = ['bait', 'grid', 'mushaf', 'acak'];

function createDefaultPrefs(): KitabPrefsState {
	return {
		viewMode: 'bait',
		colorful: true,
		hideMode: false,
		groupSize: null,
		shuffleSeed: 1,
		selectedSectionByKitab: {},
		memorizedByKitab: {}
	};
}

function loadPrefs(): KitabPrefsState {
	const defaults = createDefaultPrefs();
	if (typeof window === 'undefined') return defaults;

	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return defaults;
		const parsed = JSON.parse(raw) as Partial<KitabPrefsState>;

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
			viewMode,
			colorful: typeof parsed.colorful === 'boolean' ? parsed.colorful : defaults.colorful,
			hideMode: typeof parsed.hideMode === 'boolean' ? parsed.hideMode : defaults.hideMode,
			groupSize,
			shuffleSeed:
				typeof parsed.shuffleSeed === 'number' && Number.isFinite(parsed.shuffleSeed)
					? parsed.shuffleSeed
					: defaults.shuffleSeed,
			selectedSectionByKitab:
				parsed.selectedSectionByKitab && typeof parsed.selectedSectionByKitab === 'object'
					? parsed.selectedSectionByKitab
					: {},
			memorizedByKitab:
				parsed.memorizedByKitab && typeof parsed.memorizedByKitab === 'object'
					? parsed.memorizedByKitab
					: {}
		};
	} catch {
		return defaults;
	}
}

class KitabPrefsStore {
	state = $state<KitabPrefsState>(createDefaultPrefs());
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
			// Ignore storage errors
		}
	}

	setViewMode(mode: KitabViewMode) {
		this.state.viewMode = mode;
		this.persist();
	}

	setColorful(value: boolean) {
		this.state.colorful = value;
		this.persist();
	}

	setHideMode(value: boolean) {
		this.state.hideMode = value;
		this.persist();
	}

	setGroupSize(size: number | null) {
		this.state.groupSize = size;
		this.persist();
	}

	reshuffle() {
		this.state.shuffleSeed = (this.state.shuffleSeed + 1) % 1_000_000 || 1;
		this.persist();
	}

	setSelectedSection(slug: string, sectionNumber: number | null) {
		this.state.selectedSectionByKitab = {
			...this.state.selectedSectionByKitab,
			[slug]: sectionNumber
		};
		this.persist();
	}

	toggleMemorized(slug: string) {
		this.state.memorizedByKitab = {
			...this.state.memorizedByKitab,
			[slug]: !this.state.memorizedByKitab[slug]
		};
		this.persist();
	}
}

export const kitabPrefsStore = new KitabPrefsStore();
