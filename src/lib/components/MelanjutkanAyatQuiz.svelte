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
		<div class="flex items-center gap-3">
			<button
				type="button"
				onclick={onExit}
				class="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-300 dark:ring-emerald-800/60"
			>
				<span>&larr;</span>
				<span>Keluar</span>
			</button>
			<button
				type="button"
				onclick={onChooseAnotherSurah}
				class="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100 dark:bg-emerald-900/50 dark:text-emerald-300 dark:ring-emerald-700/60"
			>
				Ganti Surat
			</button>
		</div>

		{#if session && !session.finished}
			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={() => melanjutkanAyatStore.clearSession(surah.number)}
					class="rounded-xl bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-300"
				>
					Ganti Ayat Awal
				</button>
				<span
					class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/60 dark:text-emerald-300 dark:ring-emerald-700/60"
				>
					Benar: {session.score}/{session.answeredCount}
				</span>
			</div>
		{/if}
	</div>

	{#if !session}
		<!-- Setup Screen: Start from Ayah 1 or Ayah X -->
		<div
			class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 sm:p-8 dark:bg-emerald-950/50 dark:ring-emerald-800/60"
		>
			<div class="text-center">
				<span
					class="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
				>
					Kuis Melanjutkan Ayat • Surat {surah.number} ({surah.numberOfAyahs} Ayat)
				</span>
				<h2
					class="font-arabic mt-3 text-3xl font-bold text-stone-900 sm:text-4xl dark:text-stone-50"
					dir="rtl"
				>
					{surah.arabicName}
				</h2>
				<p class="mt-2 text-sm text-stone-600 dark:text-stone-400">
					Pilih titik mulai hafalan. Sistem akan menampilkan satu ayat, lalu Anda membacakan ayat
					selanjutnya sebelum mengecek jawaban.
				</p>
			</div>

			<div class="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
				<!-- Option 1: Start from Ayah 1 -->
				<button
					type="button"
					onclick={() => startFrom(1)}
					class="flex flex-col justify-between rounded-2xl bg-emerald-600 p-5 text-left text-white shadow-sm transition hover:bg-emerald-700"
				>
					<div>
						<span class="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
							Rekomendasi
						</span>
						<h3 class="mt-2.5 text-lg font-extrabold">Mulai dari Ayat 1</h3>
						<p class="mt-1 text-xs text-emerald-100">
							Mulai sambung bacaan dari ayat pertama hingga akhir surat.
						</p>
					</div>
					<span class="mt-4 text-xs font-bold">Mulai Sekarang &rarr;</span>
				</button>

				<!-- Option 2: Start from Ayah X -->
				<div
					class="flex flex-col justify-between rounded-2xl bg-stone-50 p-5 ring-1 ring-stone-200 dark:bg-emerald-900/30 dark:ring-emerald-800/60"
				>
					<div>
						<label
							for="start-ayah-input"
							class="block text-sm font-extrabold text-stone-900 dark:text-stone-50"
						>
							Langsung Mulai dari Ayat X
						</label>
						<p class="mt-1 text-xs text-stone-600 dark:text-stone-400">
							Masukkan nomor ayat awal (1 – {maxStartAyah}):
						</p>
						<div class="mt-3 flex items-center gap-2">
							<input
								id="start-ayah-input"
								type="number"
								min={1}
								max={maxStartAyah}
								bind:value={customStartInput}
								class="w-24 rounded-xl border-0 bg-white px-3 py-2 text-center text-sm font-bold text-stone-900 ring-1 ring-stone-300 focus:ring-2 focus:ring-emerald-500 dark:bg-emerald-950/70 dark:text-stone-100 dark:ring-emerald-700"
							/>
							<button
								type="button"
								onclick={() => startFrom(customStartInput)}
								class="flex-1 rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-stone-800 dark:bg-emerald-700 dark:hover:bg-emerald-600"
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
			class="animate-pop rounded-3xl bg-white p-6 text-center shadow-lg ring-1 ring-stone-200 sm:p-10 dark:bg-emerald-950/60 dark:ring-emerald-800/60"
		>
			<div
				class="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl dark:bg-emerald-900/70"
			>
				{accuracyPercent >= 80 ? '🌟' : accuracyPercent >= 50 ? '📖' : '💪'}
			</div>

			<h2 class="text-2xl font-extrabold text-stone-900 sm:text-3xl dark:text-stone-50">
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
			<p class="mt-1 text-sm text-stone-600 dark:text-stone-400">
				<span class="font-arabic text-base">{surah.arabicName}</span> • Mulai Ayat {session.startAyah}
			</p>

			<div class="mt-6 grid grid-cols-3 gap-3">
				<div class="rounded-2xl bg-stone-50 p-4 dark:bg-emerald-900/40">
					<p class="text-xs font-medium text-stone-500 dark:text-stone-400">Benar</p>
					<p class="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
						{session.score}/{session.answeredCount}
					</p>
				</div>
				<div class="rounded-2xl bg-stone-50 p-4 dark:bg-emerald-900/40">
					<p class="text-xs font-medium text-stone-500 dark:text-stone-400">Akurasi</p>
					<p class="mt-1 text-2xl font-extrabold text-stone-900 dark:text-stone-50">
						{accuracyPercent}%
					</p>
				</div>
				<div class="rounded-2xl bg-stone-50 p-4 dark:bg-emerald-900/40">
					<p class="text-xs font-medium text-stone-500 dark:text-stone-400">XP Didapat</p>
					<p class="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
						+{session.sessionXp}
					</p>
				</div>
			</div>

			{#if session.results.length > 0}
				<div class="mt-6 flex flex-wrap justify-center gap-1.5">
					{#each session.results as item (item.targetAyah)}
						<span
							class="rounded-full px-2.5 py-1 text-xs font-bold {item.correct
								? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
								: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'}"
						>
							Ayat {item.targetAyah}
							{item.correct ? '✓' : '✗'}
						</span>
					{/each}
				</div>
			{/if}

			<div class="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
				<button
					type="button"
					onclick={() => startFrom(session.startAyah)}
					class="rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
				>
					Ulangi dari Ayat {session.startAyah}
				</button>
				<button
					type="button"
					onclick={() => melanjutkanAyatStore.clearSession(surah.number)}
					class="rounded-2xl bg-emerald-50 px-6 py-3.5 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100 dark:bg-emerald-900/50 dark:text-emerald-300 dark:ring-emerald-700"
				>
					Pilih Ayat Awal Lain
				</button>
				<button
					type="button"
					onclick={onExit}
					class="rounded-2xl bg-stone-100 px-6 py-3.5 text-sm font-bold text-stone-700 transition hover:bg-stone-200 dark:bg-emerald-950 dark:text-stone-300 dark:ring-1 dark:ring-emerald-800"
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
					class="flex items-center justify-between text-xs font-semibold text-stone-500 dark:text-stone-400"
				>
					<span>
						<span class="font-arabic text-sm text-stone-800 dark:text-stone-200">
							{surah.arabicName}
						</span>
						• Mulai Ayat {session.startAyah}
					</span>
					<span>Soal {session.answeredCount + 1}/{totalQuestionsInRun}</span>
				</div>
				<div class="h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-emerald-950">
					<div
						class="h-full rounded-full bg-emerald-600 transition-all duration-300"
						style="width: {progressPercent}%"
					></div>
				</div>
			</div>

			<!-- Prompt Card -->
			<div
				class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 sm:p-8 dark:bg-emerald-950/50 dark:ring-emerald-800/60"
			>
				<div class="flex items-center justify-between gap-2">
					<span
						class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
					>
						Ayat {promptAyah.number}
					</span>
					<span class="text-xs font-semibold text-stone-500 dark:text-stone-400">
						Target: Ayat {targetAyah.number}
					</span>
				</div>

				<div class="mt-5 rounded-2xl bg-stone-50 p-5 text-right dark:bg-emerald-900/30" dir="rtl">
					<p
						class="font-arabic text-2xl leading-[2.2] text-stone-900 sm:text-3xl dark:text-stone-50"
					>
						{promptAyah.text}
						<span
							class="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800 dark:bg-emerald-800 dark:text-emerald-200"
						>
							{toArabicDigits(promptAyah.number)}
						</span>
					</p>
				</div>

				<div class="mt-5 text-center">
					<p class="text-base font-extrabold text-stone-900 sm:text-lg dark:text-stone-50">
						Bacakan ayat selanjutnya (Ayat {targetAyah.number})
					</p>
					<p class="mt-1 text-xs text-stone-500 dark:text-stone-400">
						Baca dengan lisan atau dalam hati, lalu periksa jawabannya.
					</p>
				</div>

				<div class="mt-6 flex justify-center">
					<button
						type="button"
						onclick={() => melanjutkanAyatStore.revealAnswer(surah.number)}
						class="w-full rounded-2xl bg-emerald-600 px-6 py-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 sm:w-auto sm:min-w-[240px]"
					>
						Munculkan Jawaban
					</button>
				</div>
			</div>
		</div>

		{#if session.revealed}
			<!-- Answer & Self-Check Popup Modal -->
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby="melanjutkan-answer-title"
				class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
			>
				<div
					class="animate-pop max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-stone-200 sm:p-8 dark:bg-emerald-950 dark:ring-emerald-800"
				>
					<div class="flex items-center justify-between gap-2">
						<span
							id="melanjutkan-answer-title"
							class="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200"
						>
							Jawaban — Ayat {targetAyah.number}
						</span>
						<span class="font-arabic text-base text-stone-500 dark:text-stone-400">
							{surah.arabicName}
						</span>
					</div>

					<div
						class="mt-4 rounded-2xl bg-emerald-50/80 p-5 text-right ring-1 ring-emerald-200 dark:bg-emerald-900/40 dark:ring-emerald-700/60"
						dir="rtl"
					>
						<p
							class="font-arabic text-2xl leading-[2.2] text-emerald-950 sm:text-3xl dark:text-emerald-50"
						>
							{targetAyah.text}
							<span
								class="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-200 text-sm font-bold text-emerald-900 dark:bg-emerald-700 dark:text-emerald-100"
							>
								{toArabicDigits(targetAyah.number)}
							</span>
						</p>
					</div>

					<div class="mt-6 space-y-3 text-center">
						<p class="text-sm font-extrabold text-stone-900 dark:text-stone-50">
							Apakah jawaban Anda benar?
						</p>
						<div class="grid grid-cols-2 gap-3">
							<button
								type="button"
								onclick={() => handleSelfCheck(false)}
								class="rounded-2xl bg-rose-50 px-5 py-3.5 text-sm font-extrabold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800/60 dark:hover:bg-rose-900/60"
							>
								✗ Salah
							</button>
							<button
								type="button"
								onclick={() => handleSelfCheck(true)}
								class="rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
							>
								✓ Benar
							</button>
						</div>
					</div>
				</div>
			</div>
		{/if}
	{/if}
</div>
