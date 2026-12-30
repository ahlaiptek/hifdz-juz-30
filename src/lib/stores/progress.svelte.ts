import { ALL_AVAILABLE_SURAHS, getSurahsByJuz } from '#lib/data/index.ts';

export type QuizMode =
	| 'urutan'
	| 'jumlah_ayat'
	| 'makkiyah_madaniyah'
	| 'lanjutan_ayat'
	| 'sebelum_ayat'
	| 'melanjutkan_ayat';

export interface ModeStat {
	played: number;
	correct: number;
	bestAccuracy: number;
}

export interface SurahStat {
	memorized: boolean;
	quizCorrect: number;
	quizAttempts: number;
	lastPracticedAt: string | null;
}

export interface QuizSessionSummary {
	id: string;
	mode: QuizMode;
	surahNumber: number | null;
	score: number;
	total: number;
	timestamp: string;
}

export interface ProgressState {
	theme: 'light' | 'dark';
	totalXp: number;
	currentAnswerStreak: number;
	bestAnswerStreak: number;
	totalAnswered: number;
	totalCorrect: number;
	modeStats: Record<QuizMode, ModeStat>;
	surahStats: Record<number, SurahStat>;
	recentSessions: QuizSessionSummary[];
}

const STORAGE_KEY = 'hifdz_juz30_progress_v1';

function createDefaultState(): ProgressState {
	const surahStats: Record<number, SurahStat> = {};
	for (const s of ALL_AVAILABLE_SURAHS) {
		surahStats[s.number] = {
			memorized: false,
			quizCorrect: 0,
			quizAttempts: 0,
			lastPracticedAt: null
		};
	}

	return {
		theme: 'light',
		totalXp: 0,
		currentAnswerStreak: 0,
		bestAnswerStreak: 0,
		totalAnswered: 0,
		totalCorrect: 0,
		modeStats: {
			urutan: { played: 0, correct: 0, bestAccuracy: 0 },
			jumlah_ayat: { played: 0, correct: 0, bestAccuracy: 0 },
			makkiyah_madaniyah: { played: 0, correct: 0, bestAccuracy: 0 },
			lanjutan_ayat: { played: 0, correct: 0, bestAccuracy: 0 },
			sebelum_ayat: { played: 0, correct: 0, bestAccuracy: 0 },
			melanjutkan_ayat: { played: 0, correct: 0, bestAccuracy: 0 }
		},
		surahStats,
		recentSessions: []
	};
}

function loadState(): ProgressState {
	const defaults = createDefaultState();
	if (typeof window === 'undefined') return defaults;

	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return defaults;
		const parsed = JSON.parse(raw) as Partial<ProgressState>;
		return {
			...defaults,
			...parsed,
			modeStats: { ...defaults.modeStats, ...(parsed.modeStats ?? {}) },
			surahStats: { ...defaults.surahStats, ...(parsed.surahStats ?? {}) },
			recentSessions: Array.isArray(parsed.recentSessions) ? parsed.recentSessions : []
		};
	} catch {
		return defaults;
	}
}

class ProgressStore {
	state = $state<ProgressState>(createDefaultState());
	initialized = $state(false);

	init() {
		if (this.initialized || typeof window === 'undefined') return;
		this.state = loadState();
		this.initialized = true;
		this.applyTheme();
	}

	private save() {
		if (typeof window === 'undefined') return;
		try {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
		} catch {
			// Ignore quota errors
		}
	}

	applyTheme() {
		if (typeof document === 'undefined') return;
		document.documentElement.classList.toggle('dark', this.state.theme === 'dark');
	}

	toggleTheme() {
		this.state.theme = this.state.theme === 'dark' ? 'light' : 'dark';
		this.applyTheme();
		this.save();
	}

	recordAnswer(mode: QuizMode, surahNumber: number | null, isCorrect: boolean) {
		this.state.totalAnswered += 1;
		this.state.modeStats[mode].played += 1;

		if (isCorrect) {
			this.state.totalCorrect += 1;
			this.state.modeStats[mode].correct += 1;
			this.state.currentAnswerStreak += 1;
			if (this.state.currentAnswerStreak > this.state.bestAnswerStreak) {
				this.state.bestAnswerStreak = this.state.currentAnswerStreak;
			}
			const streakBonus = Math.min(this.state.currentAnswerStreak * 2, 20);
			this.state.totalXp += 10 + streakBonus;
		} else {
			this.state.currentAnswerStreak = 0;
		}

		if (surahNumber !== null && this.state.surahStats[surahNumber]) {
			const stat = this.state.surahStats[surahNumber];
			stat.quizAttempts += 1;
			if (isCorrect) stat.quizCorrect += 1;
			stat.lastPracticedAt = new Date().toISOString();
		}

		this.save();
	}

	finishSession(mode: QuizMode, surahNumber: number | null, score: number, total: number) {
		const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
		if (accuracy > this.state.modeStats[mode].bestAccuracy) {
			this.state.modeStats[mode].bestAccuracy = accuracy;
		}

		this.state.recentSessions = [
			{
				id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
				mode,
				surahNumber,
				score,
				total,
				timestamp: new Date().toISOString()
			},
			...this.state.recentSessions
		].slice(0, 20);

		this.save();
	}

	toggleMemorized(surahNumber: number) {
		const stat = this.state.surahStats[surahNumber];
		if (!stat) return;
		stat.memorized = !stat.memorized;
		if (stat.memorized) {
			this.state.totalXp += 25;
		}
		this.save();
	}

	replaceState(next: Partial<ProgressState>) {
		const defaults = createDefaultState();
		this.state = {
			...defaults,
			...next,
			theme: next.theme === 'dark' ? 'dark' : 'light',
			modeStats: { ...defaults.modeStats, ...(next.modeStats ?? {}) },
			surahStats: { ...defaults.surahStats, ...(next.surahStats ?? {}) },
			recentSessions: Array.isArray(next.recentSessions) ? next.recentSessions : []
		};
		this.applyTheme();
		this.save();
	}

	resetProgress() {
		const currentTheme = this.state.theme;
		this.state = createDefaultState();
		this.state.theme = currentTheme;
		if (typeof window !== 'undefined') {
			try {
				window.localStorage.removeItem(STORAGE_KEY);
			} catch {
				// Ignore storage errors
			}
		}
		this.save();
	}

	get hasAnyData(): boolean {
		return (
			this.state.totalAnswered > 0 ||
			this.state.totalXp > 0 ||
			this.memorizedCount > 0 ||
			this.state.recentSessions.length > 0
		);
	}

	getMemorizedCountForJuz(juzNumber: number): number {
		const surahs = getSurahsByJuz(juzNumber);
		return surahs.filter((s) => this.state.surahStats[s.number]?.memorized).length;
	}

	get memorizedCount(): number {
		return Object.values(this.state.surahStats).filter((s) => s.memorized).length;
	}

	get overallAccuracy(): number {
		if (this.state.totalAnswered === 0) return 0;
		return Math.round((this.state.totalCorrect / this.state.totalAnswered) * 100);
	}
}

export const progressStore = new ProgressStore();
