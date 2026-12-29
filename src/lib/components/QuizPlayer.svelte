<script lang="ts">
	import { toArabicDigits } from '#lib/data/juz30.ts';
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

	const isVerseQuiz = $derived(mode === 'lanjutan_ayat' || mode === 'sebelum_ayat');
	const accuracyPercent = $derived(
		questions.length > 0 ? Math.round((score / questions.length) * 100) : 0
	);
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="mx-auto w-full max-w-3xl">
	{#if finished}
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
			<p class="mt-1 text-sm text-stone-600 dark:text-stone-400">{modeTitle}</p>

			<div class="mt-6 grid grid-cols-3 gap-3">
				<div class="rounded-2xl bg-stone-50 p-4 dark:bg-emerald-900/40">
					<p class="text-xs font-medium text-stone-500 dark:text-stone-400">Benar</p>
					<p class="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
						{score}/{questions.length}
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
						+{sessionXp}
					</p>
				</div>
			</div>

			<div class="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
				<button
					type="button"
					onclick={onReplay}
					class="rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
				>
					Main Lagi
				</button>
				{#if onChooseAnotherSurah}
					<button
						type="button"
						onclick={onChooseAnotherSurah}
						class="rounded-2xl bg-emerald-50 px-6 py-3.5 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100 dark:bg-emerald-900/50 dark:text-emerald-300 dark:ring-emerald-700"
					>
						Pilih Surat Lain
					</button>
				{/if}
				<button
					type="button"
					onclick={onExit}
					class="rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-300 dark:ring-emerald-800"
				>
					Kembali ke Beranda
				</button>
			</div>
		</div>
	{:else if currentQuestion}
		<!-- Top Progress Bar -->
		<div class="mb-5 flex items-center justify-between gap-4">
			{#if !isAnswered}
				<button
					type="button"
					onclick={onExit}
					class="rounded-xl px-3 py-1.5 text-xs font-semibold text-stone-600 ring-1 ring-stone-200 transition hover:bg-white dark:text-stone-300 dark:ring-emerald-800/60 dark:hover:bg-emerald-950/60"
				>
					&larr; Keluar
				</button>
			{/if}

			<div class="flex flex-1 items-center gap-3">
				<div class="h-2.5 flex-1 overflow-hidden rounded-full bg-stone-200 dark:bg-emerald-950">
					<div
						class="h-full rounded-full bg-emerald-500 transition-all duration-300"
						style="width: {progressPercent}%"
					></div>
				</div>
				<span class="text-xs font-bold text-stone-600 tabular-nums dark:text-stone-300">
					{currentIndex + 1}/{questions.length}
				</span>
			</div>

			<div class="flex items-center gap-2">
				{#if progressStore.state.currentAnswerStreak > 0}
					<span
						class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
					>
						🔥 {progressStore.state.currentAnswerStreak}
					</span>
				{/if}
				<span
					class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
				>
					{score} Benar
				</span>
			</div>
		</div>

		<!-- Question Card -->
		<div
			class="rounded-3xl bg-white p-5 shadow-md ring-1 ring-stone-200/80 sm:p-8 dark:bg-emerald-950/50 dark:ring-emerald-800/60 {shakeWrong
				? 'animate-shake'
				: ''}"
		>
			<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
				<span
					class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
				>
					{modeTitle}
				</span>
				<span class="text-xs font-medium text-stone-500 dark:text-stone-400">
					{currentQuestion.promptLabel}
				</span>
			</div>

			{#if currentQuestion.promptArabic}
				<div
					class="my-4 rounded-2xl bg-stone-50/90 px-5 py-6 text-center ring-1 ring-stone-200/60 sm:px-8 sm:py-8 dark:bg-emerald-900/30 dark:ring-emerald-800/40"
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
					{@const isSelected = selectedOptionId === option.id}
					{@const isRightOption = option.id === currentQuestion.correctOptionId}
					{@const buttonStyle = !isAnswered
						? 'bg-white hover:bg-emerald-50/70 hover:ring-emerald-400 ring-stone-200 text-stone-900 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/50 dark:ring-emerald-800/60 dark:text-stone-100'
						: isRightOption
							? 'bg-emerald-50 ring-2 ring-emerald-500 text-emerald-950 dark:bg-emerald-900/60 dark:ring-emerald-400 dark:text-emerald-50'
							: isSelected
								? 'bg-rose-50 ring-2 ring-rose-500 text-rose-950 dark:bg-rose-950/60 dark:ring-rose-500 dark:text-rose-100'
								: 'bg-stone-50/60 ring-stone-200/60 text-stone-400 opacity-60 dark:bg-emerald-950/30 dark:ring-emerald-900/40 dark:text-stone-500'}

					<button
						type="button"
						disabled={isAnswered}
						onclick={() => selectOption(option.id)}
						class="group flex items-center justify-between gap-4 rounded-2xl p-4 text-left ring-1 transition active:scale-[0.99] {buttonStyle}"
					>
						<span
							class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-xs font-bold text-stone-500 dark:bg-emerald-900/60 dark:text-stone-400"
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

						{#if isAnswered && isRightOption}
							<span class="shrink-0 text-lg font-bold text-emerald-600 dark:text-emerald-400">
								✓
							</span>
						{:else if isAnswered && isSelected && !isRightOption}
							<span class="shrink-0 text-lg font-bold text-rose-600 dark:text-rose-400">✕</span>
						{/if}
					</button>
				{/each}
			</div>

			<!-- Feedback Popup Modal -->
			{#if isAnswered}
				<div
					role="dialog"
					aria-modal="true"
					class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
				>
					<div
						class="animate-pop w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl ring-1 ring-stone-200 sm:p-7 dark:bg-emerald-950 dark:ring-emerald-800"
					>
						<div
							class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full text-2xl {isCorrect
								? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/70 dark:text-emerald-300'
								: 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'}"
						>
							{isCorrect ? '✓' : '✕'}
						</div>
						<p
							class="text-lg font-extrabold {isCorrect
								? 'text-emerald-800 dark:text-emerald-300'
								: 'text-rose-800 dark:text-rose-300'}"
						>
							{isCorrect ? 'Jawaban Benar! (+XP)' : 'Kurang Tepat'}
						</p>
						<p class="mt-1.5 text-xs text-stone-600 dark:text-stone-300">
							{currentQuestion.explanationLabel}
						</p>
						{#if currentQuestion.explanationArabic}
							<p
								class="font-arabic mt-3 rounded-2xl bg-stone-50 p-3 text-xl text-stone-900 dark:bg-emerald-900/40 dark:text-stone-100"
								dir="rtl"
							>
								{currentQuestion.explanationArabic}
							</p>
						{/if}

						<div class="mt-5 flex gap-3">
							<button
								type="button"
								onclick={onExit}
								class="rounded-2xl bg-stone-100 px-4 py-3.5 text-sm font-bold text-stone-700 transition hover:bg-stone-200 dark:bg-emerald-900/60 dark:text-stone-200 dark:hover:bg-emerald-900"
							>
								Keluar
							</button>
							<button
								type="button"
								onclick={nextQuestion}
								class="flex-1 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
							>
								{currentIndex + 1 < questions.length ? 'Soal Berikutnya →' : 'Lihat Hasil'}
							</button>
						</div>
					</div>
				</div>
			{/if}
		</div>
	{/if}
</div>
