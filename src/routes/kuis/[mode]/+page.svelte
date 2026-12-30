<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import QuizPlayer from '#lib/components/QuizPlayer.svelte';
	import SurahPicker from '#lib/components/SurahPicker.svelte';
	import type { Surah } from '#lib/data/index.ts';
	import { juzStore } from '#lib/stores/juz.svelte.ts';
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
		return createGlobalQuizQuestions(mode, juzStore.activeJuz);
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
			: 'Pilih salah satu surat di {juzStore.meta.title} untuk memulai kuis'}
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
		class="mx-auto max-w-lg rounded-2xl border border-stone-200/90 bg-white p-8 text-center shadow-xs dark:border-emerald-900/70 dark:bg-[#111a16]"
	>
		<h2 class="text-xl font-bold text-stone-900 dark:text-stone-50">Mode kuis tidak ditemukan</h2>
		<p class="mt-2 text-sm text-stone-500 dark:text-stone-400">
			Silakan pilih mode kuis yang tersedia dari halaman utama.
		</p>
		<a
			href={resolve('/')}
			class="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
		>
			Kembali ke Beranda
		</a>
	</div>
{/if}
