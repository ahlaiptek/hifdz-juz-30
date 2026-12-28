<script lang="ts">
	import { resolve } from '$app/paths';
	import { getSurahByNumber } from '#lib/data/juz30.ts';
	import { MODE_LABELS } from '#lib/quiz/modes.ts';
	import { progressStore } from '#lib/stores/progress.svelte.ts';

	let confirmReset = $state(false);

	const memorizedPercent = $derived(Math.round((progressStore.memorizedCount / 37) * 100));
</script>

<div class="space-y-8">
	<!-- Hero & Progress Summary -->
	<section
		class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 p-6 text-white shadow-xl sm:p-8"
	>
		<div class="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
			<div class="max-w-xl space-y-2.5">
				<span
					class="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide text-emerald-100 backdrop-blur-sm"
				>
					Surat 78 (النَّبَإِ) — 114 (النَّاسِ) • Tanpa Terjemah
				</span>
				<h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">
					Latih & Murojaah Hafalan Juz 30
				</h2>
				<p class="text-sm leading-relaxed text-emerald-100/90">
					Pilih mode kuis untuk menguji urutan surat, jumlah ayat, golongan Makkiyah/Madaniyah,
					atau sambung ayat per surat. Semua progres tersimpan otomatis di perangkatmu.
				</p>
			</div>

			<div class="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[340px]">
				<div class="rounded-2xl bg-white/10 p-3.5 text-center backdrop-blur-sm">
					<p class="text-[11px] font-medium text-emerald-200">Hafalan</p>
					<p class="mt-1 text-xl font-extrabold sm:text-2xl">{memorizedPercent}%</p>
				</div>
				<div class="rounded-2xl bg-white/10 p-3.5 text-center backdrop-blur-sm">
					<p class="text-[11px] font-medium text-emerald-200">Akurasi</p>
					<p class="mt-1 text-xl font-extrabold sm:text-2xl">
						{progressStore.overallAccuracy}%
					</p>
				</div>
				<div class="rounded-2xl bg-white/10 p-3.5 text-center backdrop-blur-sm">
					<p class="text-[11px] font-medium text-emerald-200">Streak Terbaik</p>
					<p class="mt-1 text-xl font-extrabold sm:text-2xl">
						🔥 {progressStore.state.bestAnswerStreak}
					</p>
				</div>
			</div>
		</div>
	</section>

	<!-- Section 1: Kuis Umum Juz 30 -->
	<section class="space-y-4">
		<div class="flex items-center justify-between">
			<div>
				<h3 class="text-lg font-extrabold text-stone-900 sm:text-xl dark:text-stone-50">
					Kuis Pengetahuan Surat Juz 30
				</h3>
				<p class="text-xs text-stone-500 sm:text-sm dark:text-stone-400">
					Langsung mulai 10 soal acak dari seluruh Juz 30
				</p>
			</div>
		</div>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
			<!-- Mode 1: Urutan Surat -->
			<a
				href={resolve('/kuis/[mode]', { mode: 'urutan' })}
				class="group flex flex-col justify-between rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-stone-200/80 transition hover:-translate-y-1 hover:shadow-md hover:ring-emerald-400 dark:bg-emerald-950/40 dark:ring-emerald-800/60 dark:hover:ring-emerald-500"
			>
				<div>
					<div class="flex items-center justify-between">
						<span
							class="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl dark:bg-emerald-900/60"
						>
							🔢
						</span>
						{#if progressStore.state.modeStats.urutan.bestAccuracy > 0}
							<span
								class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
							>
								Best: {progressStore.state.modeStats.urutan.bestAccuracy}%
							</span>
						{/if}
					</div>
					<h4 class="mt-4 text-lg font-bold text-stone-900 dark:text-stone-50">
						1. Tebak Urutan Surat
					</h4>
					<p class="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
						Tebak surat sebelum, sesudah, dan nomor urut surat dari 78 hingga 114.
					</p>
				</div>
				<div
					class="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 transition group-hover:translate-x-1 dark:text-emerald-400"
				>
					<span>Mulai Kuis</span>
					<span>&rarr;</span>
				</div>
			</a>

			<!-- Mode 2: Jumlah Ayat -->
			<a
				href={resolve('/kuis/[mode]', { mode: 'jumlah-ayat' })}
				class="group flex flex-col justify-between rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-stone-200/80 transition hover:-translate-y-1 hover:shadow-md hover:ring-emerald-400 dark:bg-emerald-950/40 dark:ring-emerald-800/60 dark:hover:ring-emerald-500"
			>
				<div>
					<div class="flex items-center justify-between">
						<span
							class="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl dark:bg-amber-900/50"
						>
							📿
						</span>
						{#if progressStore.state.modeStats.jumlah_ayat.bestAccuracy > 0}
							<span
								class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
							>
								Best: {progressStore.state.modeStats.jumlah_ayat.bestAccuracy}%
							</span>
						{/if}
					</div>
					<h4 class="mt-4 text-lg font-bold text-stone-900 dark:text-stone-50">
						2. Tebak Jumlah Ayat
					</h4>
					<p class="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
						Uji ingatanmu tentang jumlah ayat pada setiap surat di Juz 'Amma.
					</p>
				</div>
				<div
					class="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 transition group-hover:translate-x-1 dark:text-emerald-400"
				>
					<span>Mulai Kuis</span>
					<span>&rarr;</span>
				</div>
			</a>

			<!-- Mode 3: Makkiyah / Madaniyah -->
			<a
				href={resolve('/kuis/[mode]', { mode: 'makkiyah-madaniyah' })}
				class="group flex flex-col justify-between rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-stone-200/80 transition hover:-translate-y-1 hover:shadow-md hover:ring-emerald-400 dark:bg-emerald-950/40 dark:ring-emerald-800/60 dark:hover:ring-emerald-500"
			>
				<div>
					<div class="flex items-center justify-between">
						<span
							class="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-2xl dark:bg-sky-900/50"
						>
							🕌
						</span>
						{#if progressStore.state.modeStats.makkiyah_madaniyah.bestAccuracy > 0}
							<span
								class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
							>
								Best: {progressStore.state.modeStats.makkiyah_madaniyah.bestAccuracy}%
							</span>
						{/if}
					</div>
					<h4 class="mt-4 text-lg font-bold text-stone-900 dark:text-stone-50">
						3. Tebak Makkiyah / Madaniyah
					</h4>
					<p class="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
						Bedakan surat-surat yang turun di Makkah (Makkiyah) dan Madinah (Madaniyah).
					</p>
				</div>
				<div
					class="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 transition group-hover:translate-x-1 dark:text-emerald-400"
				>
					<span>Mulai Kuis</span>
					<span>&rarr;</span>
				</div>
			</a>
		</div>
	</section>

	<!-- Section 2: Kuis Per Surat (Pilih Surat Dulu) -->
	<section class="space-y-4">
		<div>
			<h3 class="text-lg font-extrabold text-stone-900 sm:text-xl dark:text-stone-50">
				Kuis Sambung Ayat (Pilih Surat Dulu)
			</h3>
			<p class="text-xs text-stone-500 sm:text-sm dark:text-stone-400">
				Pilih surat tertentu (78–114) untuk menguji hafalan lanjutan & ayat sebelumnya
			</p>
		</div>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<!-- Mode 4: Lanjutan Ayat -->
			<a
				href={resolve('/kuis/[mode]', { mode: 'lanjutan-ayat' })}
				class="group flex items-center justify-between gap-4 rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-stone-200/80 transition hover:-translate-y-1 hover:shadow-md hover:ring-emerald-400 dark:bg-emerald-950/40 dark:ring-emerald-800/60 dark:hover:ring-emerald-500"
			>
				<div class="space-y-2">
					<div class="flex items-center gap-2.5">
						<span
							class="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-xl dark:bg-emerald-900/60"
						>
							⏭️
						</span>
						<span
							class="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-stone-600 dark:bg-emerald-900/50 dark:text-stone-300"
						>
							Pilih Surat
						</span>
					</div>
					<h4 class="text-lg font-bold text-stone-900 dark:text-stone-50">
						4. Tebak Lanjutan Ayat x di Surat x
					</h4>
					<p class="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
						Diberikan satu ayat dalam surat pilihanmu, pilih ayat selanjutnya dengan tepat.
					</p>
				</div>
				<span
					class="shrink-0 text-xl font-bold text-emerald-600 transition group-hover:translate-x-1 dark:text-emerald-400"
				>
					&rarr;
				</span>
			</a>

			<!-- Mode 5: Sebelum Ayat -->
			<a
				href={resolve('/kuis/[mode]', { mode: 'sebelum-ayat' })}
				class="group flex items-center justify-between gap-4 rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-stone-200/80 transition hover:-translate-y-1 hover:shadow-md hover:ring-emerald-400 dark:bg-emerald-950/40 dark:ring-emerald-800/60 dark:hover:ring-emerald-500"
			>
				<div class="space-y-2">
					<div class="flex items-center gap-2.5">
						<span
							class="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-100 text-xl dark:bg-teal-900/60"
						>
							⏮️
						</span>
						<span
							class="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-stone-600 dark:bg-emerald-900/50 dark:text-stone-300"
						>
							Pilih Surat
						</span>
					</div>
					<h4 class="text-lg font-bold text-stone-900 dark:text-stone-50">
						5. Tebak Sebelum Ayat x di Surat x
					</h4>
					<p class="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
						Tantangan lebih tinggi: tebak ayat sebelum ayat yang ditampilkan!
					</p>
				</div>
				<span
					class="shrink-0 text-xl font-bold text-emerald-600 transition group-hover:translate-x-1 dark:text-emerald-400"
				>
					&rarr;
				</span>
			</a>
		</div>
	</section>

	<!-- Section 3: Murojaah / Baca Juz 30 -->
	<section>
		<a
			href={resolve('/murojaah')}
			class="group flex w-full flex-col items-start justify-between gap-4 rounded-3xl bg-gradient-to-r from-amber-50 to-emerald-50 p-6 text-left ring-1 ring-emerald-200/80 transition hover:shadow-md sm:flex-row sm:items-center dark:from-emerald-950/70 dark:to-teal-950/70 dark:ring-emerald-800/60"
		>
			<div class="flex items-center gap-4">
				<span
					class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm ring-1 ring-stone-200/60 dark:bg-emerald-900/60 dark:ring-emerald-700/50"
				>
					📖
				</span>
				<div>
					<h4 class="text-lg font-extrabold text-stone-900 dark:text-stone-50">
						Murojaah & Baca Mushaf Juz 30
					</h4>
					<p class="mt-0.5 text-xs text-stone-600 sm:text-sm dark:text-stone-300">
						Baca semua 37 surat (Arab saja), aktifkan mode samar untuk uji hafalan mandiri, dan
						tandai surat yang sudah hafal.
					</p>
				</div>
			</div>
			<span
				class="shrink-0 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition group-hover:bg-emerald-700"
			>
				Buka Daftar Surat &rarr;
			</span>
		</a>
	</section>

	<!-- Recent Activity & Reset -->
	{#if progressStore.state.recentSessions.length > 0 || progressStore.state.totalAnswered > 0}
		<section
			class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
		>
			<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
				<h3 class="text-base font-extrabold text-stone-900 dark:text-stone-50">
					Riwayat Latihan Terakhir
				</h3>
				{#if !confirmReset}
					<button
						type="button"
						onclick={() => (confirmReset = true)}
						class="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
					>
						Reset Progres
					</button>
				{:else}
					<div class="flex items-center gap-2">
						<span class="text-xs text-stone-500">Yakin hapus semua data?</span>
						<button
							type="button"
							onclick={() => {
								progressStore.resetProgress();
								confirmReset = false;
							}}
							class="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white"
						>
							Ya, Hapus
						</button>
						<button
							type="button"
							onclick={() => (confirmReset = false)}
							class="rounded-lg bg-stone-200 px-2.5 py-1 text-xs font-bold text-stone-700"
						>
							Batal
						</button>
					</div>
				{/if}
			</div>

			{#if progressStore.state.recentSessions.length > 0}
				<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
					{#each progressStore.state.recentSessions.slice(0, 6) as session (session.id)}
						{@const s = session.surahNumber ? getSurahByNumber(session.surahNumber) : null}
						<div
							class="flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3 dark:bg-emerald-900/30"
						>
							<div>
								<p class="text-xs font-bold text-stone-800 dark:text-stone-100">
									{MODE_LABELS[session.mode]}
								</p>
								{#if s}
									<p class="font-arabic text-sm text-emerald-700 dark:text-emerald-400">
										{s.arabicName}
									</p>
								{/if}
							</div>
							<span
								class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-800/70 dark:text-emerald-200"
							>
								{session.score}/{session.total}
							</span>
						</div>
					{/each}
				</div>
			{/if}
		</section>
	{/if}
</div>
