<script lang="ts">
	import {
		BISMILLAH,
		JUZ_30_SURAHS,
		toArabicDigits,
		type Ayah,
		type Surah
	} from '#lib/data/juz30.ts';
	import { groupAyahs } from '#lib/murojaah/grouping.ts';
	import { progressStore } from '#lib/stores/progress.svelte.ts';

	interface Props {
		surah: Surah;
		onSelectSurah: (surah: Surah) => void;
		onStartLanjutan: (surah: Surah) => void;
		onStartSebelum: (surah: Surah) => void;
		onBack: () => void;
	}

	interface AyahColorTheme {
		row: string;
		badge: string;
		text: string;
		marker: string;
	}

	const AYAH_COLOR_THEMES: AyahColorTheme[] = [
		{
			row: 'bg-emerald-50/60 border-r-4 border-emerald-500 hover:bg-emerald-50 dark:bg-emerald-950/35 dark:border-emerald-400 dark:hover:bg-emerald-900/30',
			badge:
				'bg-emerald-100 text-emerald-800 ring-emerald-300 dark:bg-emerald-900/70 dark:text-emerald-200 dark:ring-emerald-700',
			text: 'text-emerald-950 dark:text-emerald-100',
			marker: 'text-emerald-600 dark:text-emerald-400'
		},
		{
			row: 'bg-sky-50/60 border-r-4 border-sky-500 hover:bg-sky-50 dark:bg-sky-950/35 dark:border-sky-400 dark:hover:bg-sky-900/30',
			badge:
				'bg-sky-100 text-sky-800 ring-sky-300 dark:bg-sky-900/70 dark:text-sky-200 dark:ring-sky-700',
			text: 'text-sky-950 dark:text-sky-100',
			marker: 'text-sky-600 dark:text-sky-400'
		},
		{
			row: 'bg-amber-50/60 border-r-4 border-amber-500 hover:bg-amber-50 dark:bg-amber-950/35 dark:border-amber-400 dark:hover:bg-amber-900/30',
			badge:
				'bg-amber-100 text-amber-800 ring-amber-300 dark:bg-amber-900/70 dark:text-amber-200 dark:ring-amber-700',
			text: 'text-amber-950 dark:text-amber-100',
			marker: 'text-amber-600 dark:text-amber-400'
		},
		{
			row: 'bg-rose-50/60 border-r-4 border-rose-500 hover:bg-rose-50 dark:bg-rose-950/35 dark:border-rose-400 dark:hover:bg-rose-900/30',
			badge:
				'bg-rose-100 text-rose-800 ring-rose-300 dark:bg-rose-900/70 dark:text-rose-200 dark:ring-rose-700',
			text: 'text-rose-950 dark:text-rose-100',
			marker: 'text-rose-600 dark:text-rose-400'
		},
		{
			row: 'bg-violet-50/60 border-r-4 border-violet-500 hover:bg-violet-50 dark:bg-violet-950/35 dark:border-violet-400 dark:hover:bg-violet-900/30',
			badge:
				'bg-violet-100 text-violet-800 ring-violet-300 dark:bg-violet-900/70 dark:text-violet-200 dark:ring-violet-700',
			text: 'text-violet-950 dark:text-violet-100',
			marker: 'text-violet-600 dark:text-violet-400'
		},
		{
			row: 'bg-teal-50/60 border-r-4 border-teal-500 hover:bg-teal-50 dark:bg-teal-950/35 dark:border-teal-400 dark:hover:bg-teal-900/30',
			badge:
				'bg-teal-100 text-teal-800 ring-teal-300 dark:bg-teal-900/70 dark:text-teal-200 dark:ring-teal-700',
			text: 'text-teal-950 dark:text-teal-100',
			marker: 'text-teal-600 dark:text-teal-400'
		},
		{
			row: 'bg-indigo-50/60 border-r-4 border-indigo-500 hover:bg-indigo-50 dark:bg-indigo-950/35 dark:border-indigo-400 dark:hover:bg-indigo-900/30',
			badge:
				'bg-indigo-100 text-indigo-800 ring-indigo-300 dark:bg-indigo-900/70 dark:text-indigo-200 dark:ring-indigo-700',
			text: 'text-indigo-950 dark:text-indigo-100',
			marker: 'text-indigo-600 dark:text-indigo-400'
		},
		{
			row: 'bg-orange-50/60 border-r-4 border-orange-500 hover:bg-orange-50 dark:bg-orange-950/35 dark:border-orange-400 dark:hover:bg-orange-900/30',
			badge:
				'bg-orange-100 text-orange-800 ring-orange-300 dark:bg-orange-900/70 dark:text-orange-200 dark:ring-orange-700',
			text: 'text-orange-950 dark:text-orange-100',
			marker: 'text-orange-600 dark:text-orange-400'
		},
		{
			row: 'bg-cyan-50/60 border-r-4 border-cyan-500 hover:bg-cyan-50 dark:bg-cyan-950/35 dark:border-cyan-400 dark:hover:bg-cyan-900/30',
			badge:
				'bg-cyan-100 text-cyan-800 ring-cyan-300 dark:bg-cyan-900/70 dark:text-cyan-200 dark:ring-cyan-700',
			text: 'text-cyan-950 dark:text-cyan-100',
			marker: 'text-cyan-600 dark:text-cyan-400'
		},
		{
			row: 'bg-fuchsia-50/60 border-r-4 border-fuchsia-500 hover:bg-fuchsia-50 dark:bg-fuchsia-950/35 dark:border-fuchsia-400 dark:hover:bg-fuchsia-900/30',
			badge:
				'bg-fuchsia-100 text-fuchsia-800 ring-fuchsia-300 dark:bg-fuchsia-900/70 dark:text-fuchsia-200 dark:ring-fuchsia-700',
			text: 'text-fuchsia-950 dark:text-fuchsia-100',
			marker: 'text-fuchsia-600 dark:text-fuchsia-400'
		}
	];

	const NEUTRAL_THEME: AyahColorTheme = {
		row: 'hover:bg-stone-50 dark:hover:bg-emerald-900/20',
		badge:
			'bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-900/60 dark:text-emerald-300 dark:ring-emerald-700/60',
		text: 'text-stone-900 dark:text-stone-50',
		marker: 'text-emerald-600 dark:text-emerald-400'
	};

	const PRESET_GROUP_SIZES = [3, 5, 10] as const;

	let { surah, onSelectSurah, onStartLanjutan, onStartSebelum, onBack }: Props = $props();

	let hideMode = $state(false);
	let revealedAyahs = $state<Record<number, boolean>>({});
	let groupSize = $state<number | null>(null);
	let customSizeInput = $state('5');
	let selectedGroupIndex = $state<number | null>(null);
	let colorfulAyahs = $state(true);

	const stat = $derived(progressStore.state.surahStats[surah.number]);
	const prevSurah = $derived(JUZ_30_SURAHS.find((s) => s.number === surah.number - 1));
	const nextSurah = $derived(JUZ_30_SURAHS.find((s) => s.number === surah.number + 1));

	const ayahGroups = $derived(groupAyahs(surah.ayahs, groupSize));
	const isGrouped = $derived(groupSize !== null && groupSize > 0 && ayahGroups.length > 1);
	const visibleGroups = $derived(
		isGrouped && selectedGroupIndex !== null
			? ayahGroups.filter((g) => g.index === selectedGroupIndex)
			: ayahGroups
	);

	function getAyahTheme(ayahNumber: number): AyahColorTheme {
		if (!colorfulAyahs) return NEUTRAL_THEME;
		return AYAH_COLOR_THEMES[(ayahNumber - 1) % AYAH_COLOR_THEMES.length];
	}

	function toggleHideMode() {
		hideMode = !hideMode;
		revealedAyahs = {};
	}

	function toggleRevealAyah(ayahNum: number) {
		if (!hideMode) return;
		revealedAyahs = { ...revealedAyahs, [ayahNum]: !revealedAyahs[ayahNum] };
	}

	function setGrouping(size: number | null) {
		groupSize = size;
		selectedGroupIndex = null;
		if (size !== null) {
			customSizeInput = String(size);
		}
	}

	function handleCustomSizeInput(event: Event) {
		const value = (event.currentTarget as HTMLInputElement).value;
		customSizeInput = value;
		const parsed = Number.parseInt(value, 10);
		if (Number.isFinite(parsed) && parsed >= 1) {
			groupSize = Math.min(parsed, surah.numberOfAyahs);
			selectedGroupIndex = null;
		}
	}

	function switchSurah(target: Surah) {
		revealedAyahs = {};
		selectedGroupIndex = null;
		onSelectSurah(target);
	}
</script>

{#snippet ayahContent(ayah: Ayah)}
	<span
		class="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 {getAyahTheme(
			ayah.number
		).badge}"
	>
		{ayah.number}
	</span>

	<p
		class="font-quran flex-1 text-right text-2xl transition sm:text-3xl {getAyahTheme(ayah.number)
			.text} {hideMode && !revealedAyahs[ayah.number] ? 'select-none blur-md opacity-40' : ''}"
		dir="rtl"
	>
		{ayah.text}
		<span class="mx-1.5 inline-block {getAyahTheme(ayah.number).marker}">
			﴿{toArabicDigits(ayah.number)}﴾
		</span>
	</p>
{/snippet}

<div class="mx-auto w-full max-w-4xl space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<button
			type="button"
			onclick={onBack}
			class="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
		>
			<span>&larr;</span>
			<span>Daftar Surat</span>
		</button>

		<div class="flex flex-wrap items-center gap-2">
			<button
				type="button"
				onclick={() => (colorfulAyahs = !colorfulAyahs)}
				class="rounded-xl px-3.5 py-2 text-xs font-bold transition {colorfulAyahs
					? 'bg-violet-600 text-white shadow-sm hover:bg-violet-700'
					: 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-200 dark:ring-emerald-800'}"
			>
				{colorfulAyahs ? '🎨 Warna Ayat: Aktif' : '🎨 Warna Ayat: Polos'}
			</button>

			<button
				type="button"
				onclick={toggleHideMode}
				class="rounded-xl px-3.5 py-2 text-xs font-bold transition {hideMode
					? 'bg-amber-500 text-white shadow-sm hover:bg-amber-600'
					: 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-200 dark:ring-emerald-800'}"
			>
				{hideMode ? '👁 Tampilkan Semua Ayat' : '🙈 Mode Uji Hafalan (Samar)'}
			</button>

			<button
				type="button"
				onclick={() => progressStore.toggleMemorized(surah.number)}
				class="rounded-xl px-3.5 py-2 text-xs font-bold transition {stat?.memorized
					? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
					: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-900/50 dark:text-emerald-300 dark:ring-emerald-700'}"
			>
				{stat?.memorized ? '✓ Sudah Hafal' : 'Tandai Sudah Hafal'}
			</button>
		</div>
	</div>

	<!-- Surah Header Banner -->
	<div
		class="rounded-3xl bg-gradient-to-br from-emerald-800 to-emerald-950 p-6 text-center text-white shadow-lg sm:p-8"
	>
		<div class="mb-2 flex items-center justify-center gap-2 text-xs font-semibold text-emerald-200">
			<span>Surat ke-{surah.number}</span>
			<span>•</span>
			<span>{surah.numberOfAyahs} Ayat</span>
			<span>•</span>
			<span>{surah.revelationType}</span>
		</div>
		<h2 class="font-arabic text-4xl font-bold sm:text-5xl" dir="rtl">
			{surah.arabicName}
		</h2>
		<p class="font-quran mt-4 text-2xl text-emerald-100 sm:text-3xl" dir="rtl">
			{BISMILLAH}
		</p>

		<div class="mt-6 flex flex-wrap justify-center gap-2.5">
			<button
				type="button"
				onclick={() => onStartLanjutan(surah)}
				class="rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
			>
				Kuis Lanjutan Ayat &rarr;
			</button>
			<button
				type="button"
				onclick={() => onStartSebelum(surah)}
				class="rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
			>
				&larr; Kuis Sebelum Ayat
			</button>
		</div>
	</div>

	<!-- Ayah Grouping Controls -->
	<div
		class="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200/80 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
	>
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div class="flex flex-wrap items-center gap-2">
				<span class="text-xs font-bold text-stone-600 dark:text-stone-300">
					Bagi Tampilan:
				</span>
				<button
					type="button"
					onclick={() => setGrouping(null)}
					class="rounded-lg px-3 py-1.5 text-xs font-bold transition {groupSize === null
						? 'bg-emerald-600 text-white shadow-sm'
						: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-200 dark:hover:bg-emerald-900'}"
				>
					Semua ({surah.numberOfAyahs})
				</button>

				{#each PRESET_GROUP_SIZES as preset (preset)}
					<button
						type="button"
						onclick={() => setGrouping(preset)}
						class="rounded-lg px-3 py-1.5 text-xs font-bold transition {groupSize === preset
							? 'bg-emerald-600 text-white shadow-sm'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-200 dark:hover:bg-emerald-900'}"
					>
						Per {preset} Ayat
					</button>
				{/each}
			</div>

			<label class="flex items-center gap-2 text-xs font-semibold text-stone-600 dark:text-stone-300">
				<span>Custom:</span>
				<input
					type="number"
					min="1"
					max={surah.numberOfAyahs}
					value={customSizeInput}
					oninput={handleCustomSizeInput}
					aria-label="Jumlah ayat per bagian"
					class="w-16 rounded-lg border-stone-300 bg-stone-50 px-2 py-1 text-center text-xs font-bold text-stone-900 focus:border-emerald-500 focus:ring-emerald-500 dark:border-emerald-700 dark:bg-emerald-900/60 dark:text-stone-100"
				/>
				<span>ayat</span>
			</label>
		</div>

		{#if isGrouped}
			<div class="mt-3 flex flex-wrap items-center gap-1.5 border-t border-stone-100 pt-3 dark:border-emerald-900/50">
				<button
					type="button"
					onclick={() => (selectedGroupIndex = null)}
					class="rounded-lg px-2.5 py-1 text-[11px] font-bold transition {selectedGroupIndex ===
					null
						? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-800/70 dark:text-emerald-100 dark:ring-emerald-600'
						: 'bg-stone-50 text-stone-600 hover:bg-stone-100 dark:bg-emerald-950/50 dark:text-stone-300 dark:hover:bg-emerald-900/40'}"
				>
					Semua Bagian ({ayahGroups.length})
				</button>
				{#each ayahGroups as group (group.index)}
					<button
						type="button"
						onclick={() => (selectedGroupIndex = group.index)}
						class="rounded-lg px-2.5 py-1 text-[11px] font-bold transition {selectedGroupIndex ===
						group.index
							? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-800/70 dark:text-emerald-100 dark:ring-emerald-600'
							: 'bg-stone-50 text-stone-600 hover:bg-stone-100 dark:bg-emerald-950/50 dark:text-stone-300 dark:hover:bg-emerald-900/40'}"
					>
						Ayat {group.startAyah}–{group.endAyah}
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

	<!-- Ayahs List (Grouped or Full) -->
	<div class="space-y-5">
		{#each visibleGroups as group (group.index)}
			<div
				class="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/80 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
			>
				{#if isGrouped}
					<div
						class="flex items-center justify-between border-b border-stone-100 bg-stone-50/80 px-5 py-3 dark:border-emerald-900/50 dark:bg-emerald-900/30"
					>
						<span class="text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
							Bagian {group.index + 1} • Ayat {group.startAyah}–{group.endAyah}
						</span>
						<span class="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
							{group.ayahs.length} ayat
						</span>
					</div>
				{/if}

				<div class="divide-y divide-stone-100 dark:divide-emerald-900/50">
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
			</div>
		{/each}
	</div>

	{#if isGrouped && selectedGroupIndex !== null}
		<div class="flex items-center justify-between gap-3">
			<button
				type="button"
				disabled={selectedGroupIndex === 0}
				onclick={() => {
					if (selectedGroupIndex !== null && selectedGroupIndex > 0) {
						selectedGroupIndex -= 1;
					}
				}}
				class="rounded-xl bg-white px-4 py-2 text-xs font-bold text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-950/50 dark:text-stone-200 dark:ring-emerald-800"
			>
				&larr; Bagian Sebelumnya
			</button>
			<button
				type="button"
				disabled={selectedGroupIndex >= ayahGroups.length - 1}
				onclick={() => {
					if (selectedGroupIndex !== null && selectedGroupIndex < ayahGroups.length - 1) {
						selectedGroupIndex += 1;
					}
				}}
				class="rounded-xl bg-white px-4 py-2 text-xs font-bold text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-950/50 dark:text-stone-200 dark:ring-emerald-800"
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
				class="rounded-2xl bg-white px-4 py-3 text-left text-xs font-bold text-stone-700 shadow-sm ring-1 ring-stone-200 transition hover:ring-emerald-400 dark:bg-emerald-950/50 dark:text-stone-200 dark:ring-emerald-800"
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
				class="rounded-2xl bg-white px-4 py-3 text-right text-xs font-bold text-stone-700 shadow-sm ring-1 ring-stone-200 transition hover:ring-emerald-400 dark:bg-emerald-950/50 dark:text-stone-200 dark:ring-emerald-800"
			>
				<span class="block text-[10px] text-stone-400">Berikutnya</span>
				<span class="font-arabic text-base">{nextSurah.arabicName}</span>
			</button>
		{/if}
	</div>
</div>
