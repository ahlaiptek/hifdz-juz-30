import { SURAH_078 } from '../surahs/078.ts';
import { SURAH_079 } from '../surahs/079.ts';
import { SURAH_080 } from '../surahs/080.ts';
import { SURAH_081 } from '../surahs/081.ts';
import { SURAH_082 } from '../surahs/082.ts';
import { SURAH_083 } from '../surahs/083.ts';
import { SURAH_084 } from '../surahs/084.ts';
import { SURAH_085 } from '../surahs/085.ts';
import { SURAH_086 } from '../surahs/086.ts';
import { SURAH_087 } from '../surahs/087.ts';
import { SURAH_088 } from '../surahs/088.ts';
import { SURAH_089 } from '../surahs/089.ts';
import { SURAH_090 } from '../surahs/090.ts';
import { SURAH_091 } from '../surahs/091.ts';
import { SURAH_092 } from '../surahs/092.ts';
import { SURAH_093 } from '../surahs/093.ts';
import { SURAH_094 } from '../surahs/094.ts';
import { SURAH_095 } from '../surahs/095.ts';
import { SURAH_096 } from '../surahs/096.ts';
import { SURAH_097 } from '../surahs/097.ts';
import { SURAH_098 } from '../surahs/098.ts';
import { SURAH_099 } from '../surahs/099.ts';
import { SURAH_100 } from '../surahs/100.ts';
import { SURAH_101 } from '../surahs/101.ts';
import { SURAH_102 } from '../surahs/102.ts';
import { SURAH_103 } from '../surahs/103.ts';
import { SURAH_104 } from '../surahs/104.ts';
import { SURAH_105 } from '../surahs/105.ts';
import { SURAH_106 } from '../surahs/106.ts';
import { SURAH_107 } from '../surahs/107.ts';
import { SURAH_108 } from '../surahs/108.ts';
import { SURAH_109 } from '../surahs/109.ts';
import { SURAH_110 } from '../surahs/110.ts';
import { SURAH_111 } from '../surahs/111.ts';
import { SURAH_112 } from '../surahs/112.ts';
import { SURAH_113 } from '../surahs/113.ts';
import { SURAH_114 } from '../surahs/114.ts';
import type { JuzMeta, Surah, SurahInJuz } from '../types.ts';
import { buildJuzSurahs } from './helpers.ts';

const JUZ_30_SURAH_LIST: Surah[] = [
	SURAH_078,
	SURAH_079,
	SURAH_080,
	SURAH_081,
	SURAH_082,
	SURAH_083,
	SURAH_084,
	SURAH_085,
	SURAH_086,
	SURAH_087,
	SURAH_088,
	SURAH_089,
	SURAH_090,
	SURAH_091,
	SURAH_092,
	SURAH_093,
	SURAH_094,
	SURAH_095,
	SURAH_096,
	SURAH_097,
	SURAH_098,
	SURAH_099,
	SURAH_100,
	SURAH_101,
	SURAH_102,
	SURAH_103,
	SURAH_104,
	SURAH_105,
	SURAH_106,
	SURAH_107,
	SURAH_108,
	SURAH_109,
	SURAH_110,
	SURAH_111,
	SURAH_112,
	SURAH_113,
	SURAH_114
];

export const JUZ_30_META: JuzMeta = {
	number: 30,
	arabicName: 'جُزْءُ عَمَّ',
	title: 'Juz 30',
	subtitle: 'An-Naba (78) — An-Nas (114)',
	segments: JUZ_30_SURAH_LIST.map((s) => ({
		surahNumber: s.number,
		startAyah: 1,
		endAyah: s.numberOfAyahs
	}))
};

const surahMap = Object.fromEntries(JUZ_30_SURAH_LIST.map((s) => [s.number, s]));

export const JUZ_30_SURAHS: SurahInJuz[] = buildJuzSurahs(JUZ_30_META, surahMap);
