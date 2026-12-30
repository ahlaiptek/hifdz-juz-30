<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { Surah } from '#lib/data/index.ts';
	import SurahPicker from '#lib/components/SurahPicker.svelte';
	import { juzStore } from '#lib/stores/juz.svelte.ts';

	function handleSelect(surah: Surah) {
		void goto(resolve('/murojaah/[surah]', { surah: String(surah.number) }));
	}
</script>

<SurahPicker
	title="Pilih Surat — Murojaah {juzStore.meta.title}"
	subtitle="Pilih surat untuk membaca dan menguji hafalan secara mandiri"
	onSelect={handleSelect}
	onBack={() => void goto(resolve('/'))}
/>
