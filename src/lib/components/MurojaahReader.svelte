<script lang="ts">
	import { BISMILLAH, JUZ_30_SURAHS, toArabicDigits, type Surah } from '#lib/data/juz30.ts';
	import { progressStore } from '#lib/stores/progress.svelte.ts';

	interface Props {
		surah: Surah;
		onSelectSurah: (surah: Surah) => void;
		onStartLanjutan: (surah: Surah) => void;
		onStartSebelum: (surah: Surah) => void;
		onBack: () => void;
	}

	let { surah, onSelectSurah, onStartLanjutan, onStartSebelum, onBack }: Props = $props();

	let hideMode = $state(false);
	let revealedAyahs = $state<Record<number, boolean>>({});

	const stat = $derived(progressStore.state.surahStats[surah.number]);
	const prevSurah = $derived(JUZ_30_SURAHS.find((s) => s.number === surah.number - 1));
	const nextSurah = $derived(JUZ_30_SURAHS.find((s) => s.number === surah.number + 1));

	function toggleHideMode() {
		hideMode = !hideMode;
		revealedAyahs = {};
	}

	function toggleRevealAyah(ayahNum: number) {
		if (!hideMode) return;
		revealedAyahs = { ...revealedAyahs, [ayahNum]: !revealedAyahs[ayahNum] };
	}

	function switchSurah(target: Surah) {
		revealedAyahs = {};
		onSelectSurah(target);
	}
</script>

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

	{#if hideMode}
		<p class="text-center text-xs font-medium text-amber-700 dark:text-amber-300">
			Mode Uji Hafalan aktif — ketuk ayat yang disamarkan untuk mengintip bacaan.
		</p>
	{/if}

	<!-- Ayahs List (Arabic Only) -->
	<div
		class="divide-y divide-stone-100 rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/80 dark:divide-emerald-900/50 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
	>
		{#each surah.ayahs as ayah (ayah.number)}
			{#if hideMode}
				<button
					type="button"
					onclick={() => toggleRevealAyah(ayah.number)}
					class="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left transition hover:bg-stone-50 sm:p-6 dark:hover:bg-emerald-900/20"
				>
					<span
						class="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-900/60 dark:text-emerald-300 dark:ring-emerald-700/60"
					>
						{ayah.number}
					</span>

					<p
						class="font-quran flex-1 text-right text-2xl text-stone-900 transition sm:text-3xl dark:text-stone-50 {!revealedAyahs[
							ayah.number
						]
							? 'select-none blur-md opacity-40'
							: ''}"
						dir="rtl"
					>
						{ayah.text}
						<span class="mx-1.5 inline-block text-emerald-600 dark:text-emerald-400">
							﴿{toArabicDigits(ayah.number)}﴾
						</span>
					</p>
				</button>
			{:else}
				<div class="flex items-start justify-between gap-4 p-5 sm:p-6">
					<span
						class="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-900/60 dark:text-emerald-300 dark:ring-emerald-700/60"
					>
						{ayah.number}
					</span>

					<p
						class="font-quran flex-1 text-right text-2xl text-stone-900 transition sm:text-3xl dark:text-stone-50"
						dir="rtl"
					>
						{ayah.text}
						<span class="mx-1.5 inline-block text-emerald-600 dark:text-emerald-400">
							﴿{toArabicDigits(ayah.number)}﴾
						</span>
					</p>
				</div>
			{/if}
		{/each}
	</div>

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
