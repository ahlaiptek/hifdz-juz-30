import { JUZ_30_SURAHS, getSurahByNumber, toArabicDigits, type Surah } from '#lib/data/juz30.ts';
import type { QuizMode } from '#lib/stores/progress.svelte.ts';

export interface QuizOption {
	id: string;
	label: string;
	isArabic: boolean;
	sublabel?: string;
}

export interface QuizQuestion {
	id: string;
	mode: QuizMode;
	surahNumber: number;
	surahArabicName: string;
	promptLabel: string;
	promptArabic?: string;
	promptAyahNumber?: number;
	options: QuizOption[];
	correctOptionId: string;
	explanationArabic?: string;
	explanationLabel: string;
}

function shuffle<T>(arr: T[]): T[] {
	const copy = [...arr];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

function pickRandom<T>(arr: T[], count: number): T[] {
	return shuffle(arr).slice(0, count);
}

export function generateUrutanQuestions(count = 10): QuizQuestion[] {
	const questions: QuizQuestion[] = [];
	const indices = shuffle(JUZ_30_SURAHS.map((_, idx) => idx));

	for (let i = 0; i < Math.min(count, indices.length); i++) {
		const idx = indices[i];
		const surah = JUZ_30_SURAHS[idx];
		const variantRoll = i % 3;

		if (variantRoll === 0 && idx < JUZ_30_SURAHS.length - 1) {
			// After
			const nextSurah = JUZ_30_SURAHS[idx + 1];
			const distractors = pickRandom(
				JUZ_30_SURAHS.filter((s) => s.number !== nextSurah.number && s.number !== surah.number),
				3
			);
			const options = shuffle([nextSurah, ...distractors]).map((s) => ({
				id: String(s.number),
				label: s.arabicName,
				isArabic: true
			}));

			questions.push({
				id: `urutan-after-${surah.number}-${i}`,
				mode: 'urutan',
				surahNumber: surah.number,
				surahArabicName: surah.arabicName,
				promptLabel: 'Surat setelah surat berikut adalah...',
				promptArabic: surah.arabicName,
				options,
				correctOptionId: String(nextSurah.number),
				explanationArabic: `${surah.arabicName} (${toArabicDigits(surah.number)}) ← ${nextSurah.arabicName} (${toArabicDigits(nextSurah.number)})`,
				explanationLabel: `Setelah surat ke-${surah.number} adalah surat ke-${nextSurah.number}`
			});
		} else if (variantRoll === 1 && idx > 0) {
			// Before
			const prevSurah = JUZ_30_SURAHS[idx - 1];
			const distractors = pickRandom(
				JUZ_30_SURAHS.filter((s) => s.number !== prevSurah.number && s.number !== surah.number),
				3
			);
			const options = shuffle([prevSurah, ...distractors]).map((s) => ({
				id: String(s.number),
				label: s.arabicName,
				isArabic: true
			}));

			questions.push({
				id: `urutan-before-${surah.number}-${i}`,
				mode: 'urutan',
				surahNumber: surah.number,
				surahArabicName: surah.arabicName,
				promptLabel: 'Surat sebelum surat berikut adalah...',
				promptArabic: surah.arabicName,
				options,
				correctOptionId: String(prevSurah.number),
				explanationArabic: `${prevSurah.arabicName} (${toArabicDigits(prevSurah.number)}) ← ${surah.arabicName} (${toArabicDigits(surah.number)})`,
				explanationLabel: `Sebelum surat ke-${surah.number} adalah surat ke-${prevSurah.number}`
			});
		} else {
			// Surah number
			const wrongNumbers = new Set<number>();
			const offsets = shuffle([-3, -2, -1, 1, 2, 3, 4, -4]);
			for (const off of offsets) {
				const candidate = surah.number + off;
				if (candidate >= 78 && candidate <= 114 && candidate !== surah.number) {
					wrongNumbers.add(candidate);
				}
				if (wrongNumbers.size === 3) break;
			}
			const options = shuffle([surah.number, ...Array.from(wrongNumbers)]).map((n) => ({
				id: String(n),
				label: `${toArabicDigits(n)}`,
				sublabel: `Surat ke-${n}`,
				isArabic: true
			}));

			questions.push({
				id: `urutan-num-${surah.number}-${i}`,
				mode: 'urutan',
				surahNumber: surah.number,
				surahArabicName: surah.arabicName,
				promptLabel: 'Surat ke berapakah surat berikut?',
				promptArabic: surah.arabicName,
				options,
				correctOptionId: String(surah.number),
				explanationArabic: `${surah.arabicName} — ${toArabicDigits(surah.number)}`,
				explanationLabel: `Urutan surat ke-${surah.number} dalam Al-Qur'an`
			});
		}
	}

	return questions;
}

export function generateJumlahAyatQuestions(count = 10): QuizQuestion[] {
	const selected = pickRandom(JUZ_30_SURAHS, count);

	return selected.map((surah, idx) => {
		const actual = surah.numberOfAyahs;
		const wrongSet = new Set<number>();
		const deltas = shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, -6]);
		for (const d of deltas) {
			const candidate = actual + d;
			if (candidate >= 3 && candidate !== actual) {
				wrongSet.add(candidate);
			}
			if (wrongSet.size === 3) break;
		}

		const options = shuffle([actual, ...Array.from(wrongSet)]).map((n) => ({
			id: String(n),
			label: `${toArabicDigits(n)} آيَة`,
			sublabel: `${n} Ayat`,
			isArabic: true
		}));

		return {
			id: `jumlah-${surah.number}-${idx}`,
			mode: 'jumlah_ayat',
			surahNumber: surah.number,
			surahArabicName: surah.arabicName,
			promptLabel: 'Berapa jumlah ayat pada surat ini?',
			promptArabic: surah.arabicName,
			options,
			correctOptionId: String(actual),
			explanationArabic: `${surah.arabicName} : ${toArabicDigits(actual)} آيَة`,
			explanationLabel: `Surat ke-${surah.number} terdiri dari ${actual} ayat`
		};
	});
}

export function generateMakkiyahMadaniyahQuestions(count = 10): QuizQuestion[] {
	const madaniyah = JUZ_30_SURAHS.filter((s) => s.revelationType === 'Madaniyah');
	const makkiyah = JUZ_30_SURAHS.filter((s) => s.revelationType === 'Makkiyah');

	// Guarantee balanced representation of Madaniyah surahs (2-3 in a 10-question round)
	const madaniyahCount = Math.min(madaniyah.length, Math.max(2, Math.floor(count * 0.3)));
	const pickedMadaniyah = pickRandom(madaniyah, madaniyahCount);
	const pickedMakkiyah = pickRandom(makkiyah, count - pickedMadaniyah.length);
	const selected = shuffle([...pickedMadaniyah, ...pickedMakkiyah]);

	return selected.map((surah, idx) => ({
		id: `makkiyah-${surah.number}-${idx}`,
		mode: 'makkiyah_madaniyah',
		surahNumber: surah.number,
		surahArabicName: surah.arabicName,
		promptLabel: 'Termasuk golongan surat apakah ini?',
		promptArabic: surah.arabicName,
		options: [
			{ id: 'Makkiyah', label: 'مَكِّيَّة', sublabel: 'Makkiyah', isArabic: true },
			{ id: 'Madaniyah', label: 'مَدَنِيَّة', sublabel: 'Madaniyah', isArabic: true }
		],
		correctOptionId: surah.revelationType,
		explanationArabic: `${surah.arabicName} — ${surah.revelationType === 'Makkiyah' ? 'مَكِّيَّة' : 'مَدَنِيَّة'}`,
		explanationLabel: `Surat ke-${surah.number} tergolong ${surah.revelationType}`
	}));
}

function buildAyahDistractors(surah: Surah, excludeNumbers: number[], needed = 3): string[] {
	const sameSurahPool = surah.ayahs
		.filter((a) => !excludeNumbers.includes(a.number))
		.map((a) => a.text);

	const picked = pickRandom(sameSurahPool, needed);
	if (picked.length >= needed) return picked;

	// For very short surahs (3-4 ayahs), supplement from other short Juz 30 surahs
	const otherPool = shuffle(
		JUZ_30_SURAHS.filter((s) => s.number !== surah.number && s.numberOfAyahs <= 8).flatMap((s) =>
			s.ayahs.map((a) => a.text)
		)
	);

	for (const text of otherPool) {
		if (!picked.includes(text)) {
			picked.push(text);
		}
		if (picked.length >= needed) break;
	}
	return picked;
}

export function generateLanjutanAyatQuestions(surahNumber: number, maxCount = 10): QuizQuestion[] {
	const surah = getSurahByNumber(surahNumber);
	if (!surah || surah.ayahs.length < 2) return [];

	const validAnchors = surah.ayahs.slice(0, -1); // 1 .. N-1
	const chosenAnchors = pickRandom(validAnchors, Math.min(maxCount, validAnchors.length));

	return chosenAnchors.map((anchor, idx) => {
		const nextAyah = surah.ayahs[anchor.number]; // 0-indexed: anchor.number is next ayah (anchor.number + 1)
		const distractors = buildAyahDistractors(surah, [anchor.number, nextAyah.number], 3);

		const rawOptions = [
			{ id: `ayah-${nextAyah.number}`, text: nextAyah.text },
			...distractors.map((text, dIdx) => ({ id: `dist-${dIdx}-${text.slice(0, 8)}`, text }))
		];

		const options = shuffle(rawOptions).map((o) => ({
			id: o.id,
			label: o.text,
			isArabic: true
		}));

		return {
			id: `lanjutan-${surah.number}-${anchor.number}-${idx}`,
			mode: 'lanjutan_ayat',
			surahNumber: surah.number,
			surahArabicName: surah.arabicName,
			promptLabel: `Lanjutan Ayat ${anchor.number} di ${surah.arabicName}`,
			promptArabic: anchor.text,
			promptAyahNumber: anchor.number,
			options,
			correctOptionId: `ayah-${nextAyah.number}`,
			explanationArabic: nextAyah.text,
			explanationLabel: `Ayat ke-${nextAyah.number}`
		};
	});
}

export function generateSebelumAyatQuestions(surahNumber: number, maxCount = 10): QuizQuestion[] {
	const surah = getSurahByNumber(surahNumber);
	if (!surah || surah.ayahs.length < 2) return [];

	const validAnchors = surah.ayahs.slice(1); // 2 .. N
	const chosenAnchors = pickRandom(validAnchors, Math.min(maxCount, validAnchors.length));

	return chosenAnchors.map((anchor, idx) => {
		const prevAyah = surah.ayahs[anchor.number - 2]; // 0-indexed: anchor.number - 2 is ayah (anchor.number - 1)
		const distractors = buildAyahDistractors(surah, [anchor.number, prevAyah.number], 3);

		const rawOptions = [
			{ id: `ayah-${prevAyah.number}`, text: prevAyah.text },
			...distractors.map((text, dIdx) => ({ id: `dist-${dIdx}-${text.slice(0, 8)}`, text }))
		];

		const options = shuffle(rawOptions).map((o) => ({
			id: o.id,
			label: o.text,
			isArabic: true
		}));

		return {
			id: `sebelum-${surah.number}-${anchor.number}-${idx}`,
			mode: 'sebelum_ayat',
			surahNumber: surah.number,
			surahArabicName: surah.arabicName,
			promptLabel: `Ayat sebelum Ayat ${anchor.number} di ${surah.arabicName}`,
			promptArabic: anchor.text,
			promptAyahNumber: anchor.number,
			options,
			correctOptionId: `ayah-${prevAyah.number}`,
			explanationArabic: prevAyah.text,
			explanationLabel: `Ayat ke-${prevAyah.number}`
		};
	});
}
