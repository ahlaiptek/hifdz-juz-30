export type RevelationType = 'Makkiyah' | 'Madaniyah';

export interface Ayah {
	number: number;
	text: string;
}

export interface Surah {
	number: number;
	arabicName: string;
	numberOfAyahs: number;
	revelationType: RevelationType;
	ayahs: Ayah[];
}

export interface SurahInJuz extends Surah {
	juzNumber: number;
	startAyah: number;
	endAyah: number;
	totalSurahAyahs: number;
}

export interface JuzSurahSegment {
	surahNumber: number;
	startAyah: number;
	endAyah: number;
}

export interface JuzMeta {
	number: number;
	arabicName: string;
	title: string;
	subtitle: string;
	segments: JuzSurahSegment[];
}
