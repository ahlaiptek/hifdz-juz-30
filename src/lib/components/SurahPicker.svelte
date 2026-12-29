<script lang="ts">
	import { JUZ_30_SURAHS, toArabicDigits, type Surah } from '#lib/data/juz30.ts';
	import { progressStore } from '#lib/stores/progress.svelte.ts';

	interface Props {
		title: string;
		subtitle: string;
		onSelect: (surah: Surah) => void;
		onBack: () => void;
	}

	let { title, subtitle, onSelect, onBack }: Props = $props();

	let searchQuery = $state('');
	let filter = $state<'all' | 'memorized' | 'unmemorized'>('all');

	const filteredSurahs = $derived.by(() => {
		const q = searchQuery.trim();
		return JUZ_30_SURAHS.filter((s) => {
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
</script>

<div class="mx-auto w-full max-w-5xl space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div class="space-y-1">
			<button
				type="button"
				onclick={onBack}
				class="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
			>
				<span>&larr;</span>
				<span>Kembali</span>
			</button>
			<h2
				class="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-stone-50"
			>
				{title}
			</h2>
			<p class="text-sm text-stone-600 dark:text-stone-400">{subtitle}</p>
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<button
				type="button"
				onclick={() => (filter = 'all')}
				class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition {filter === 'all'
					? 'bg-emerald-600 text-white shadow-sm'
					: 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-300 dark:ring-emerald-800/60'}"
			>
				Semua (37)
			</button>
			<button
				type="button"
				onclick={() => (filter = 'unmemorized')}
				class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition {filter === 'unmemorized'
					? 'bg-emerald-600 text-white shadow-sm'
					: 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-300 dark:ring-emerald-800/60'}"
			>
				Belum Hafal
			</button>
			<button
				type="button"
				onclick={() => (filter = 'memorized')}
				class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition {filter === 'memorized'
					? 'bg-emerald-600 text-white shadow-sm'
					: 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-300 dark:ring-emerald-800/60'}"
			>
				Sudah Hafal ({progressStore.memorizedCount})
			</button>
		</div>
	</div>

	<div class="relative">
		<input
			type="text"
			bind:value={searchQuery}
			placeholder="Cari nomor surat (78 - 114) atau nama Arab..."
			class="w-full rounded-2xl border-0 bg-white px-4 py-3.5 text-sm text-stone-900 shadow-sm ring-1 ring-stone-200 transition placeholder:text-stone-400 focus:ring-2 focus:ring-emerald-500 dark:bg-emerald-950/50 dark:text-stone-100 dark:ring-emerald-800/60 dark:placeholder:text-stone-500"
		/>
	</div>

	{#if filteredSurahs.length === 0}
		<div
			class="rounded-3xl bg-white p-10 text-center ring-1 ring-stone-200 dark:bg-emerald-950/40 dark:ring-emerald-800/50"
		>
			<p class="text-sm font-medium text-stone-500 dark:text-stone-400">
				Tidak ada surat yang cocok dengan filter saat ini.
			</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{#each filteredSurahs as surah (surah.number)}
				{@const stat = progressStore.state.surahStats[surah.number]}
				{@const accuracy =
					stat && stat.quizAttempts > 0
						? Math.round((stat.quizCorrect / stat.quizAttempts) * 100)
						: null}
				<button
					type="button"
					onclick={() => onSelect(surah)}
					class="group relative flex items-center justify-between gap-3 rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-stone-200/80 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-emerald-400 dark:bg-emerald-950/40 dark:ring-emerald-800/60 dark:hover:ring-emerald-500"
				>
					<div class="flex items-center gap-3.5">
						<div
							class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200/80 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-900/60 dark:text-emerald-300 dark:ring-emerald-700/60"
						>
							{surah.number}
						</div>
						<div class="space-y-1">
							<div class="flex flex-wrap items-center gap-1.5">
								<span
									class="rounded-md px-1.5 py-0.5 text-[11px] font-semibold {surah.revelationType ===
									'Makkiyah'
										? 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
										: 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'}"
								>
									{surah.revelationType}
								</span>
								<span class="text-xs font-medium text-stone-500 dark:text-stone-400">
									{surah.numberOfAyahs} Ayat
								</span>
								{#if accuracy !== null}
									<span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
										• {accuracy}%
									</span>
								{/if}
							</div>
							{#if stat?.memorized}
								<span
									class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400"
								>
									✓ Sudah Hafal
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
