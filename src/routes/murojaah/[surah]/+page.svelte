<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import MurojaahReader from '#lib/components/MurojaahReader.svelte';
	import { getSurahByNumber } from '#lib/data/juz30.ts';

	const surah = $derived(getSurahByNumber(Number(page.params.surah)));
</script>

{#if surah}
	<MurojaahReader
		{surah}
		onSelectSurah={(s) =>
			void goto(resolve('/murojaah/[surah]', { surah: String(s.number) }))}
		onStartLanjutan={(s) =>
			void goto(
				resolve('/kuis/[mode]/[surah]', { mode: 'lanjutan-ayat', surah: String(s.number) })
			)}
		onStartSebelum={(s) =>
			void goto(
				resolve('/kuis/[mode]/[surah]', { mode: 'sebelum-ayat', surah: String(s.number) })
			)}
		onBack={() => void goto(resolve('/murojaah'))}
	/>
{:else}
	<div
		class="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-stone-200 dark:bg-emerald-950/50 dark:ring-emerald-800/60"
	>
		<h2 class="text-xl font-extrabold text-stone-900 dark:text-stone-50">
			Surat tidak ditemukan
		</h2>
		<p class="mt-2 text-sm text-stone-600 dark:text-stone-400">
			Pilih surat dari daftar Juz 30 (78–114) untuk memulai murojaah.
		</p>
		<a
			href={resolve('/murojaah')}
			class="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
		>
			Kembali ke Daftar Surat
		</a>
	</div>
{/if}
