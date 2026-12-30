<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import MurojaahReader from '#lib/components/MurojaahReader.svelte';
	import { getSurahByNumber } from '#lib/data/index.ts';
	import { juzStore } from '#lib/stores/juz.svelte.ts';

	const surah = $derived(getSurahByNumber(Number(page.params.surah), juzStore.activeJuz));
</script>

{#if surah}
	<MurojaahReader
		{surah}
		onSelectSurah={(s) => void goto(resolve('/murojaah/[surah]', { surah: String(s.number) }))}
		onStartLanjutan={(s) =>
			void goto(
				resolve('/kuis/[mode]/[surah]', { mode: 'lanjutan-ayat', surah: String(s.number) })
			)}
		onStartSebelum={(s) =>
			void goto(resolve('/kuis/[mode]/[surah]', { mode: 'sebelum-ayat', surah: String(s.number) }))}
		onBack={() => void goto(resolve('/murojaah'))}
	/>
{:else}
	<div
		class="mx-auto max-w-lg rounded-2xl border border-stone-200/90 bg-white p-8 text-center shadow-xs dark:border-emerald-900/70 dark:bg-[#111a16]"
	>
		<h2 class="text-xl font-bold text-stone-900 dark:text-stone-50">Surat tidak ditemukan</h2>
		<p class="mt-2 text-sm text-stone-500 dark:text-stone-400">
			Pilih surat dari daftar yang tersedia untuk memulai murojaah.
		</p>
		<a
			href={resolve('/murojaah')}
			class="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
		>
			Kembali ke Daftar Surat
		</a>
	</div>
{/if}
