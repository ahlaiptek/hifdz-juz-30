<script lang="ts">
	import { resolve } from '$app/paths';
	import { getSurahByNumber } from '#lib/data/juz30.ts';
	import { MODE_LABELS } from '#lib/quiz/modes.ts';
	import { hafalUrutanStore } from '#lib/stores/hafalUrutan.svelte.ts';
	import { melanjutkanAyatStore } from '#lib/stores/melanjutkanAyat.svelte.ts';
	import { progressStore } from '#lib/stores/progress.svelte.ts';

	let confirmReset = $state(false);
	let resetDoneMessage = $state(false);

	const memorizedPercent = $derived(Math.round((progressStore.memorizedCount / 37) * 100));
	const hasAnyData = $derived(
		progressStore.hasAnyData ||
			Object.keys(melanjutkanAyatStore.state.sessionsBySurah).length > 0 ||
			hafalUrutanStore.hasAnyData
	);
</script>

<div class="space-y-6">
	<!-- Compact Hero & Progress Summary -->
	<section
		class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 p-5 text-white shadow-lg sm:p-6"
	>
		<div class="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
			<div class="space-y-1.5">
				<span
					class="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold tracking-wide text-emerald-100 backdrop-blur-sm"
				>
					Surat 78 (النَّبَإِ) — 114 (النَّاسِ) • Tanpa Terjemah
				</span>
				<h2 class="text-xl font-extrabold tracking-tight sm:text-2xl">
					Latih & Murojaah Hafalan Juz 30
				</h2>
			</div>

			<div class="grid grid-cols-3 gap-2 sm:gap-2.5 lg:min-w-[320px]">
				<div class="rounded-2xl bg-white/10 p-3 text-center backdrop-blur-sm">
					<p class="text-[11px] font-medium text-emerald-200">Hafalan</p>
					<p class="mt-0.5 text-lg font-extrabold sm:text-xl">{memorizedPercent}%</p>
				</div>
				<div class="rounded-2xl bg-white/10 p-3 text-center backdrop-blur-sm">
					<p class="text-[11px] font-medium text-emerald-200">Akurasi</p>
					<p class="mt-0.5 text-lg font-extrabold sm:text-xl">
						{progressStore.overallAccuracy}%
					</p>
				</div>
				<div class="rounded-2xl bg-white/10 p-3 text-center backdrop-blur-sm">
					<p class="text-[11px] font-medium text-emerald-200">Streak Terbaik</p>
					<p class="mt-0.5 text-lg font-extrabold sm:text-xl">
						🔥 {progressStore.state.bestAnswerStreak}
					</p>
				</div>
			</div>
		</div>
	</section>

	<!-- Primary Actions: Murojaah, Kuis Melanjutkan Ayat, & Proses Menghafal Urutan Surat -->
	<section class="grid grid-cols-1 gap-3 md:grid-cols-3">
		<a
			href={resolve('/murojaah')}
			class="group flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-amber-50 to-emerald-50 p-4 ring-1 ring-emerald-200/80 transition hover:shadow-md dark:from-emerald-950/70 dark:to-teal-950/70 dark:ring-emerald-800/60"
		>
			<div class="flex items-center gap-3.5">
				<span
					class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm ring-1 ring-stone-200/60 dark:bg-emerald-900/60 dark:ring-emerald-700/50"
				>
					📖
				</span>
				<div>
					<h3 class="text-sm font-extrabold text-stone-900 sm:text-base dark:text-stone-50">
						Murojaah & Baca Mushaf Juz 30
					</h3>
					<p class="text-xs text-stone-600 dark:text-stone-300">
						Baca 37 surat, mode samar, & tandai hafalan
					</p>
				</div>
			</div>
			<span
				class="shrink-0 text-base font-bold text-emerald-700 transition group-hover:translate-x-1 dark:text-emerald-400"
			>
				&rarr;
			</span>
		</a>

		<a
			href={resolve('/kuis/[mode]', { mode: 'melanjutkan-ayat' })}
			class="group flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-300/80 transition hover:shadow-md hover:ring-emerald-500 dark:bg-emerald-950/40 dark:ring-emerald-700/70 dark:hover:ring-emerald-500"
		>
			<div class="flex items-center gap-3.5">
				<span
					class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-2xl dark:bg-emerald-900/60"
				>
					🎙️
				</span>
				<div>
					<div class="flex items-center gap-2">
						<h3 class="text-sm font-extrabold text-stone-900 sm:text-base dark:text-stone-50">
							Kuis Melanjutkan Ayat (Bacakan)
						</h3>
					</div>
					<p class="text-xs text-stone-600 dark:text-stone-400">
						Pilih surat, mulai dari ayat 1 atau ayat x, lalu cek jawaban
					</p>
				</div>
			</div>
			<span
				class="shrink-0 text-base font-bold text-emerald-700 transition group-hover:translate-x-1 dark:text-emerald-400"
			>
				&rarr;
			</span>
		</a>

		<a
			href={resolve('/hafal-urutan')}
			class="group flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-300/80 transition hover:shadow-md hover:ring-amber-500 dark:bg-emerald-950/40 dark:ring-amber-700/60 dark:hover:ring-amber-500"
		>
			<div class="flex items-center gap-3.5">
				<span
					class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-2xl dark:bg-amber-900/50"
				>
					🧭
				</span>
				<div>
					<h3 class="text-sm font-extrabold text-stone-900 sm:text-base dark:text-stone-50">
						Proses Menghafal Urutan Surat
					</h3>
					<p class="text-xs text-stone-600 dark:text-stone-400">
						Hafal bertahap per bagian: lihat samar, sambung, & susun acak
					</p>
				</div>
			</div>
			<span
				class="shrink-0 text-base font-bold text-emerald-700 transition group-hover:translate-x-1 dark:text-emerald-400"
			>
				&rarr;
			</span>
		</a>
	</section>

	<!-- Compact Grouped Quiz Menu -->
	<section class="space-y-2.5">
		<h3 class="text-sm font-extrabold tracking-wide text-stone-700 uppercase dark:text-stone-300">
			Kuis Pilihan Ganda
		</h3>

		<div
			class="divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200/80 dark:divide-emerald-900/60 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
		>
			<a
				href={resolve('/kuis/[mode]', { mode: 'urutan' })}
				class="group flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-emerald-50/50 dark:hover:bg-emerald-900/30"
			>
				<div class="flex items-center gap-3">
					<span class="text-lg">🔢</span>
					<span class="text-sm font-bold text-stone-900 dark:text-stone-50">
						1. Tebak Urutan Surat
					</span>
				</div>
				<div class="flex items-center gap-2.5">
					{#if progressStore.state.modeStats.urutan.bestAccuracy > 0}
						<span
							class="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
						>
							Best: {progressStore.state.modeStats.urutan.bestAccuracy}%
						</span>
					{/if}
					<span
						class="text-sm font-bold text-emerald-600 transition group-hover:translate-x-0.5 dark:text-emerald-400"
					>
						&rarr;
					</span>
				</div>
			</a>

			<a
				href={resolve('/kuis/[mode]', { mode: 'jumlah-ayat' })}
				class="group flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-emerald-50/50 dark:hover:bg-emerald-900/30"
			>
				<div class="flex items-center gap-3">
					<span class="text-lg">📿</span>
					<span class="text-sm font-bold text-stone-900 dark:text-stone-50">
						2. Tebak Jumlah Ayat
					</span>
				</div>
				<div class="flex items-center gap-2.5">
					{#if progressStore.state.modeStats.jumlah_ayat.bestAccuracy > 0}
						<span
							class="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
						>
							Best: {progressStore.state.modeStats.jumlah_ayat.bestAccuracy}%
						</span>
					{/if}
					<span
						class="text-sm font-bold text-emerald-600 transition group-hover:translate-x-0.5 dark:text-emerald-400"
					>
						&rarr;
					</span>
				</div>
			</a>

			<a
				href={resolve('/kuis/[mode]', { mode: 'makkiyah-madaniyah' })}
				class="group flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-emerald-50/50 dark:hover:bg-emerald-900/30"
			>
				<div class="flex items-center gap-3">
					<span class="text-lg">🕌</span>
					<span class="text-sm font-bold text-stone-900 dark:text-stone-50">
						3. Tebak Makkiyah / Madaniyah
					</span>
				</div>
				<div class="flex items-center gap-2.5">
					{#if progressStore.state.modeStats.makkiyah_madaniyah.bestAccuracy > 0}
						<span
							class="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
						>
							Best: {progressStore.state.modeStats.makkiyah_madaniyah.bestAccuracy}%
						</span>
					{/if}
					<span
						class="text-sm font-bold text-emerald-600 transition group-hover:translate-x-0.5 dark:text-emerald-400"
					>
						&rarr;
					</span>
				</div>
			</a>

			<a
				href={resolve('/kuis/[mode]', { mode: 'lanjutan-ayat' })}
				class="group flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-emerald-50/50 dark:hover:bg-emerald-900/30"
			>
				<div class="flex items-center gap-3">
					<span class="text-lg">⏭️</span>
					<span class="text-sm font-bold text-stone-900 dark:text-stone-50">
						4. Tebak Lanjutan Ayat x di Surat x
					</span>
				</div>
				<div class="flex items-center gap-2.5">
					<span
						class="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600 dark:bg-emerald-900/50 dark:text-stone-300"
					>
						Pilih Surat
					</span>
					<span
						class="text-sm font-bold text-emerald-600 transition group-hover:translate-x-0.5 dark:text-emerald-400"
					>
						&rarr;
					</span>
				</div>
			</a>

			<a
				href={resolve('/kuis/[mode]', { mode: 'sebelum-ayat' })}
				class="group flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-emerald-50/50 dark:hover:bg-emerald-900/30"
			>
				<div class="flex items-center gap-3">
					<span class="text-lg">⏮️</span>
					<span class="text-sm font-bold text-stone-900 dark:text-stone-50">
						5. Tebak Sebelum Ayat x di Surat x
					</span>
				</div>
				<div class="flex items-center gap-2.5">
					<span
						class="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600 dark:bg-emerald-900/50 dark:text-stone-300"
					>
						Pilih Surat
					</span>
					<span
						class="text-sm font-bold text-emerald-600 transition group-hover:translate-x-0.5 dark:text-emerald-400"
					>
						&rarr;
					</span>
				</div>
			</a>
		</div>
	</section>

	<!-- Recent Activity & Reset All Data -->
	<section
		class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200/80 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
	>
		<div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
			<div>
				<h3 class="text-sm font-extrabold text-stone-900 dark:text-stone-50">
					Data & Riwayat Latihan
				</h3>
				<p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
					Tersimpan di localStorage browser • {progressStore.state.totalXp} XP •
					{progressStore.memorizedCount}/37 surat hafal • {progressStore.state.totalAnswered} soal terjawab
				</p>
			</div>

			{#if !confirmReset}
				<button
					type="button"
					disabled={!hasAnyData}
					onclick={() => {
						confirmReset = true;
						resetDoneMessage = false;
					}}
					class="shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition {hasAnyData
						? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800/60 dark:hover:bg-rose-900/60'
						: 'cursor-not-allowed bg-stone-100 text-stone-400 dark:bg-emerald-950/30 dark:text-stone-600'}"
				>
					🗑️ Reset Semua Data
				</button>
			{:else}
				<div class="flex flex-wrap items-center gap-2">
					<span class="text-xs font-medium text-rose-600 dark:text-rose-400">
						Hapus semua progres, XP & hafalan?
					</span>
					<button
						type="button"
						onclick={() => {
							progressStore.resetProgress();
							melanjutkanAyatStore.resetAll();
							hafalUrutanStore.resetAll();
							confirmReset = false;
							resetDoneMessage = true;
						}}
						class="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700"
					>
						Ya, Reset Semua
					</button>
					<button
						type="button"
						onclick={() => (confirmReset = false)}
						class="rounded-xl bg-stone-200 px-3 py-1.5 text-xs font-bold text-stone-700 transition hover:bg-stone-300 dark:bg-emerald-900/60 dark:text-stone-200"
					>
						Batal
					</button>
				</div>
			{/if}
		</div>

		{#if resetDoneMessage}
			<div
				class="mt-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:ring-emerald-700/60"
			>
				✓ Semua data progres, XP, streak, dan status hafalan telah direset.
			</div>
		{/if}

		{#if progressStore.state.recentSessions.length > 0}
			<div class="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
				{#each progressStore.state.recentSessions.slice(0, 6) as session (session.id)}
					<div
						class="flex items-center justify-between rounded-xl bg-stone-50 px-3.5 py-2.5 dark:bg-emerald-900/30"
					>
						<div>
							<p class="text-xs font-bold text-stone-800 dark:text-stone-100">
								{MODE_LABELS[session.mode]}
							</p>
							{#if session.surahNumber}
								<p class="font-arabic text-sm text-emerald-700 dark:text-emerald-400">
									{getSurahByNumber(session.surahNumber)?.arabicName}
								</p>
							{/if}
						</div>
						<span
							class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-800/70 dark:text-emerald-200"
						>
							{session.score}/{session.total}
						</span>
					</div>
				{/each}
			</div>
		{/if}
	</section>
</div>
