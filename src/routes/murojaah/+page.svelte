<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { Surah } from '#lib/data/juz30.ts';
	import SurahPicker from '#lib/components/SurahPicker.svelte';

	function handleSelect(surah: Surah) {
		void goto(resolve('/murojaah/[surah]', { surah: String(surah.number) }));
	}
</script>

<SurahPicker
	title="Pilih Surat — Murojaah Juz 30"
	subtitle="Pilih surat untuk membaca dan menguji hafalan secara mandiri"
	onSelect={handleSelect}
	onBack={() => void goto(resolve('/'))}
/>
