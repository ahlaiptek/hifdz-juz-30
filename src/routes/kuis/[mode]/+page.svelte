<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import QuizPlayer from '#lib/components/QuizPlayer.svelte';
	import SurahPicker from '#lib/components/SurahPicker.svelte';
	import type { Surah } from '#lib/data/juz30.ts';
	import {
		createGlobalQuizQuestions,
		isSurahQuizMode,
		MODE_LABELS,
		MODE_SLUGS,
		parseQuizModeSlug
	} from '#lib/quiz/modes.ts';

	const mode = $derived(parseQuizModeSlug(page.params.mode));

	let runId = $state(0);

	const questions = $derived.by(() => {
		void runId;
		if (!mode || isSurahQuizMode(mode)) return [];
		return createGlobalQuizQuestions(mode);
	});

	function handleSurahSelect(surah: Surah) {
		if (!mode || !isSurahQuizMode(mode)) return;
		void goto(
			resolve('/kuis/[mode]/[surah]', {
				mode: MODE_SLUGS[mode],
				surah: String(surah.number)
			})
		);
	}
</script>

{#if mode && isSurahQuizMode(mode)}
	<SurahPicker
		title={mode === 'lanjutan_ayat'
			? 'Pilih Surat — Tebak Lanjutan Ayat'
			: mode === 'sebelum_ayat'
				? 'Pilih Surat — Tebak Sebelum Ayat'
				: 'Pilih Surat — Kuis Melanjutkan Ayat'}
		subtitle={mode === 'melanjutkan_ayat'
			? 'Pilih salah satu surat untuk mulai melanjutkan bacaan dari ayat 1 atau ayat tertentu'
			: 'Pilih salah satu dari 37 surat di Juz 30 untuk memulai kuis'}
		onSelect={handleSurahSelect}
		onBack={() => void goto(resolve('/'))}
	/>
{:else if mode}
	{#key `${mode}-${runId}`}
		<QuizPlayer
			{mode}
			modeTitle={MODE_LABELS[mode]}
			surahNumber={null}
			{questions}
			onReplay={() => (runId += 1)}
			onExit={() => void goto(resolve('/'))}
		/>
	{/key}
{:else}
	<div
		class="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-stone-200 dark:bg-emerald-950/50 dark:ring-emerald-800/60"
	>
		<h2 class="text-xl font-extrabold text-stone-900 dark:text-stone-50">
			Mode kuis tidak ditemukan
		</h2>
		<p class="mt-2 text-sm text-stone-600 dark:text-stone-400">
			Silakan pilih mode kuis yang tersedia dari halaman utama.
		</p>
		<a
			href={resolve('/')}
			class="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
		>
			Kembali ke Beranda
		</a>
	</div>
{/if}
