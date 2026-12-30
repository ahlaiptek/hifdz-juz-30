<script lang="ts">
	import { AVAILABLE_JUZ_LIST, toArabicDigits, type SurahInJuz } from '#lib/data/index.ts';
	import { juzStore } from '#lib/stores/juz.svelte.ts';
	import { progressStore } from '#lib/stores/progress.svelte.ts';

	interface Props {
		title: string;
		subtitle: string;
		onSelect: (surah: SurahInJuz) => void;
		onBack: () => void;
	}

	let { title, subtitle, onSelect, onBack }: Props = $props();

	let searchQuery = $state('');
	let filter = $state<'all' | 'memorized' | 'unmemorized'>('all');

	const juzSurahs = $derived(juzStore.surahs);
	const memorizedInJuz = $derived(progressStore.getMemorizedCountForJuz(juzStore.activeJuz));
	const firstSurahNum = $derived(juzSurahs[0]?.number ?? 1);
	const lastSurahNum = $derived(juzSurahs[juzSurahs.length - 1]?.number ?? 114);

	const filteredSurahs = $derived.by(() => {
		const q = searchQuery.trim();
		return juzSurahs.filter((s) => {
			const stat = progressStore.state.surahStats[s.number];
			if (filter === 'memorized' && !stat?.memorized) return false;
			if (filter === 'unmemorized' && stat?.memorized) return false;
			if (!q) return true;
			return (
				String(s.number).includes(q) ||
				toArabicDigits(s.number).includes(q) ||
				s.arabicName.includes(q)
			);
		});
	});

	function getSurahStat(surahNumber: number) {
		return progressStore.state.surahStats[surahNumber];
	}

	function getSurahAccuracy(surahNumber: number): number | null {
		const stat = getSurahStat(surahNumber);
		if (!stat || stat.quizAttempts <= 0) return null;
		return Math.round((stat.quizCorrect / stat.quizAttempts) * 100);
	}
</script>

<div class="mx-auto w-full max-w-5xl space-y-6">
	<!-- Header & Filter Tabs -->
	<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
		<div class="space-y-1.5">
			<button
				type="button"
				onclick={onBack}
				class="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 transition hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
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
				<span>Kembali</span>
			</button>
			<h2 class="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl dark:text-stone-50">
				{title}
			</h2>
			<p class="text-xs text-stone-500 sm:text-sm dark:text-stone-400">{subtitle}</p>
			<div class="flex flex-wrap items-center gap-1.5 pt-1">
				{#each AVAILABLE_JUZ_LIST as juz (juz.number)}
					<button
						type="button"
						onclick={() => juzStore.setActiveJuz(juz.number)}
						class="rounded-lg px-2.5 py-1 text-xs font-semibold transition {juzStore.activeJuz ===
						juz.number
							? 'bg-emerald-600 text-white shadow-xs'
							: 'border border-stone-200/90 bg-white text-stone-600 hover:border-emerald-300 hover:text-stone-900 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-300'}"
					>
						{juz.title}
					</button>
				{/each}
			</div>
		</div>

		<div
			class="inline-flex self-start rounded-xl border border-stone-200/90 bg-stone-100/80 p-1 dark:border-emerald-900/60 dark:bg-emerald-950/50"
		>
			<button
				type="button"
				onclick={() => (filter = 'all')}
				class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {filter === 'all'
					? 'bg-white text-stone-900 shadow-xs dark:bg-emerald-900/80 dark:text-stone-50'
					: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
			>
				Semua ({juzSurahs.length})
			</button>
			<button
				type="button"
				onclick={() => (filter = 'unmemorized')}
				class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {filter === 'unmemorized'
					? 'bg-white text-stone-900 shadow-xs dark:bg-emerald-900/80 dark:text-stone-50'
					: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
			>
				Belum Hafal
			</button>
			<button
				type="button"
				onclick={() => (filter = 'memorized')}
				class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {filter === 'memorized'
					? 'bg-white text-stone-900 shadow-xs dark:bg-emerald-900/80 dark:text-stone-50'
					: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
			>
				Sudah Hafal ({memorizedInJuz})
			</button>
		</div>
	</div>

	<!-- Search Input -->
	<div class="relative">
		<svg
			class="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-stone-500"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<circle cx="11" cy="11" r="8" />
			<path d="m21 21-4.3-4.3" />
		</svg>
		<input
			type="text"
			bind:value={searchQuery}
			placeholder="Cari nomor surat ({firstSurahNum} - {lastSurahNum}) atau nama Arab..."
			class="w-full rounded-xl border border-stone-200/90 bg-white py-3 pr-10 pl-11 text-sm text-stone-900 transition placeholder:text-stone-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-emerald-500"
		/>
		{#if searchQuery}
			<button
				type="button"
				onclick={() => (searchQuery = '')}
				aria-label="Hapus pencarian"
				class="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-600 dark:hover:bg-emerald-950 dark:hover:text-stone-300"
			>
				<svg
					class="h-4 w-4"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M18 6 6 18" />
					<path d="m6 6 12 12" />
				</svg>
			</button>
		{/if}
	</div>

	<!-- Surah Grid -->
	{#if filteredSurahs.length === 0}
		<div
			class="rounded-2xl border border-stone-200/90 bg-white p-12 text-center dark:border-emerald-900/70 dark:bg-[#111a16]"
		>
			<p class="text-sm font-medium text-stone-500 dark:text-stone-400">
				Tidak ada surat yang cocok dengan filter saat ini.
			</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{#each filteredSurahs as surah (surah.number)}
				<button
					type="button"
					onclick={() => onSelect(surah)}
					class="group relative flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white p-4 text-left transition hover:border-emerald-400 hover:shadow-sm dark:border-emerald-900/70 dark:bg-[#111a16] dark:hover:border-emerald-600"
				>
					<div class="flex items-center gap-3.5">
						<div
							class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-xs font-bold text-stone-700 tabular-nums transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-950 dark:text-emerald-300 dark:group-hover:bg-emerald-600 dark:group-hover:text-white"
						>
							{surah.number}
						</div>
						<div class="space-y-1">
							<div class="flex flex-wrap items-center gap-1.5">
								<span
									class="rounded-md px-1.5 py-0.5 text-[10px] font-semibold {surah.revelationType ===
									'Makkiyah'
										? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/60 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/50'
										: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/60 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800/50'}"
								>
									{surah.revelationType}
								</span>
								<span class="text-xs font-medium text-stone-500 tabular-nums dark:text-stone-400">
									{surah.numberOfAyahs} Ayat
								</span>
								{#if getSurahAccuracy(surah.number) !== null}
									<span
										class="text-xs font-semibold text-emerald-600 tabular-nums dark:text-emerald-400"
									>
										• {getSurahAccuracy(surah.number)}%
									</span>
								{/if}
							</div>
							{#if getSurahStat(surah.number)?.memorized}
								<span
									class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400"
								>
									<svg
										class="h-3 w-3"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="2.5"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										<polyline points="20 6 9 17 4 12" />
									</svg>
									Sudah Hafal
								</span>
							{/if}
						</div>
					</div>

					<div class="text-right">
						<p class="font-arabic text-xl font-bold text-stone-900 dark:text-stone-50" dir="rtl">
							{surah.arabicName}
						</p>
						<p class="font-arabic text-xs text-stone-400 dark:text-stone-500" dir="rtl">
							{toArabicDigits(surah.numberOfAyahs)} آيَة
						</p>
					</div>
				</button>
			{/each}
		</div>
	{/if}
</div>
