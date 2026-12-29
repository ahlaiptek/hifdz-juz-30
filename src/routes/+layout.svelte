<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { progressStore } from '#lib/stores/progress.svelte.ts';
	import { melanjutkanAyatStore } from '#lib/stores/melanjutkanAyat.svelte.ts';
	import { hafalUrutanStore } from '#lib/stores/hafalUrutan.svelte.ts';
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		progressStore.init();
		melanjutkanAyatStore.init();
		hafalUrutanStore.init();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="islamic-pattern flex min-h-screen flex-col">
	<!-- Top Navigation -->
	<header
		class="sticky top-0 z-20 border-b border-stone-200/80 bg-[#faf8f4]/90 backdrop-blur-md dark:border-emerald-900/60 dark:bg-[#0b1411]/90"
	>
		<div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
			<a href={resolve('/')} class="flex items-center gap-3 text-left">
				<div
					class="font-arabic flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xl font-bold text-white shadow-sm"
				>
					٣٠
				</div>
				<div>
					<h1
						class="text-base font-extrabold tracking-tight text-stone-900 sm:text-lg dark:text-stone-50"
					>
						Hifdz Juz 30
					</h1>
					<p class="font-arabic text-xs text-emerald-700 dark:text-emerald-400">
						حِفْظُ وَمُرَاجَعَةُ جُزْءِ عَمَّ
					</p>
				</div>
			</a>

			<div class="flex items-center gap-2 sm:gap-3">
				<div
					class="hidden items-center gap-1.5 rounded-full bg-amber-100/90 px-3 py-1 text-xs font-bold text-amber-800 sm:inline-flex dark:bg-amber-900/40 dark:text-amber-300"
				>
					<span>⚡</span>
					<span>{progressStore.state.totalXp} XP</span>
				</div>
				<div
					class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
				>
					<span>📖</span>
					<span>{progressStore.memorizedCount}/37 Hafal</span>
				</div>
				<button
					type="button"
					onclick={() => progressStore.toggleTheme()}
					aria-label="Ganti tema"
					class="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-base ring-1 ring-stone-200 transition hover:bg-stone-50 dark:bg-emerald-950/70 dark:ring-emerald-800/70 dark:hover:bg-emerald-900/70"
				>
					{progressStore.state.theme === 'dark' ? '☀️' : '🌙'}
				</button>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
		{@render children()}
	</main>
</div>
