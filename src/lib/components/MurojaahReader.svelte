<script lang="ts">
	import { onMount } from 'svelte';
	import {
		BISMILLAH,
		getSurahsByJuz,
		toArabicDigits,
		type Ayah,
		type Surah,
		type SurahInJuz
	} from '#lib/data/index.ts';
	import { juzStore } from '#lib/stores/juz.svelte.ts';
	import {
		groupAyahs,
		groupAyahsByOpeningSimilarity,
		shuffleAyahs,
		type AyahGroup,
		type MurojaahViewMode
	} from '#lib/murojaah/grouping.ts';
	import { murojaahPrefsStore } from '#lib/stores/murojaah.svelte.ts';
	import { progressStore } from '#lib/stores/progress.svelte.ts';

	interface Props {
		surah: Surah | SurahInJuz;
		onSelectSurah: (surah: Surah) => void;
		onStartLanjutan: (surah: Surah) => void;
		onStartSebelum: (surah: Surah) => void;
		onBack: () => void;
	}

	interface AyahColorTheme {
		row: string;
		card: string;
		inline: string;
		badge: string;
		text: string;
		marker: string;
	}

	const AYAH_COLOR_THEMES: AyahColorTheme[] = [
		{
			row: 'bg-emerald-50/50 border-r-4 border-emerald-500 hover:bg-emerald-50/80 dark:bg-emerald-950/30 dark:border-emerald-400 dark:hover:bg-emerald-900/30',
			card: 'bg-emerald-50/60 ring-1 ring-emerald-200/80 border-t-4 border-emerald-500 hover:bg-emerald-50 dark:bg-emerald-950/40 dark:ring-emerald-800/70 dark:border-emerald-400',
			inline:
				'bg-emerald-100/60 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:hover:bg-emerald-900/60',
			badge:
				'bg-emerald-100 text-emerald-800 ring-emerald-300 dark:bg-emerald-900/70 dark:text-emerald-200 dark:ring-emerald-700',
			text: 'text-emerald-950 dark:text-emerald-100',
			marker: 'text-emerald-600 dark:text-emerald-400'
		},
		{
			row: 'bg-sky-50/50 border-r-4 border-sky-500 hover:bg-sky-50/80 dark:bg-sky-950/30 dark:border-sky-400 dark:hover:bg-sky-900/30',
			card: 'bg-sky-50/60 ring-1 ring-sky-200/80 border-t-4 border-sky-500 hover:bg-sky-50 dark:bg-sky-950/40 dark:ring-sky-800/70 dark:border-sky-400',
			inline: 'bg-sky-100/60 hover:bg-sky-100 dark:bg-sky-900/40 dark:hover:bg-sky-900/60',
			badge:
				'bg-sky-100 text-sky-800 ring-sky-300 dark:bg-sky-900/70 dark:text-sky-200 dark:ring-sky-700',
			text: 'text-sky-950 dark:text-sky-100',
			marker: 'text-sky-600 dark:text-sky-400'
		},
		{
			row: 'bg-amber-50/50 border-r-4 border-amber-500 hover:bg-amber-50/80 dark:bg-amber-950/30 dark:border-amber-400 dark:hover:bg-amber-900/30',
			card: 'bg-amber-50/60 ring-1 ring-amber-200/80 border-t-4 border-amber-500 hover:bg-amber-50 dark:bg-amber-950/40 dark:ring-amber-800/70 dark:border-amber-400',
			inline: 'bg-amber-100/60 hover:bg-amber-100 dark:bg-amber-900/40 dark:hover:bg-amber-900/60',
			badge:
				'bg-amber-100 text-amber-800 ring-amber-300 dark:bg-amber-900/70 dark:text-amber-200 dark:ring-amber-700',
			text: 'text-amber-950 dark:text-amber-100',
			marker: 'text-amber-600 dark:text-amber-400'
		},
		{
			row: 'bg-rose-50/50 border-r-4 border-rose-500 hover:bg-rose-50/80 dark:bg-rose-950/30 dark:border-rose-400 dark:hover:bg-rose-900/30',
			card: 'bg-rose-50/60 ring-1 ring-rose-200/80 border-t-4 border-rose-500 hover:bg-rose-50 dark:bg-rose-950/40 dark:ring-rose-800/70 dark:border-rose-400',
			inline: 'bg-rose-100/60 hover:bg-rose-100 dark:bg-rose-900/40 dark:hover:bg-rose-900/60',
			badge:
				'bg-rose-100 text-rose-800 ring-rose-300 dark:bg-rose-900/70 dark:text-rose-200 dark:ring-rose-700',
			text: 'text-rose-950 dark:text-rose-100',
			marker: 'text-rose-600 dark:text-rose-400'
		},
		{
			row: 'bg-violet-50/50 border-r-4 border-violet-500 hover:bg-violet-50/80 dark:bg-violet-950/30 dark:border-violet-400 dark:hover:bg-violet-900/30',
			card: 'bg-violet-50/60 ring-1 ring-violet-200/80 border-t-4 border-violet-500 hover:bg-violet-50 dark:bg-violet-950/40 dark:ring-violet-800/70 dark:border-violet-400',
			inline:
				'bg-violet-100/60 hover:bg-violet-100 dark:bg-violet-900/40 dark:hover:bg-violet-900/60',
			badge:
				'bg-violet-100 text-violet-800 ring-violet-300 dark:bg-violet-900/70 dark:text-violet-200 dark:ring-violet-700',
			text: 'text-violet-950 dark:text-violet-100',
			marker: 'text-violet-600 dark:text-violet-400'
		},
		{
			row: 'bg-teal-50/50 border-r-4 border-teal-500 hover:bg-teal-50/80 dark:bg-teal-950/30 dark:border-teal-400 dark:hover:bg-teal-900/30',
			card: 'bg-teal-50/60 ring-1 ring-teal-200/80 border-t-4 border-teal-500 hover:bg-teal-50 dark:bg-teal-950/40 dark:ring-teal-800/70 dark:border-teal-400',
			inline: 'bg-teal-100/60 hover:bg-teal-100 dark:bg-teal-900/40 dark:hover:bg-teal-900/60',
			badge:
				'bg-teal-100 text-teal-800 ring-teal-300 dark:bg-teal-900/70 dark:text-teal-200 dark:ring-teal-700',
			text: 'text-teal-950 dark:text-teal-100',
			marker: 'text-teal-600 dark:text-teal-400'
		},
		{
			row: 'bg-indigo-50/50 border-r-4 border-indigo-500 hover:bg-indigo-50/80 dark:bg-indigo-950/30 dark:border-indigo-400 dark:hover:bg-indigo-900/30',
			card: 'bg-indigo-50/60 ring-1 ring-indigo-200/80 border-t-4 border-indigo-500 hover:bg-indigo-50 dark:bg-indigo-950/40 dark:ring-indigo-800/70 dark:border-indigo-400',
			inline:
				'bg-indigo-100/60 hover:bg-indigo-100 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60',
			badge:
				'bg-indigo-100 text-indigo-800 ring-indigo-300 dark:bg-indigo-900/70 dark:text-indigo-200 dark:ring-indigo-700',
			text: 'text-indigo-950 dark:text-indigo-100',
			marker: 'text-indigo-600 dark:text-indigo-400'
		},
		{
			row: 'bg-orange-50/50 border-r-4 border-orange-500 hover:bg-orange-50/80 dark:bg-orange-950/30 dark:border-orange-400 dark:hover:bg-orange-900/30',
			card: 'bg-orange-50/60 ring-1 ring-orange-200/80 border-t-4 border-orange-500 hover:bg-orange-50 dark:bg-orange-950/40 dark:ring-orange-800/70 dark:border-orange-400',
			inline:
				'bg-orange-100/60 hover:bg-orange-100 dark:bg-orange-900/40 dark:hover:bg-orange-900/60',
			badge:
				'bg-orange-100 text-orange-800 ring-orange-300 dark:bg-orange-900/70 dark:text-orange-200 dark:ring-orange-700',
			text: 'text-orange-950 dark:text-orange-100',
			marker: 'text-orange-600 dark:text-orange-400'
		},
		{
			row: 'bg-cyan-50/50 border-r-4 border-cyan-500 hover:bg-cyan-50/80 dark:bg-cyan-950/30 dark:border-cyan-400 dark:hover:bg-cyan-900/30',
			card: 'bg-cyan-50/60 ring-1 ring-cyan-200/80 border-t-4 border-cyan-500 hover:bg-cyan-50 dark:bg-cyan-950/40 dark:ring-cyan-800/70 dark:border-cyan-400',
			inline: 'bg-cyan-100/60 hover:bg-cyan-100 dark:bg-cyan-900/40 dark:hover:bg-cyan-900/60',
			badge:
				'bg-cyan-100 text-cyan-800 ring-cyan-300 dark:bg-cyan-900/70 dark:text-cyan-200 dark:ring-cyan-700',
			text: 'text-cyan-950 dark:text-cyan-100',
			marker: 'text-cyan-600 dark:text-cyan-400'
		},
		{
			row: 'bg-fuchsia-50/50 border-r-4 border-fuchsia-500 hover:bg-fuchsia-50/80 dark:bg-fuchsia-950/30 dark:border-fuchsia-400 dark:hover:bg-fuchsia-900/30',
			card: 'bg-fuchsia-50/60 ring-1 ring-fuchsia-200/80 border-t-4 border-fuchsia-500 hover:bg-fuchsia-50 dark:bg-fuchsia-950/40 dark:ring-fuchsia-800/70 dark:border-fuchsia-400',
			inline:
				'bg-fuchsia-100/60 hover:bg-fuchsia-100 dark:bg-fuchsia-900/40 dark:hover:bg-fuchsia-900/60',
			badge:
				'bg-fuchsia-100 text-fuchsia-800 ring-fuchsia-300 dark:bg-fuchsia-900/70 dark:text-fuchsia-200 dark:ring-fuchsia-700',
			text: 'text-fuchsia-950 dark:text-fuchsia-100',
			marker: 'text-fuchsia-600 dark:text-fuchsia-400'
		}
	];

	const NEUTRAL_THEME: AyahColorTheme = {
		row: 'hover:bg-stone-50/90 dark:hover:bg-emerald-950/30',
		card: 'bg-stone-50/50 ring-1 ring-stone-200/80 hover:bg-stone-100/60 dark:bg-emerald-950/25 dark:ring-emerald-900/60',
		inline: 'hover:bg-stone-100 dark:hover:bg-emerald-900/40',
		badge:
			'bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800/70',
		text: 'text-stone-900 dark:text-stone-50',
		marker: 'text-emerald-600 dark:text-emerald-400'
	};

	const PRESET_GROUP_SIZES = [3, 5, 10] as const;

	const VIEW_MODE_OPTIONS: { id: MurojaahViewMode; label: string }[] = [
		{ id: 'list', label: 'Daftar' },
		{ id: 'kanan-kiri', label: 'Kanan–Kiri' },
		{ id: 'grid', label: 'Grid' },
		{ id: 'mushaf', label: 'Mushaf' },
		{ id: 'acak', label: 'Acak' },
		{ id: 'kemiripan', label: 'Kemiripan Awalan' }
	];

	let { surah, onSelectSurah, onStartLanjutan, onStartSebelum, onBack }: Props = $props();

	let revealedAyahs = $state<Record<number, boolean>>({});
	let customSizeInput = $state('5');

	onMount(() => {
		murojaahPrefsStore.init();
		if (murojaahPrefsStore.state.groupSize !== null) {
			customSizeInput = String(murojaahPrefsStore.state.groupSize);
		}
	});

	const groupSize = $derived(murojaahPrefsStore.state.groupSize);
	const colorfulAyahs = $derived(murojaahPrefsStore.state.colorfulAyahs);
	const hideMode = $derived(murojaahPrefsStore.state.hideMode);
	const viewMode = $derived(murojaahPrefsStore.state.viewMode);
	const shuffleSeed = $derived(murojaahPrefsStore.state.shuffleSeed);

	const activeJuzSurahs = $derived(
		getSurahsByJuz('juzNumber' in surah ? surah.juzNumber : juzStore.activeJuz)
	);
	const showBismillahHeader = $derived(
		surah.number !== 1 &&
			surah.number !== 9 &&
			(!('startAyah' in surah) || surah.startAyah === 1)
	);

	const stat = $derived(progressStore.state.surahStats[surah.number]);
	const prevSurah = $derived(activeJuzSurahs.find((s) => s.number === surah.number - 1));
	const nextSurah = $derived(activeJuzSurahs.find((s) => s.number === surah.number + 1));

	const ayahGroups = $derived.by<AyahGroup[]>(() => {
		if (viewMode === 'kemiripan') {
			return groupAyahsByOpeningSimilarity(surah.ayahs);
		}
		const baseGroups = groupAyahs(surah.ayahs, groupSize);
		if (viewMode === 'acak') {
			return baseGroups.map((group) => ({
				...group,
				ayahs: shuffleAyahs(group.ayahs, shuffleSeed + surah.number * 31 + group.index)
			}));
		}
		return baseGroups;
	});

	const rawSelectedGroup = $derived(
		murojaahPrefsStore.state.selectedGroupBySurah[surah.number] ?? null
	);
	const selectedGroupIndex = $derived(
		rawSelectedGroup !== null && rawSelectedGroup >= 0 && rawSelectedGroup < ayahGroups.length
			? rawSelectedGroup
			: null
	);

	const hasMultipleGroups = $derived(ayahGroups.length > 1);
	const visibleGroups = $derived(
		hasMultipleGroups && selectedGroupIndex !== null
			? ayahGroups.filter((g) => g.index === selectedGroupIndex)
			: ayahGroups
	);

	function getAyahTheme(ayahNumber: number): AyahColorTheme {
		if (!colorfulAyahs) return NEUTRAL_THEME;
		return AYAH_COLOR_THEMES[(ayahNumber - 1) % AYAH_COLOR_THEMES.length];
	}

	function toggleHideMode() {
		murojaahPrefsStore.setHideMode(!hideMode);
		revealedAyahs = {};
	}

	function toggleRevealAyah(ayahNum: number) {
		if (!hideMode) return;
		revealedAyahs = { ...revealedAyahs, [ayahNum]: !revealedAyahs[ayahNum] };
	}

	function setGrouping(size: number | null) {
		murojaahPrefsStore.setGroupSize(size);
		murojaahPrefsStore.setSelectedGroup(surah.number, null);
		if (size !== null) {
			customSizeInput = String(size);
		}
	}

	function handleCustomSizeInput(event: Event) {
		const value = (event.currentTarget as HTMLInputElement).value;
		customSizeInput = value;
		const parsed = Number.parseInt(value, 10);
		if (Number.isFinite(parsed) && parsed >= 1) {
			murojaahPrefsStore.setGroupSize(Math.min(parsed, surah.numberOfAyahs));
			murojaahPrefsStore.setSelectedGroup(surah.number, null);
		}
	}

	function setViewMode(mode: MurojaahViewMode) {
		const changesGroupingStructure = mode === 'kemiripan' || viewMode === 'kemiripan';
		murojaahPrefsStore.setViewMode(mode);
		if (changesGroupingStructure) {
			murojaahPrefsStore.setSelectedGroup(surah.number, null);
		}
	}

	function switchSurah(target: Surah) {
		revealedAyahs = {};
		onSelectSurah(target);
	}
</script>

{#snippet ayahContent(ayah: Ayah)}
	<span
		class="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ring-1 {getAyahTheme(
			ayah.number
		).badge}"
	>
		{ayah.number}
	</span>

	<p
		class="font-quran flex-1 text-right text-2xl transition sm:text-3xl {getAyahTheme(ayah.number)
			.text} {hideMode && !revealedAyahs[ayah.number] ? 'opacity-40 blur-md select-none' : ''}"
		dir="rtl"
	>
		{ayah.text}
		<span class="mx-1.5 inline-block {getAyahTheme(ayah.number).marker}">
			﴿{toArabicDigits(ayah.number)}﴾
		</span>
	</p>
{/snippet}

<div class="mx-auto w-full max-w-4xl space-y-6">
	<!-- Top Action Bar -->
	<div class="flex flex-wrap items-center justify-between gap-3">
		<button
			type="button"
			onclick={onBack}
			class="inline-flex items-center gap-1.5 rounded-xl border border-stone-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-300 dark:hover:bg-emerald-950/60"
		>
			<svg
				class="h-3.5 w-3.5"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2.2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="m15 18-6-6 6-6" />
			</svg>
			<span>Daftar Surat</span>
		</button>

		<div class="flex flex-wrap items-center gap-2">
			<button
				type="button"
				onclick={() => murojaahPrefsStore.setColorfulAyahs(!colorfulAyahs)}
				class="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition {colorfulAyahs
					? 'bg-violet-600 text-white shadow-xs hover:bg-violet-700'
					: 'border border-stone-200/90 bg-white text-stone-700 hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-200'}"
			>
				<svg
					class="h-3.5 w-3.5"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
					<circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
					<circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
					<circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
					<path
						d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"
					/>
				</svg>
				<span>{colorfulAyahs ? 'Warna Ayat: Aktif' : 'Warna Ayat: Polos'}</span>
			</button>

			<button
				type="button"
				onclick={toggleHideMode}
				class="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition {hideMode
					? 'bg-amber-500 text-white shadow-xs hover:bg-amber-600'
					: 'border border-stone-200/90 bg-white text-stone-700 hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-200'}"
			>
				{#if hideMode}
					<svg
						class="h-3.5 w-3.5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
						<circle cx="12" cy="12" r="3" />
					</svg>
					<span>Tampilkan Semua Ayat</span>
				{:else}
					<svg
						class="h-3.5 w-3.5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
						<path
							d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"
						/>
						<path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
						<line x1="2" x2="22" y1="2" y2="22" />
					</svg>
					<span>Mode Uji Hafalan (Samar)</span>
				{/if}
			</button>

			<button
				type="button"
				onclick={() => progressStore.toggleMemorized(surah.number)}
				class="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition {stat?.memorized
					? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
					: 'border border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'}"
			>
				{#if stat?.memorized}
					<svg
						class="h-3.5 w-3.5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<polyline points="20 6 9 17 4 12" />
					</svg>
					<span>Sudah Hafal</span>
				{:else}
					<span>Tandai Sudah Hafal</span>
				{/if}
			</button>
		</div>
	</div>

	<!-- Surah Header Banner -->
	<div
		class="relative overflow-hidden rounded-2xl border border-emerald-900/20 bg-gradient-to-br from-emerald-900 via-emerald-950 to-[#071a14] p-6 text-center text-white shadow-sm sm:p-8"
	>
		<div
			class="mb-2 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-emerald-100"
		>
			<span>Surat ke-{surah.number}</span>
			<span class="text-emerald-300/60">•</span>
			<span>{surah.numberOfAyahs} Ayat</span>
			<span class="text-emerald-300/60">•</span>
			<span>{surah.revelationType}</span>
		</div>
		<h2 class="font-arabic mt-1 text-4xl font-bold sm:text-5xl" dir="rtl">
			{surah.arabicName}
		</h2>
		{#if showBismillahHeader}
			<p class="font-quran mt-4 text-2xl text-emerald-100/95 sm:text-3xl" dir="rtl">
				{BISMILLAH}
			</p>
		{/if}

		<div class="mt-6 flex flex-wrap justify-center gap-2.5">
			<button
				type="button"
				onclick={() => onStartLanjutan(surah)}
				class="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
			>
				<span>Kuis Lanjutan Ayat</span>
				<span>&rarr;</span>
			</button>
			<button
				type="button"
				onclick={() => onStartSebelum(surah)}
				class="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
			>
				<span>&larr;</span>
				<span>Kuis Sebelum Ayat</span>
			</button>
		</div>
	</div>

	<!-- Ayah Grouping & View Mode Controls -->
	<div
		class="space-y-3.5 rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-5 dark:border-emerald-900/70 dark:bg-[#111a16]"
	>
		<!-- View Mode Selector -->
		<div class="flex flex-wrap items-center justify-between gap-2.5">
			<div class="flex flex-wrap items-center gap-1.5">
				<span class="mr-1 text-xs font-semibold text-stone-500 dark:text-stone-400">
					Mode Tampilan:
				</span>
				{#each VIEW_MODE_OPTIONS as opt (opt.id)}
					<button
						type="button"
						onclick={() => setViewMode(opt.id)}
						class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {viewMode === opt.id
							? 'bg-emerald-600 text-white shadow-xs'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 dark:bg-emerald-950/60 dark:text-stone-300 dark:hover:bg-emerald-900/60'}"
					>
						{opt.label}
					</button>
				{/each}
			</div>

			{#if viewMode === 'acak'}
				<button
					type="button"
					onclick={() => murojaahPrefsStore.reshuffle()}
					class="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200"
				>
					<svg
						class="h-3.5 w-3.5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<polyline points="16 3 21 3 21 8" />
						<line x1="4" x2="21" y1="20" y2="3" />
						<polyline points="21 16 21 21 16 21" />
						<line x1="15" x2="21" y1="15" y2="21" />
						<line x1="4" x2="9" y1="4" y2="9" />
					</svg>
					<span>Acak Ulang</span>
				</button>
			{/if}
		</div>

		<!-- Grouping per X Ayahs -->
		{#if viewMode !== 'kemiripan'}
			<div
				class="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3.5 dark:border-emerald-950"
			>
				<div class="flex flex-wrap items-center gap-1.5">
					<span class="mr-1 text-xs font-semibold text-stone-500 dark:text-stone-400">
						Bagi Tampilan:
					</span>
					<button
						type="button"
						onclick={() => setGrouping(null)}
						class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {groupSize === null
							? 'bg-emerald-600 text-white shadow-xs'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 dark:bg-emerald-950/60 dark:text-stone-300 dark:hover:bg-emerald-900/60'}"
					>
						Semua ({surah.numberOfAyahs})
					</button>

					{#each PRESET_GROUP_SIZES as preset (preset)}
						<button
							type="button"
							onclick={() => setGrouping(preset)}
							class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {groupSize === preset
								? 'bg-emerald-600 text-white shadow-xs'
								: 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 dark:bg-emerald-950/60 dark:text-stone-300 dark:hover:bg-emerald-900/60'}"
						>
							Per {preset} Ayat
						</button>
					{/each}
				</div>

				<label
					class="flex items-center gap-2 text-xs font-medium text-stone-600 dark:text-stone-300"
				>
					<span>Custom:</span>
					<input
						type="number"
						min="1"
						max={surah.numberOfAyahs}
						value={customSizeInput}
						oninput={handleCustomSizeInput}
						aria-label="Jumlah ayat per bagian"
						class="w-16 rounded-lg border-stone-200 bg-stone-50 px-2 py-1 text-center text-xs font-semibold text-stone-900 tabular-nums focus:border-emerald-500 focus:ring-emerald-500 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-stone-100"
					/>
					<span>ayat</span>
				</label>
			</div>
		{/if}

		{#if hasMultipleGroups}
			<div
				class="flex flex-wrap items-center gap-1.5 border-t border-stone-100 pt-3.5 dark:border-emerald-950"
			>
				<button
					type="button"
					onclick={() => murojaahPrefsStore.setSelectedGroup(surah.number, null)}
					class="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition {selectedGroupIndex ===
					null
						? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-200 dark:ring-emerald-700'
						: 'bg-stone-50 text-stone-600 hover:bg-stone-100 dark:bg-emerald-950/40 dark:text-stone-400 dark:hover:bg-emerald-900/40'}"
				>
					Semua Bagian ({ayahGroups.length})
				</button>
				{#each ayahGroups as group (group.index)}
					<button
						type="button"
						onclick={() => murojaahPrefsStore.setSelectedGroup(surah.number, group.index)}
						class="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition {selectedGroupIndex ===
						group.index
							? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-200 dark:ring-emerald-700'
							: 'bg-stone-50 text-stone-600 hover:bg-stone-100 dark:bg-emerald-950/40 dark:text-stone-400 dark:hover:bg-emerald-900/40'}"
					>
						{#if group.label}
							{group.label} ({group.ayahs.length})
						{:else}
							Ayat {group.startAyah}–{group.endAyah}
						{/if}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	{#if hideMode}
		<p class="text-center text-xs font-medium text-amber-700 dark:text-amber-300">
			Mode Uji Hafalan aktif — ketuk ayat yang disamarkan untuk mengintip bacaan.
		</p>
	{/if}

	<!-- Ayahs Display (6 View Modes) -->
	<div class="space-y-5">
		{#each visibleGroups as group (group.index)}
			<div
				class="overflow-hidden rounded-2xl border border-stone-200/90 bg-white dark:border-emerald-900/70 dark:bg-[#111a16]"
			>
				{#if hasMultipleGroups || group.label}
					<div
						class="flex items-center justify-between border-b border-stone-100 bg-stone-50/70 px-5 py-3 dark:border-emerald-950 dark:bg-emerald-950/30"
					>
						<span class="text-xs font-bold text-emerald-800 dark:text-emerald-300">
							{#if group.label}
								{group.label}
							{:else}
								Bagian {group.index + 1} • Ayat {group.startAyah}–{group.endAyah}
							{/if}
						</span>
						<span class="text-[11px] font-medium text-stone-500 tabular-nums dark:text-stone-400">
							{group.ayahs.length} ayat
						</span>
					</div>
				{/if}

				{#if viewMode === 'mushaf'}
					<!-- Mushaf Inline Flowing Mode -->
					<div class="p-6 sm:p-8" dir="rtl">
						<p class="font-quran text-justify text-2xl leading-[2.6] sm:text-3xl">
							{#each group.ayahs as ayah (ayah.number)}
								{#if hideMode}
									<button
										type="button"
										onclick={() => toggleRevealAyah(ayah.number)}
										class="mx-0.5 inline cursor-pointer rounded-lg px-1.5 py-0.5 text-right transition {getAyahTheme(
											ayah.number
										).inline} {getAyahTheme(ayah.number).text} {!revealedAyahs[ayah.number]
											? 'opacity-40 blur-md select-none'
											: ''}"
									>
										{ayah.text}
										<span class="mx-1 inline-block {getAyahTheme(ayah.number).marker}">
											﴿{toArabicDigits(ayah.number)}﴾
										</span>
									</button>
								{:else}
									<span
										class="mx-0.5 inline rounded-lg px-1.5 py-0.5 transition {getAyahTheme(
											ayah.number
										).inline} {getAyahTheme(ayah.number).text}"
									>
										{ayah.text}
										<span class="mx-1 inline-block {getAyahTheme(ayah.number).marker}">
											﴿{toArabicDigits(ayah.number)}﴾
										</span>
									</span>
								{/if}
							{/each}
						</p>
					</div>
				{:else if viewMode === 'kanan-kiri' || viewMode === 'grid'}
					<!-- Kanan-Kiri (2-col RTL) or Grid (3-col RTL) -->
					<div
						class="grid gap-3 p-4 sm:p-5 {viewMode === 'kanan-kiri'
							? 'grid-cols-1 md:grid-cols-2'
							: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}"
						dir="rtl"
					>
						{#each group.ayahs as ayah (ayah.number)}
							{#if hideMode}
								<button
									type="button"
									onclick={() => toggleRevealAyah(ayah.number)}
									dir="ltr"
									class="flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl p-4 text-left transition {getAyahTheme(
										ayah.number
									).card}"
								>
									{@render ayahContent(ayah)}
								</button>
							{:else}
								<div
									dir="ltr"
									class="flex items-start justify-between gap-3 rounded-xl p-4 transition {getAyahTheme(
										ayah.number
									).card}"
								>
									{@render ayahContent(ayah)}
								</div>
							{/if}
						{/each}
					</div>
				{:else}
					<!-- Daftar / Acak / Kemiripan Awalan Vertical List -->
					<div class="divide-y divide-stone-100 dark:divide-emerald-950">
						{#each group.ayahs as ayah (ayah.number)}
							{#if hideMode}
								<button
									type="button"
									onclick={() => toggleRevealAyah(ayah.number)}
									class="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left transition sm:p-6 {getAyahTheme(
										ayah.number
									).row}"
								>
									{@render ayahContent(ayah)}
								</button>
							{:else}
								<div
									class="flex items-start justify-between gap-4 p-5 transition sm:p-6 {getAyahTheme(
										ayah.number
									).row}"
								>
									{@render ayahContent(ayah)}
								</div>
							{/if}
						{/each}
					</div>
				{/if}
			</div>
		{/each}
	</div>

	{#if hasMultipleGroups && selectedGroupIndex !== null}
		<div class="flex items-center justify-between gap-3">
			<button
				type="button"
				disabled={selectedGroupIndex === 0}
				onclick={() => {
					if (selectedGroupIndex !== null && selectedGroupIndex > 0) {
						murojaahPrefsStore.setSelectedGroup(surah.number, selectedGroupIndex - 1);
					}
				}}
				class="rounded-xl border border-stone-200/90 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-200"
			>
				&larr; Bagian Sebelumnya
			</button>
			<button
				type="button"
				disabled={selectedGroupIndex >= ayahGroups.length - 1}
				onclick={() => {
					if (selectedGroupIndex !== null && selectedGroupIndex < ayahGroups.length - 1) {
						murojaahPrefsStore.setSelectedGroup(surah.number, selectedGroupIndex + 1);
					}
				}}
				class="rounded-xl border border-stone-200/90 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-200"
			>
				Bagian Berikutnya &rarr;
			</button>
		</div>
	{/if}

	<!-- Prev / Next Surah Navigation -->
	<div class="flex items-center justify-between gap-4 pt-2">
		{#if prevSurah}
			<button
				type="button"
				onclick={() => switchSurah(prevSurah)}
				class="rounded-xl border border-stone-200/90 bg-white px-4 py-3 text-left text-xs font-semibold text-stone-700 transition hover:border-emerald-400 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-200"
			>
				<span class="block text-[10px] text-stone-400">Sebelumnya</span>
				<span class="font-arabic text-base">{prevSurah.arabicName}</span>
			</button>
		{:else}
			<div></div>
		{/if}

		{#if nextSurah}
			<button
				type="button"
				onclick={() => switchSurah(nextSurah)}
				class="rounded-xl border border-stone-200/90 bg-white px-4 py-3 text-right text-xs font-semibold text-stone-700 transition hover:border-emerald-400 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-200"
			>
				<span class="block text-[10px] text-stone-400">Berikutnya</span>
				<span class="font-arabic text-base">{nextSurah.arabicName}</span>
			</button>
		{/if}
	</div>
</div>
