<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import KitabReader from '#lib/components/KitabReader.svelte';
	import { getKitabBySlug } from '#lib/data/mutun.ts';

	const kitab = $derived(getKitabBySlug(page.params.slug ?? ''));
</script>

{#if kitab}
	<KitabReader
		{kitab}
		onSelectKitab={(k) => void goto(resolve('/kitab/[slug]', { slug: k.slug }))}
		onBack={() => void goto(resolve('/kitab'))}
	/>
{:else}
	<div
		class="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-stone-200 dark:bg-emerald-950/50 dark:ring-emerald-800/60"
	>
		<h2 class="text-xl font-extrabold text-stone-900 dark:text-stone-50">
			Kitab tidak ditemukan
		</h2>
		<p class="mt-2 text-sm text-stone-600 dark:text-stone-400">
			Pilih salah satu kitab nadzom atau matan yang tersedia untuk memulai murojaah.
		</p>
		<a
			href={resolve('/kitab')}
			class="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
		>
			Kembali ke Daftar Kitab
		</a>
	</div>
{/if}
