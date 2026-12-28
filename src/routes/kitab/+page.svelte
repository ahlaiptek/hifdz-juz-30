<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { KITABS, type KitabAccent } from '#lib/data/mutun.ts';
	import { kitabPrefsStore } from '#lib/stores/kitab.svelte.ts';

	onMount(() => {
		kitabPrefsStore.init();
	});

	const ACCENT_BADGES: Record<KitabAccent, string> = {
		amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
		emerald: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
		sky: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300',
		violet: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-300',
		rose: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300'
	};
</script>

<div class="mx-auto w-full max-w-5xl space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<a
				href={resolve('/')}
				class="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
			>
				<span>&larr;</span>
				<span>Kembali ke Beranda</span>
			</a>
			<h2 class="mt-2 text-2xl font-extrabold text-stone-900 sm:text-3xl dark:text-stone-50">
				Nadzom & Matan Kitab (Arab)
			</h2>
			<p class="mt-1 text-xs text-stone-600 sm:text-sm dark:text-stone-400">
				Pilih kitab klasik (teks Arab saja) untuk dibaca, dibagi per bait/bab, dan diuji hafalannya.
			</p>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
		{#each KITABS as kitab (kitab.slug)}
			<a
				href={resolve('/kitab/[slug]', { slug: kitab.slug })}
				class="group flex flex-col justify-between rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-stone-200/80 transition hover:-translate-y-1 hover:shadow-md hover:ring-emerald-400 dark:bg-emerald-950/40 dark:ring-emerald-800/60 dark:hover:ring-emerald-500"
			>
				<div>
					<div class="flex items-center justify-between gap-2">
						<span
							class="rounded-full px-2.5 py-1 text-[11px] font-bold {ACCENT_BADGES[
								kitab.accent
							]}"
						>
							{kitab.category}
						</span>
						{#if kitabPrefsStore.state.memorizedByKitab[kitab.slug]}
							<span
								class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
							>
								✓ Hafal
							</span>
						{/if}
					</div>

					<p
						class="font-arabic mt-4 text-right text-2xl font-bold text-stone-900 dark:text-stone-50"
						dir="rtl"
					>
						{kitab.arabicTitle}
					</p>
					<h3 class="mt-2 text-base font-extrabold text-stone-800 dark:text-stone-100">
						{kitab.title}
					</h3>
					<p class="font-arabic mt-1 text-right text-sm text-stone-500 dark:text-stone-400" dir="rtl">
						{kitab.authorArabic}
					</p>
				</div>

				<div
					class="mt-5 flex items-center justify-between border-t border-stone-100 pt-3.5 text-xs font-bold dark:border-emerald-900/50"
				>
					<span class="text-stone-500 dark:text-stone-400">
						{kitab.totalItems} {kitab.kind === 'nadzom' ? 'Bait' : 'Pasal'}
						{#if kitab.sections.length > 1}
							• {kitab.sections.length} Bab
						{/if}
					</span>
					<span
						class="text-emerald-700 transition group-hover:translate-x-1 dark:text-emerald-400"
					>
						Baca &rarr;
					</span>
				</div>
			</a>
		{/each}
	</div>
</div>
