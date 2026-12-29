<script lang="ts">
	import { toArabicDigits, type Surah } from '#lib/data/juz30.ts';
	import { melanjutkanAyatStore } from '#lib/stores/melanjutkanAyat.svelte.ts';
	import { progressStore } from '#lib/stores/progress.svelte.ts';
	import { onMount } from 'svelte';

	interface Props {
		surah: Surah;
		onChooseAnotherSurah: () => void;
		onExit: () => void;
	}

	let { surah, onChooseAnotherSurah, onExit }: Props = $props();

	const maxStartAyah = $derived(Math.max(1, surah.numberOfAyahs - 1));
	let customStartInput = $state(1);

	onMount(() => {
		melanjutkanAyatStore.init();
		const savedStart = melanjutkanAyatStore.getLastStartAyah(surah.number);
		customStartInput = Math.min(Math.max(1, savedStart), maxStartAyah);
	});

	const session = $derived(melanjutkanAyatStore.getSession(surah.number));

	const promptAyah = $derived.by(() => {
		if (!session) return null;
		return surah.ayahs.find((a) => a.number === session.currentAyah) ?? null;
	});

	const targetAyah = $derived.by(() => {
		if (!session) return null;
		return surah.ayahs.find((a) => a.number === session.currentAyah + 1) ?? null;
	});

	const totalQuestionsInRun = $derived.by(() => {
		if (!session) return 0;
		return Math.max(1, surah.numberOfAyahs - session.startAyah);
	});

	const progressPercent = $derived.by(() => {
		if (!session || totalQuestionsInRun === 0) return 0;
		return Math.round((session.answeredCount / totalQuestionsInRun) * 100);
	});

	const accuracyPercent = $derived.by(() => {
		if (!session || session.answeredCount === 0) return 0;
		return Math.round((session.score / session.answeredCount) * 100);
	});

	function startFrom(ayahNumber: number) {
		const parsed = Number.isFinite(ayahNumber) ? Math.floor(ayahNumber) : 1;
		const clamped = Math.min(Math.max(1, parsed), maxStartAyah);
		customStartInput = clamped;
		melanjutkanAyatStore.startSession(surah.number, clamped, surah.numberOfAyahs);
	}

	function handleSelfCheck(isCorrect: boolean) {
		if (!session || !session.revealed || session.finished) return;
		const xpGained = isCorrect
			? 10 + Math.min((progressStore.state.currentAnswerStreak + 1) * 2, 20)
			: 0;
		const nextScore = session.score + (isCorrect ? 1 : 0);
		const nextAnswered = session.answeredCount + 1;
		const willFinish = session.currentAyah + 1 >= surah.numberOfAyahs;

		progressStore.recordAnswer('melanjutkan_ayat', surah.number, isCorrect);
		melanjutkanAyatStore.submitAnswer(surah.number, surah.numberOfAyahs, isCorrect, xpGained);

		if (willFinish) {
			progressStore.finishSession('melanjutkan_ayat', surah.number, nextScore, nextAnswered);
		}
	}
</script>

<div class="mx-auto w-full max-w-3xl space-y-5">
	<!-- Top Navigation -->
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="flex items-center gap-2">
			<button
				type="button"
				onclick={onExit}
				class="inline-flex items-center gap-1.5 rounded-xl border border-stone-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-300"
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
				<span>Keluar</span>
			</button>
			<button
				type="button"
				onclick={onChooseAnotherSurah}
				class="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
			>
				Ganti Surat
			</button>
		</div>

		{#if session && !session.finished}
			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={() => melanjutkanAyatStore.clearSession(surah.number)}
					class="rounded-xl border border-stone-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-300"
				>
					Ganti Ayat Awal
				</button>
				<span
					class="rounded-lg border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 tabular-nums dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300"
				>
					Benar: {session.score}/{session.answeredCount}
				</span>
			</div>
		{/if}
	</div>

	{#if !session}
		<!-- Setup Screen: Start from Ayah 1 or Ayah X -->
		<div
			class="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs sm:p-8 dark:border-emerald-900/70 dark:bg-[#111a16]"
		>
			<div class="text-center">
				<span
					class="inline-block rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200/70 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800/70"
				>
					Kuis Melanjutkan Ayat • Surat {surah.number} ({surah.numberOfAyahs} Ayat)
				</span>
				<h2
					class="font-arabic mt-3 text-3xl font-bold text-stone-900 sm:text-4xl dark:text-stone-50"
					dir="rtl"
				>
					{surah.arabicName}
				</h2>
				<p
					class="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-stone-500 sm:text-sm dark:text-stone-400"
				>
					Pilih titik mulai hafalan. Sistem akan menampilkan satu ayat, lalu Anda membacakan ayat
					selanjutnya sebelum mengecek jawaban.
				</p>
			</div>

			<div class="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
				<!-- Option 1: Start from Ayah 1 -->
				<button
					type="button"
					onclick={() => startFrom(1)}
					class="flex flex-col justify-between rounded-xl bg-emerald-700 p-5 text-left text-white shadow-xs transition hover:bg-emerald-600"
				>
					<div>
						<span class="inline-block rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-semibold">
							Rekomendasi
						</span>
						<h3 class="mt-2.5 text-lg font-bold">Mulai dari Ayat 1</h3>
						<p class="mt-1 text-xs text-emerald-100/90">
							Mulai sambung bacaan dari ayat pertama hingga akhir surat.
						</p>
					</div>
					<span class="mt-4 text-xs font-semibold">Mulai Sekarang &rarr;</span>
				</button>

				<!-- Option 2: Start from Ayah X -->
				<div
					class="flex flex-col justify-between rounded-xl border border-stone-200/80 bg-stone-50/70 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/30"
				>
					<div>
						<label
							for="start-ayah-input"
							class="block text-sm font-bold text-stone-900 dark:text-stone-50"
						>
							Langsung Mulai dari Ayat X
						</label>
						<p class="mt-1 text-xs text-stone-500 dark:text-stone-400">
							Masukkan nomor ayat awal (1 – {maxStartAyah}):
						</p>
						<div class="mt-3 flex items-center gap-2">
							<input
								id="start-ayah-input"
								type="number"
								min={1}
								max={maxStartAyah}
								bind:value={customStartInput}
								class="w-20 rounded-xl border-stone-300 bg-white px-3 py-2 text-center text-sm font-bold text-stone-900 tabular-nums focus:border-emerald-500 focus:ring-emerald-500 dark:border-emerald-800 dark:bg-[#111a16] dark:text-stone-100"
							/>
							<button
								type="button"
								onclick={() => startFrom(customStartInput)}
								class="flex-1 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
							>
								Mulai dari Ayat {Math.min(
									Math.max(1, Math.floor(customStartInput || 1)),
									maxStartAyah
								)}
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	{:else if session.finished}
		<!-- Finished Summary -->
		<div
			class="animate-pop rounded-2xl border border-stone-200/90 bg-white p-6 text-center shadow-xs sm:p-10 dark:border-emerald-900/70 dark:bg-[#111a16]"
		>
			<div
				class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200/80 bg-emerald-50 text-emerald-600 dark:border-emerald-800/70 dark:bg-emerald-950/70 dark:text-emerald-400"
			>
				<svg
					class="h-8 w-8"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.8"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
					<polyline points="22 4 12 14.01 9 11.01" />
				</svg>
			</div>

			<h2 class="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl dark:text-stone-50">
				{#if accuracyPercent === 100}
					Mumtaz! Sempurna!
				{:else if accuracyPercent >= 80}
					MasyaAllah, Hafalan Mantap!
				{:else if accuracyPercent >= 50}
					Bagus! Terus Murojaah
				{:else}
					Semangat! Ulangi Lagi Ya
				{/if}
			</h2>
			<p class="mt-1 text-sm text-stone-500 dark:text-stone-400">
				<span class="font-arabic text-base text-stone-800 dark:text-stone-200">
					{surah.arabicName}
				</span>
				• Mulai Ayat {session.startAyah}
			</p>

			<div class="mt-6 grid grid-cols-3 gap-3">
				<div
					class="rounded-xl border border-stone-200/70 bg-stone-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/40"
				>
					<p class="text-xs font-medium text-stone-500 dark:text-stone-400">Benar</p>
					<p class="mt-1 text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
						{session.score}/{session.answeredCount}
					</p>
				</div>
				<div
					class="rounded-xl border border-stone-200/70 bg-stone-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/40"
				>
					<p class="text-xs font-medium text-stone-500 dark:text-stone-400">Akurasi</p>
					<p class="mt-1 text-2xl font-bold text-stone-900 tabular-nums dark:text-stone-50">
						{accuracyPercent}%
					</p>
				</div>
				<div
					class="rounded-xl border border-stone-200/70 bg-stone-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/40"
				>
					<p class="text-xs font-medium text-stone-500 dark:text-stone-400">XP Didapat</p>
					<p class="mt-1 text-2xl font-bold text-amber-600 tabular-nums dark:text-amber-400">
						+{session.sessionXp}
					</p>
				</div>
			</div>

			{#if session.results.length > 0}
				<div class="mt-6 flex flex-wrap justify-center gap-1.5">
					{#each session.results as item (item.targetAyah)}
						<span
							class="rounded-md px-2.5 py-1 text-xs font-semibold tabular-nums {item.correct
								? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/70'
								: 'bg-rose-50 text-rose-800 ring-1 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800/70'}"
						>
							Ayat {item.targetAyah}
							{item.correct ? '✓' : '✗'}
						</span>
					{/each}
				</div>
			{/if}

			<div class="mt-8 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
				<button
					type="button"
					onclick={() => startFrom(session.startAyah)}
					class="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
				>
					Ulangi dari Ayat {session.startAyah}
				</button>
				<button
					type="button"
					onclick={() => melanjutkanAyatStore.clearSession(surah.number)}
					class="rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
				>
					Pilih Ayat Awal Lain
				</button>
				<button
					type="button"
					onclick={onExit}
					class="rounded-xl border border-stone-200 bg-white px-6 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-emerald-950/30 dark:text-stone-300"
				>
					Beranda
				</button>
			</div>
		</div>
	{:else if promptAyah && targetAyah}
		<!-- Active Recitation Quiz -->
		<div class="space-y-4">
			<!-- Progress Bar -->
			<div class="space-y-1.5">
				<div
					class="flex items-center justify-between text-xs font-medium text-stone-500 dark:text-stone-400"
				>
					<span>
						<span class="font-arabic text-sm font-bold text-stone-800 dark:text-stone-200">
							{surah.arabicName}
						</span>
						• Mulai Ayat {session.startAyah}
					</span>
					<span class="font-semibold tabular-nums">
						Soal {session.answeredCount + 1}/{totalQuestionsInRun}
					</span>
				</div>
				<div class="h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-emerald-950">
					<div
						class="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
						style="width: {progressPercent}%"
					></div>
				</div>
			</div>

			<!-- Prompt Card -->
			<div
				class="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs sm:p-8 dark:border-emerald-900/70 dark:bg-[#111a16]"
			>
				<div class="flex items-center justify-between gap-2">
					<span
						class="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200/70 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800/70"
					>
						Ayat {promptAyah.number}
					</span>
					<span class="text-xs font-medium text-stone-500 dark:text-stone-400">
						Target: Ayat {targetAyah.number}
					</span>
				</div>

				<div
					class="mt-5 rounded-xl border border-stone-200/70 bg-stone-50/70 p-5 text-right dark:border-emerald-900/50 dark:bg-emerald-950/30"
					dir="rtl"
				>
					<p
						class="font-quran text-2xl leading-[2.3] text-stone-900 sm:text-3xl dark:text-stone-50"
					>
						{promptAyah.text}
						<span class="mx-1.5 inline-block text-emerald-600 dark:text-emerald-400">
							﴿{toArabicDigits(promptAyah.number)}﴾
						</span>
					</p>
				</div>

				<div class="mt-5 text-center">
					<p class="text-base font-bold text-stone-900 sm:text-lg dark:text-stone-50">
						Bacakan ayat selanjutnya (Ayat {targetAyah.number})
					</p>
					<p class="mt-1 text-xs text-stone-500 dark:text-stone-400">
						Baca dengan lisan atau dalam hati, lalu periksa jawabannya.
					</p>
				</div>

				{#if !session.revealed}
					<div class="mt-6 flex justify-center">
						<button
							type="button"
							onclick={() => melanjutkanAyatStore.revealAnswer(surah.number)}
							class="w-full rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:w-auto sm:min-w-[240px]"
						>
							Munculkan Jawaban
						</button>
					</div>
				{:else}
					<!-- Revealed Answer & Self-Check -->
					<div class="mt-6 space-y-5 border-t border-stone-200/80 pt-6 dark:border-emerald-900/60">
						<div
							class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-right dark:border-emerald-800/70 dark:bg-emerald-950/50"
							dir="rtl"
						>
							<p
								class="mb-2 text-left text-xs font-semibold text-emerald-800 dark:text-emerald-300"
								dir="ltr"
							>
								Jawaban — Ayat {targetAyah.number}
							</p>
							<p
								class="font-quran text-2xl leading-[2.3] text-emerald-950 sm:text-3xl dark:text-emerald-50"
							>
								{targetAyah.text}
								<span class="mx-1.5 inline-block text-emerald-600 dark:text-emerald-400">
									﴿{toArabicDigits(targetAyah.number)}﴾
								</span>
							</p>
						</div>

						<div class="space-y-3 text-center">
							<p class="text-sm font-bold text-stone-900 dark:text-stone-50">
								Apakah jawaban Anda benar?
							</p>
							<div class="grid grid-cols-2 gap-3">
								<button
									type="button"
									onclick={() => handleSelfCheck(false)}
									class="rounded-xl border border-rose-200 bg-rose-50/80 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50"
								>
									✗ Salah
								</button>
								<button
									type="button"
									onclick={() => handleSelfCheck(true)}
									class="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
								>
									✓ Benar
								</button>
							</div>
						</div>
					</div>
				{/if}
			</div>
		</div>
	{/if}
</div>
