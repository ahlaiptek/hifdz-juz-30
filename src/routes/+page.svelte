<script lang="ts">
	import { getSurahByNumber, type Surah } from '#lib/data/juz30.ts';
	import {
		generateJumlahAyatQuestions,
		generateLanjutanAyatQuestions,
		generateMakkiyahMadaniyahQuestions,
		generateSebelumAyatQuestions,
		generateUrutanQuestions,
		type QuizQuestion
	} from '#lib/quiz/generator.ts';
	import { progressStore, type QuizMode } from '#lib/stores/progress.svelte.ts';
	import MurojaahReader from '#lib/components/MurojaahReader.svelte';
	import QuizPlayer from '#lib/components/QuizPlayer.svelte';
	import SurahPicker from '#lib/components/SurahPicker.svelte';

	type ViewState =
		| { name: 'home' }
		| { name: 'pick_surah'; target: 'lanjutan_ayat' | 'sebelum_ayat' | 'murojaah' }
		| { name: 'murojaah'; surah: Surah }
		| {
				name: 'quiz';
				mode: QuizMode;
				modeTitle: string;
				surahNumber: number | null;
				questions: QuizQuestion[];
				runId: number;
		  };

	let view = $state<ViewState>({ name: 'home' });
	let confirmReset = $state(false);

	const MODE_LABELS: Record<QuizMode, string> = {
		urutan: 'Tebak Urutan Surat',
		jumlah_ayat: 'Tebak Jumlah Ayat',
		makkiyah_madaniyah: 'Tebak Makkiyah / Madaniyah',
		lanjutan_ayat: 'Tebak Lanjutan Ayat',
		sebelum_ayat: 'Tebak Sebelum Ayat'
	};

	function startGlobalQuiz(mode: 'urutan' | 'jumlah_ayat' | 'makkiyah_madaniyah') {
		const questions =
			mode === 'urutan'
				? generateUrutanQuestions(10)
				: mode === 'jumlah_ayat'
					? generateJumlahAyatQuestions(10)
					: generateMakkiyahMadaniyahQuestions(10);

		view = {
			name: 'quiz',
			mode,
			modeTitle: MODE_LABELS[mode],
			surahNumber: null,
			questions,
			runId: Date.now()
		};
	}

	function startSurahQuiz(mode: 'lanjutan_ayat' | 'sebelum_ayat', surah: Surah) {
		const questions =
			mode === 'lanjutan_ayat'
				? generateLanjutanAyatQuestions(surah.number, 10)
				: generateSebelumAyatQuestions(surah.number, 10);

		view = {
			name: 'quiz',
			mode,
			modeTitle: `${MODE_LABELS[mode]} • ${surah.arabicName}`,
			surahNumber: surah.number,
			questions,
			runId: Date.now()
		};
	}

	function replayCurrentQuiz() {
		if (view.name !== 'quiz') return;
		if (view.mode === 'lanjutan_ayat' || view.mode === 'sebelum_ayat') {
			const surah = view.surahNumber ? getSurahByNumber(view.surahNumber) : undefined;
			if (surah) {
				startSurahQuiz(view.mode, surah);
				return;
			}
		} else {
			startGlobalQuiz(view.mode);
		}
	}

	function handleSurahSelected(surah: Surah) {
		if (view.name !== 'pick_surah') return;
		if (view.target === 'murojaah') {
			view = { name: 'murojaah', surah };
		} else {
			startSurahQuiz(view.target, surah);
		}
	}

	const memorizedPercent = $derived(Math.round((progressStore.memorizedCount / 37) * 100));
</script>

<div class="flex min-h-screen flex-col">
	<!-- Top Navigation -->
	<header
		class="sticky top-0 z-20 border-b border-stone-200/80 bg-[#faf8f4]/90 backdrop-blur-md dark:border-emerald-900/60 dark:bg-[#0b1411]/90"
	>
		<div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
			<button
				type="button"
				onclick={() => (view = { name: 'home' })}
				class="flex items-center gap-3 text-left"
			>
				<div
					class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 font-arabic text-xl font-bold text-white shadow-sm"
				>
					٣٠
				</div>
				<div>
					<h1 class="text-base font-extrabold tracking-tight text-stone-900 sm:text-lg dark:text-stone-50">
						Hifdz Juz 30
					</h1>
					<p class="font-arabic text-xs text-emerald-700 dark:text-emerald-400">
						حِفْظُ وَمُرَاجَعَةُ جُزْءِ عَمَّ
					</p>
				</div>
			</button>

			<div class="flex items-center gap-2 sm:gap-3">
				<div
					class="hidden items-center gap-1.5 rounded-full bg-amber-100/90 px-3 py-1 text-xs font-bold text-amber-800 sm:inline-flex dark:bg-amber-900/40 dark:text-amber-300"
				>
					<span>⚡</span>
					<span>{progressStore.state.totalXp} XP</span>
				</div>
				<div
					class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
				>
					<span>📖</span>
					<span>{progressStore.memorizedCount}/37 Hafal</span>
				</div>
				<button
					type="button"
					onclick={() => progressStore.toggleTheme()}
					aria-label="Ganti tema"
					class="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-base ring-1 ring-stone-200 transition hover:bg-stone-50 dark:bg-emerald-950/70 dark:ring-emerald-800/70 dark:hover:bg-emerald-900/70"
				>
					{progressStore.state.theme === 'dark' ? '☀️' : '🌙'}
				</button>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
		{#if view.name === 'home'}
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
						<button
							type="button"
							onclick={() => startGlobalQuiz('urutan')}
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
						</button>

						<!-- Mode 2: Jumlah Ayat -->
						<button
							type="button"
							onclick={() => startGlobalQuiz('jumlah_ayat')}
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
						</button>

						<!-- Mode 3: Makkiyah / Madaniyah -->
						<button
							type="button"
							onclick={() => startGlobalQuiz('makkiyah_madaniyah')}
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
						</button>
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
						<button
							type="button"
							onclick={() => (view = { name: 'pick_surah', target: 'lanjutan_ayat' })}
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
						</button>

						<!-- Mode 5: Sebelum Ayat -->
						<button
							type="button"
							onclick={() => (view = { name: 'pick_surah', target: 'sebelum_ayat' })}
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
						</button>
					</div>
				</section>

				<!-- Section 3: Murojaah / Baca Juz 30 -->
				<section>
					<button
						type="button"
						onclick={() => (view = { name: 'pick_surah', target: 'murojaah' })}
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
									Baca semua 37 surat (Arab saja), aktifkan mode samar untuk uji hafalan mandiri,
									dan tandai surat yang sudah hafal.
								</p>
							</div>
						</div>
						<span
							class="shrink-0 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition group-hover:bg-emerald-700"
						>
							Buka Daftar Surat &rarr;
						</span>
					</button>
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
		{:else if view.name === 'pick_surah'}
			<SurahPicker
				title={view.target === 'lanjutan_ayat'
					? 'Pilih Surat — Tebak Lanjutan Ayat'
					: view.target === 'sebelum_ayat'
						? 'Pilih Surat — Tebak Sebelum Ayat'
						: 'Pilih Surat — Murojaah Juz 30'}
				subtitle={view.target === 'murojaah'
					? 'Pilih surat untuk membaca dan menguji hafalan secara mandiri'
					: 'Pilih salah satu dari 37 surat di Juz 30 untuk memulai kuis'}
				onSelect={handleSurahSelected}
				onBack={() => (view = { name: 'home' })}
			/>
		{:else if view.name === 'murojaah'}
			<MurojaahReader
				surah={view.surah}
				onSelectSurah={(s) => (view = { name: 'murojaah', surah: s })}
				onStartLanjutan={(s) => startSurahQuiz('lanjutan_ayat', s)}
				onStartSebelum={(s) => startSurahQuiz('sebelum_ayat', s)}
				onBack={() => (view = { name: 'pick_surah', target: 'murojaah' })}
			/>
		{:else if view.name === 'quiz'}
			{#key view.runId}
				<QuizPlayer
					mode={view.mode}
					modeTitle={view.modeTitle}
					surahNumber={view.surahNumber}
					questions={view.questions}
					onReplay={replayCurrentQuiz}
					onChooseAnotherSurah={view.mode === 'lanjutan_ayat' || view.mode === 'sebelum_ayat'
						? () => {
								if (view.name === 'quiz' && (view.mode === 'lanjutan_ayat' || view.mode === 'sebelum_ayat')) {
									view = { name: 'pick_surah', target: view.mode };
								}
							}
						: undefined}
					onExit={() => (view = { name: 'home' })}
				/>
			{/key}
		{/if}
	</main>
</div>
