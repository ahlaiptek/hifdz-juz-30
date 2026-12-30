<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { progressStore } from '#lib/stores/progress.svelte.ts';
	import { juzStore } from '#lib/stores/juz.svelte.ts';
	import { murojaahPrefsStore } from '#lib/stores/murojaah.svelte.ts';
	import { melanjutkanAyatStore } from '#lib/stores/melanjutkanAyat.svelte.ts';
	import { hafalUrutanStore } from '#lib/stores/hafalUrutan.svelte.ts';
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const pathname = $derived(page.url.pathname);

	onMount(() => {
		juzStore.init();
		progressStore.init();
		murojaahPrefsStore.init();
		melanjutkanAyatStore.init();
		hafalUrutanStore.init();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="surface-pattern flex min-h-screen flex-col">
	<!-- Top Navigation -->
	<header
		class="sticky top-0 z-30 border-b border-stone-200/80 bg-[#f8f7f4]/80 backdrop-blur-xl dark:border-emerald-950/90 dark:bg-[#090f0d]/80"
	>
		<div class="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
			<!-- Brand Logo -->
			<a
				href={resolve('/')}
				class="group flex shrink-0 items-center gap-3 text-left focus:outline-none"
			>
				<div
					class="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-900 shadow-xs ring-1 ring-emerald-950/15 transition duration-200 group-hover:scale-[1.03] group-hover:shadow-sm dark:from-emerald-500 dark:to-emerald-800 dark:ring-emerald-400/20"
				>
					<svg class="h-6 w-6" viewBox="0 0 64 64" fill="none" aria-hidden="true">
						<rect
							x="17"
							y="17"
							width="30"
							height="30"
							rx="4"
							stroke="#a7f3d0"
							stroke-opacity="0.35"
							stroke-width="2"
						/>
						<rect
							x="17"
							y="17"
							width="30"
							height="30"
							rx="4"
							transform="rotate(45 32 32)"
							stroke="#a7f3d0"
							stroke-opacity="0.35"
							stroke-width="2"
						/>
						<path
							d="M19 24.5C19 23.3954 19.8954 22.5 21 22.5H28C30.2091 22.5 32 24.2909 32 26.5V43C32 41.3431 30.6569 40 29 40H21C19.8954 40 19 39.1046 19 38V24.5Z"
							fill="#ffffff"
						/>
						<path
							d="M45 24.5C45 23.3954 44.1046 22.5 43 22.5H36C33.7909 22.5 32 24.2909 32 26.5V43C32 41.3431 33.3431 40 35 40H43C44.1046 40 45 39.1046 45 38V24.5Z"
							fill="#d1fae5"
						/>
						<circle cx="32" cy="15.5" r="2.2" fill="#fbbf24" />
					</svg>
				</div>

				<div class="leading-none">
					<h1
						class="text-[15px] font-bold tracking-tight text-stone-900 sm:text-base dark:text-stone-50"
					>
						Hifdz Al-Qur'an
					</h1>
					<p class="font-arabic mt-1 text-[11px] text-emerald-700/90 dark:text-emerald-400/90">
						حِفْظُ وَمُرَاجَعَةُ الْقُرْآنِ
					</p>
				</div>
			</a>

			<!-- Center Segmented Navigation (Desktop) -->
			<nav
				class="hidden items-center gap-1 rounded-xl border border-stone-200/80 bg-stone-100/70 p-1 md:flex dark:border-emerald-900/60 dark:bg-[#111a16]"
				aria-label="Navigasi utama"
			>
				<a
					href={resolve('/')}
					class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {pathname === '/'
						? 'bg-white text-stone-900 shadow-xs dark:bg-emerald-900/80 dark:text-emerald-50'
						: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
				>
					Beranda
				</a>
				<a
					href={resolve('/murojaah')}
					class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {pathname.startsWith(
						'/murojaah'
					)
						? 'bg-white text-stone-900 shadow-xs dark:bg-emerald-900/80 dark:text-emerald-50'
						: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
				>
					Murojaah
				</a>
				<a
					href={resolve('/hafal-urutan')}
					class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {pathname.startsWith(
						'/hafal-urutan'
					)
						? 'bg-white text-stone-900 shadow-xs dark:bg-emerald-900/80 dark:text-emerald-50'
						: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
				>
					Urutan Surat
				</a>
				<a
					href={resolve('/kuis/[mode]', { mode: 'melanjutkan-ayat' })}
					class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {pathname.startsWith(
						'/kuis'
					)
						? 'bg-white text-stone-900 shadow-xs dark:bg-emerald-900/80 dark:text-emerald-50'
						: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
				>
					Kuis
				</a>
			</nav>

			<!-- Right Status & Theme Controls -->
			<div class="flex shrink-0 items-center gap-2">
				<div
					class="flex items-center divide-x divide-stone-200/80 rounded-xl border border-stone-200/80 bg-white/90 text-xs font-semibold tabular-nums dark:divide-emerald-900/70 dark:border-emerald-900/70 dark:bg-[#111a16]"
				>
					<div
						class="hidden items-center gap-1.5 px-2.5 py-1.5 text-amber-700 sm:flex dark:text-amber-300"
					>
						<svg
							class="h-3.5 w-3.5 text-amber-500"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2.2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
						</svg>
						<span>{progressStore.state.totalXp} XP</span>
					</div>
					<div
						class="flex items-center gap-1.5 px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300"
					>
						<svg
							class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2.2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
							<path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
						</svg>
						<span>{progressStore.memorizedCount}/37 Hafal</span>
					</div>
				</div>

				<button
					type="button"
					onclick={() => progressStore.toggleTheme()}
					aria-label="Ganti tema"
					class="flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-stone-200/80 bg-white/90 text-stone-600 transition hover:bg-stone-50 hover:text-stone-900 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-300 dark:hover:bg-emerald-950 dark:hover:text-stone-100"
				>
					{#if progressStore.state.theme === 'dark'}
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<circle cx="12" cy="12" r="4" />
							<path d="M12 2v2" />
							<path d="M12 20v2" />
							<path d="m4.93 4.93 1.41 1.41" />
							<path d="m17.66 17.66 1.41 1.41" />
							<path d="M2 12h2" />
							<path d="M20 12h2" />
							<path d="m6.34 17.66-1.41 1.41" />
							<path d="m19.07 4.93-1.41 1.41" />
						</svg>
					{:else}
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
						</svg>
					{/if}
				</button>
			</div>
		</div>

		<!-- Mobile Compact Navigation -->
		<nav
			class="flex items-center justify-around border-t border-stone-200/70 px-2 py-1.5 md:hidden dark:border-emerald-950/80"
			aria-label="Navigasi mobile"
		>
			<a
				href={resolve('/')}
				class="rounded-lg px-3 py-1 text-xs font-semibold transition {pathname === '/'
					? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
					: 'text-stone-600 dark:text-stone-400'}"
			>
				Beranda
			</a>
			<a
				href={resolve('/murojaah')}
				class="rounded-lg px-3 py-1 text-xs font-semibold transition {pathname.startsWith(
					'/murojaah'
				)
					? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
					: 'text-stone-600 dark:text-stone-400'}"
			>
				Murojaah
			</a>
			<a
				href={resolve('/hafal-urutan')}
				class="rounded-lg px-3 py-1 text-xs font-semibold transition {pathname.startsWith(
					'/hafal-urutan'
				)
					? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
					: 'text-stone-600 dark:text-stone-400'}"
			>
				Urutan
			</a>
			<a
				href={resolve('/kuis/[mode]', { mode: 'melanjutkan-ayat' })}
				class="rounded-lg px-3 py-1 text-xs font-semibold transition {pathname.startsWith('/kuis')
					? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
					: 'text-stone-600 dark:text-stone-400'}"
			>
				Kuis
			</a>
		</nav>
	</header>

	<!-- Main Content -->
	<main class="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
		{@render children()}
	</main>

	<!-- Subtle Footer -->
	<footer class="border-t border-stone-200/70 py-5 dark:border-emerald-950/70">
		<div
			class="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-xs text-stone-500 sm:flex-row sm:px-6 dark:text-stone-500"
		>
			<p>Hifdz Al-Qur'an — Murojaah &amp; Latihan Hafalan Al-Qur'an</p>
			<p>Progres tersimpan otomatis di perangkat Anda</p>
		</div>
	</footer>
</div>
