<script lang="ts">
	import { toArabicDigits } from '#lib/data/index.ts';
	import type { QuizQuestion } from '#lib/quiz/generator.ts';
	import { progressStore, type QuizMode } from '#lib/stores/progress.svelte.ts';

	interface Props {
		mode: QuizMode;
		modeTitle: string;
		surahNumber: number | null;
		questions: QuizQuestion[];
		onReplay: () => void;
		onChooseAnotherSurah?: () => void;
		onExit: () => void;
	}

	let { mode, modeTitle, surahNumber, questions, onReplay, onChooseAnotherSurah, onExit }: Props =
		$props();

	let currentIndex = $state(0);
	let selectedOptionId = $state<string | null>(null);
	let score = $state(0);
	let sessionXp = $state(0);
	let finished = $state(false);
	let shakeWrong = $state(false);

	const currentQuestion = $derived(questions[currentIndex]);
	const isAnswered = $derived(selectedOptionId !== null);
	const isCorrect = $derived(
		isAnswered && currentQuestion ? selectedOptionId === currentQuestion.correctOptionId : false
	);
	const progressPercent = $derived(
		questions.length > 0
			? Math.round(((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100)
			: 0
	);

	function selectOption(optionId: string) {
		if (isAnswered || !currentQuestion) return;
		selectedOptionId = optionId;
		const correct = optionId === currentQuestion.correctOptionId;

		if (correct) {
			score += 1;
			sessionXp += 10 + Math.min((progressStore.state.currentAnswerStreak + 1) * 2, 20);
		} else {
			shakeWrong = true;
			setTimeout(() => {
				shakeWrong = false;
			}, 400);
		}

		progressStore.recordAnswer(mode, currentQuestion.surahNumber, correct);
	}

	function nextQuestion() {
		if (!isAnswered) return;
		if (currentIndex + 1 < questions.length) {
			currentIndex += 1;
			selectedOptionId = null;
		} else {
			finished = true;
			progressStore.finishSession(mode, surahNumber, score, questions.length);
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (finished || !currentQuestion) return;
		if (!isAnswered && ['1', '2', '3', '4'].includes(e.key)) {
			const idx = Number(e.key) - 1;
			if (currentQuestion.options[idx]) {
				selectOption(currentQuestion.options[idx].id);
			}
		} else if (isAnswered && (e.key === 'Enter' || e.key === ' ')) {
			e.preventDefault();
			nextQuestion();
		}
	}

	function getOptionButtonStyle(optionId: string): string {
		if (!isAnswered) {
			return 'border-stone-200/90 bg-white text-stone-900 hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-100 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/50';
		}
		if (currentQuestion && optionId === currentQuestion.correctOptionId) {
			return 'border-emerald-500 bg-emerald-50/90 text-emerald-950 ring-1 ring-emerald-500 dark:border-emerald-400 dark:bg-emerald-950/80 dark:text-emerald-50 dark:ring-emerald-400';
		}
		if (selectedOptionId === optionId) {
			return 'border-rose-500 bg-rose-50/90 text-rose-950 ring-1 ring-rose-500 dark:border-rose-500 dark:bg-rose-950/70 dark:text-rose-100 dark:ring-rose-500';
		}
		return 'border-stone-200/60 bg-stone-50/60 text-stone-400 opacity-55 dark:border-emerald-950 dark:bg-emerald-950/20 dark:text-stone-500';
	}

	const isVerseQuiz = $derived(mode === 'lanjutan_ayat' || mode === 'sebelum_ayat');
	const accuracyPercent = $derived(
		questions.length > 0 ? Math.round((score / questions.length) * 100) : 0
	);
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="mx-auto w-full max-w-3xl">
	{#if finished}
		<div
			class="animate-pop rounded-2xl border border-stone-200/90 bg-white p-6 text-center shadow-sm sm:p-10 dark:border-emerald-900/70 dark:bg-[#111a16]"
		>
			<div
				class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200/80 bg-emerald-50 text-emerald-600 dark:border-emerald-800/70 dark:bg-emerald-950/70 dark:text-emerald-400"
			>
				{#if accuracyPercent >= 80}
					<svg
						class="h-8 w-8"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
						<path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
						<path d="M4 22h16" />
						<path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
						<path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
						<path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
					</svg>
				{:else}
					<svg
						class="h-8 w-8"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="1.8"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
						<path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
					</svg>
				{/if}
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
			<p class="mt-1.5 text-sm text-stone-500 dark:text-stone-400">{modeTitle}</p>

			<div class="mt-6 grid grid-cols-3 gap-3">
				<div
					class="rounded-xl border border-stone-200/70 bg-stone-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/40"
				>
					<p class="text-xs font-medium text-stone-500 dark:text-stone-400">Benar</p>
					<p class="mt-1 text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
						{score}/{questions.length}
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
						+{sessionXp}
					</p>
				</div>
			</div>

			<div class="mt-8 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
				<button
					type="button"
					onclick={onReplay}
					class="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
				>
					Main Lagi
				</button>
				{#if onChooseAnotherSurah}
					<button
						type="button"
						onclick={onChooseAnotherSurah}
						class="rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
					>
						Pilih Surat Lain
					</button>
				{/if}
				<button
					type="button"
					onclick={onExit}
					class="rounded-xl border border-stone-200 bg-white px-6 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-emerald-950/30 dark:text-stone-300"
				>
					Kembali ke Beranda
				</button>
			</div>
		</div>
	{:else if currentQuestion}
		<!-- Top Progress Bar -->
		<div class="mb-5 flex items-center justify-between gap-4">
			<button
				type="button"
				onclick={onExit}
				class="inline-flex items-center gap-1.5 rounded-xl border border-stone-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-300 dark:hover:bg-emerald-950/60"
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

			<div class="flex flex-1 items-center gap-3">
				<div class="h-2 flex-1 overflow-hidden rounded-full bg-stone-200 dark:bg-emerald-950">
					<div
						class="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
						style="width: {progressPercent}%"
					></div>
				</div>
				<span class="text-xs font-semibold text-stone-600 tabular-nums dark:text-stone-300">
					{currentIndex + 1}/{questions.length}
				</span>
			</div>

			<div class="flex items-center gap-2">
				{#if progressStore.state.currentAnswerStreak > 0}
					<span
						class="inline-flex items-center gap-1 rounded-lg border border-amber-200/80 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 tabular-nums dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-300"
					>
						<svg
							class="h-3.5 w-3.5 text-amber-600 dark:text-amber-400"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path
								d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
							/>
						</svg>
						{progressStore.state.currentAnswerStreak}
					</span>
				{/if}
				<span
					class="rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 tabular-nums dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300"
				>
					{score} Benar
				</span>
			</div>
		</div>

		<!-- Question Card -->
		<div
			class="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs sm:p-8 dark:border-emerald-900/70 dark:bg-[#111a16] {shakeWrong
				? 'animate-shake'
				: ''}"
		>
			<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
				<span
					class="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200/70 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800/70"
				>
					{modeTitle}
				</span>
				<span class="text-xs font-medium text-stone-500 dark:text-stone-400">
					{currentQuestion.promptLabel}
				</span>
			</div>

			{#if currentQuestion.promptArabic}
				<div
					class="my-4 rounded-xl border border-stone-200/70 bg-stone-50/70 px-5 py-6 text-center sm:px-8 sm:py-8 dark:border-emerald-900/50 dark:bg-emerald-950/30"
				>
					<p
						class="font-quran text-stone-900 dark:text-stone-50 {isVerseQuiz
							? 'text-2xl sm:text-3xl md:text-4xl'
							: 'text-3xl sm:text-4xl'}"
						dir="rtl"
					>
						{currentQuestion.promptArabic}
						{#if currentQuestion.promptAyahNumber}
							<span class="mx-1.5 inline-block text-emerald-600 dark:text-emerald-400">
								﴿{toArabicDigits(currentQuestion.promptAyahNumber)}﴾
							</span>
						{/if}
					</p>
				</div>
			{/if}

			<!-- Options -->
			<div class="mt-5 grid gap-3 {isVerseQuiz ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}">
				{#each currentQuestion.options as option, idx (option.id)}
					<button
						type="button"
						disabled={isAnswered}
						onclick={() => selectOption(option.id)}
						class="group flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition active:scale-[0.99] {getOptionButtonStyle(
							option.id
						)}"
					>
						<span
							class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-xs font-bold text-stone-500 tabular-nums dark:bg-emerald-950 dark:text-stone-400"
						>
							{idx + 1}
						</span>

						<div class="flex-1 {isVerseQuiz ? 'text-right' : 'text-center'}">
							<p
								class={isVerseQuiz
									? 'font-quran text-xl sm:text-2xl'
									: 'font-arabic text-2xl font-bold'}
								dir="rtl"
							>
								{option.label}
							</p>
							{#if option.sublabel}
								<p class="mt-0.5 text-xs font-medium text-stone-500 dark:text-stone-400">
									{option.sublabel}
								</p>
							{/if}
						</div>

						{#if isAnswered && option.id === currentQuestion.correctOptionId}
							<svg
								class="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2.5"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<polyline points="20 6 9 17 4 12" />
							</svg>
						{:else if isAnswered && selectedOptionId === option.id && option.id !== currentQuestion.correctOptionId}
							<svg
								class="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2.5"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M18 6 6 18" />
								<path d="m6 6 12 12" />
							</svg>
						{/if}
					</button>
				{/each}
			</div>

			<!-- Feedback Banner -->
			{#if isAnswered}
				<div
					class="animate-pop mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center {isCorrect
						? 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-800/70 dark:bg-emerald-950/60'
						: 'border-rose-200 bg-rose-50/80 dark:border-rose-800/70 dark:bg-rose-950/40'}"
				>
					<div class="space-y-0.5">
						<p
							class="text-sm font-bold {isCorrect
								? 'text-emerald-800 dark:text-emerald-300'
								: 'text-rose-800 dark:text-rose-300'}"
						>
							{isCorrect ? 'Jawaban Benar! (+XP)' : 'Kurang Tepat'}
						</p>
						<p class="text-xs text-stone-600 dark:text-stone-300">
							{currentQuestion.explanationLabel}
						</p>
					</div>

					<button
						type="button"
						onclick={nextQuestion}
						class="w-full shrink-0 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:w-auto"
					>
						{currentIndex + 1 < questions.length ? 'Soal Berikutnya →' : 'Lihat Hasil'}
					</button>
				</div>
			{/if}
		</div>
	{/if}
</div>
