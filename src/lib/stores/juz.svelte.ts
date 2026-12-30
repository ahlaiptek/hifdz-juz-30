import { AVAILABLE_JUZ_NUMBERS, getJuzMeta, getSurahsByJuz } from '#lib/data/index.ts';

const STORAGE_KEY = 'hifdz_active_juz_v1';
const DEFAULT_JUZ = 30;

function loadActiveJuz(): number {
	if (typeof window === 'undefined') return DEFAULT_JUZ;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return DEFAULT_JUZ;
		const parsed = Number.parseInt(raw, 10);
		return AVAILABLE_JUZ_NUMBERS.includes(parsed) ? parsed : DEFAULT_JUZ;
	} catch {
		return DEFAULT_JUZ;
	}
}

class JuzStore {
	activeJuz = $state<number>(DEFAULT_JUZ);
	initialized = $state(false);

	init() {
		if (this.initialized || typeof window === 'undefined') return;
		this.activeJuz = loadActiveJuz();
		this.initialized = true;
	}

	setActiveJuz(juzNumber: number) {
		if (!AVAILABLE_JUZ_NUMBERS.includes(juzNumber)) return;
		this.activeJuz = juzNumber;
		if (typeof window !== 'undefined') {
			try {
				window.localStorage.setItem(STORAGE_KEY, String(juzNumber));
			} catch {
				// Ignore storage quota errors
			}
		}
	}

	get meta() {
		return getJuzMeta(this.activeJuz) ?? getJuzMeta(DEFAULT_JUZ)!;
	}

	get surahs() {
		return getSurahsByJuz(this.activeJuz);
	}
}

export const juzStore = new JuzStore();
