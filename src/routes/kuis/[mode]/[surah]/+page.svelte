<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import MelanjutkanAyatQuiz from '#lib/components/MelanjutkanAyatQuiz.svelte';
	import QuizPlayer from '#lib/components/QuizPlayer.svelte';
	import { getSurahByNumber } from '#lib/data/index.ts';
	import { juzStore } from '#lib/stores/juz.svelte.ts';
	import {
		createSurahQuizQuestions,
		isSurahQuizMode,
		MODE_LABELS,
		MODE_SLUGS,
		parseQuizModeSlug
	} from '#lib/quiz/modes.ts';

	const mode = $derived(parseQuizModeSlug(page.params.mode));
	const surah = $derived(getSurahByNumber(Number(page.params.surah), juzStore.activeJuz));

	let runId = $state(0);

	const questions = $derived.by(() => {
		void runId;
		if (!mode || !isSurahQuizMode(mode) || mode === 'melanjutkan_ayat' || !surah) return [];
		return createSurahQuizQuestions(mode, surah, surah.juzNumber);
	});
</script>

{#if mode === 'melanjutkan_ayat' && surah}
	<MelanjutkanAyatQuiz
		{surah}
		onChooseAnotherSurah={() => void goto(resolve('/kuis/[mode]', { mode: MODE_SLUGS[mode] }))}
		onExit={() => void goto(resolve('/'))}
	/>
{:else if mode && isSurahQuizMode(mode) && surah}
	{#key `${mode}-${surah.number}-${runId}`}
		<QuizPlayer
			{mode}
			modeTitle={`${MODE_LABELS[mode]} • ${surah.arabicName}`}
			surahNumber={surah.number}
			{questions}
			onReplay={() => (runId += 1)}
			onChooseAnotherSurah={() => void goto(resolve('/kuis/[mode]', { mode: MODE_SLUGS[mode] }))}
			onExit={() => void goto(resolve('/'))}
		/>
	{/key}
{:else}
	<div
		class="mx-auto max-w-lg rounded-2xl border border-stone-200/90 bg-white p-8 text-center shadow-xs dark:border-emerald-900/70 dark:bg-[#111a16]"
	>
		<h2 class="text-xl font-bold text-stone-900 dark:text-stone-50">Kuis tidak ditemukan</h2>
		<p class="mt-2 text-sm text-stone-500 dark:text-stone-400">
			Mode kuis atau nomor surat tidak valid.
		</p>
		<a
			href={resolve('/')}
			class="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
		>
			Kembali ke Beranda
		</a>
	</div>
{/if}
