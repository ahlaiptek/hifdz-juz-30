export interface MelanjutkanAyahResult {
	promptAyah: number;
	targetAyah: number;
	correct: boolean;
}

export interface MelanjutkanSessionState {
	surahNumber: number;
	startAyah: number;
	currentAyah: number;
	revealed: boolean;
	score: number;
	answeredCount: number;
	sessionXp: number;
	finished: boolean;
	results: MelanjutkanAyahResult[];
	updatedAt: string;
}

export interface MelanjutkanAyatStorageState {
	sessionsBySurah: Record<number, MelanjutkanSessionState>;
	lastStartAyahBySurah: Record<number, number>;
}

const STORAGE_KEY = 'hifdz_juz30_melanjutkan_ayat_v1';

function createDefaultState(): MelanjutkanAyatStorageState {
	return {
		sessionsBySurah: {},
		lastStartAyahBySurah: {}
	};
}

function loadState(): MelanjutkanAyatStorageState {
	const defaults = createDefaultState();
	if (typeof window === 'undefined') return defaults;

	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return defaults;
		const parsed = JSON.parse(raw) as Partial<MelanjutkanAyatStorageState>;
		return {
			sessionsBySurah:
				parsed.sessionsBySurah && typeof parsed.sessionsBySurah === 'object'
					? parsed.sessionsBySurah
					: {},
			lastStartAyahBySurah:
				parsed.lastStartAyahBySurah && typeof parsed.lastStartAyahBySurah === 'object'
					? parsed.lastStartAyahBySurah
					: {}
		};
	} catch {
		return defaults;
	}
}

class MelanjutkanAyatStore {
	state = $state<MelanjutkanAyatStorageState>(createDefaultState());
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
			// Ignore storage quota / privacy mode errors
		}
	}

	getSession(surahNumber: number): MelanjutkanSessionState | null {
		return this.state.sessionsBySurah[surahNumber] ?? null;
	}

	getLastStartAyah(surahNumber: number): number {
		return this.state.lastStartAyahBySurah[surahNumber] ?? 1;
	}

	startSession(surahNumber: number, startAyah: number, totalAyahs: number) {
		const maxStart = Math.max(1, totalAyahs - 1);
		const clampedStart = Math.min(Math.max(1, Math.floor(startAyah)), maxStart);

		this.state.sessionsBySurah = {
			...this.state.sessionsBySurah,
			[surahNumber]: {
				surahNumber,
				startAyah: clampedStart,
				currentAyah: clampedStart,
				revealed: false,
				score: 0,
				answeredCount: 0,
				sessionXp: 0,
				finished: false,
				results: [],
				updatedAt: new Date().toISOString()
			}
		};
		this.state.lastStartAyahBySurah = {
			...this.state.lastStartAyahBySurah,
			[surahNumber]: clampedStart
		};
		this.persist();
	}

	revealAnswer(surahNumber: number) {
		const session = this.state.sessionsBySurah[surahNumber];
		if (!session || session.finished || session.revealed) return;

		this.state.sessionsBySurah = {
			...this.state.sessionsBySurah,
			[surahNumber]: {
				...session,
				revealed: true,
				updatedAt: new Date().toISOString()
			}
		};
		this.persist();
	}

	submitAnswer(surahNumber: number, totalAyahs: number, isCorrect: boolean, xpGained: number) {
		const session = this.state.sessionsBySurah[surahNumber];
		if (!session || session.finished || !session.revealed) return;

		const targetAyah = session.currentAyah + 1;
		const nextResults: MelanjutkanAyahResult[] = [
			...session.results,
			{
				promptAyah: session.currentAyah,
				targetAyah,
				correct: isCorrect
			}
		];

		const isLastQuestion = targetAyah >= totalAyahs;

		this.state.sessionsBySurah = {
			...this.state.sessionsBySurah,
			[surahNumber]: {
				...session,
				currentAyah: isLastQuestion ? session.currentAyah : session.currentAyah + 1,
				revealed: false,
				score: session.score + (isCorrect ? 1 : 0),
				answeredCount: session.answeredCount + 1,
				sessionXp: session.sessionXp + (isCorrect ? xpGained : 0),
				finished: isLastQuestion,
				results: nextResults,
				updatedAt: new Date().toISOString()
			}
		};
		this.persist();
	}

	clearSession(surahNumber: number) {
		const next = { ...this.state.sessionsBySurah };
		delete next[surahNumber];
		this.state.sessionsBySurah = next;
		this.persist();
	}

	replaceState(next: Partial<MelanjutkanAyatStorageState>) {
		const defaults = createDefaultState();
		this.state = {
			sessionsBySurah:
				next.sessionsBySurah && typeof next.sessionsBySurah === 'object'
					? next.sessionsBySurah
					: defaults.sessionsBySurah,
			lastStartAyahBySurah:
				next.lastStartAyahBySurah && typeof next.lastStartAyahBySurah === 'object'
					? next.lastStartAyahBySurah
					: defaults.lastStartAyahBySurah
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

export const melanjutkanAyatStore = new MelanjutkanAyatStore();
