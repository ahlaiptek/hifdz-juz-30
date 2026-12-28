<script lang="ts">
	import { onMount } from 'svelte';
	import { toArabicDigits } from '#lib/data/juz30.ts';
	import { KITABS, type Kitab, type KitabAccent, type KitabItem } from '#lib/data/mutun.ts';
	import { shuffleAyahs } from '#lib/murojaah/grouping.ts';
	import { kitabPrefsStore, type KitabViewMode } from '#lib/stores/kitab.svelte.ts';

	interface Props {
		kitab: Kitab;
		onSelectKitab: (kitab: Kitab) => void;
		onBack: () => void;
	}

	interface ItemColorTheme {
		row: string;
		card: string;
		inline: string;
		badge: string;
		text: string;
		ornament: string;
	}

	const COLOR_THEMES: ItemColorTheme[] = [
		{
			row: 'bg-emerald-50/55 border-r-4 border-emerald-500 hover:bg-emerald-50 dark:bg-emerald-950/35 dark:border-emerald-400 dark:hover:bg-emerald-900/30',
			card: 'bg-emerald-50/70 ring-1 ring-emerald-200/90 border-t-4 border-emerald-500 hover:bg-emerald-50 dark:bg-emerald-950/40 dark:ring-emerald-800/70 dark:border-emerald-400',
			inline:
				'bg-emerald-100/70 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:hover:bg-emerald-900/60',
			badge:
				'bg-emerald-100 text-emerald-800 ring-emerald-300 dark:bg-emerald-900/70 dark:text-emerald-200 dark:ring-emerald-700',
			text: 'text-emerald-950 dark:text-emerald-100',
			ornament: 'text-emerald-600 dark:text-emerald-400'
		},
		{
			row: 'bg-sky-50/55 border-r-4 border-sky-500 hover:bg-sky-50 dark:bg-sky-950/35 dark:border-sky-400 dark:hover:bg-sky-900/30',
			card: 'bg-sky-50/70 ring-1 ring-sky-200/90 border-t-4 border-sky-500 hover:bg-sky-50 dark:bg-sky-950/40 dark:ring-sky-800/70 dark:border-sky-400',
			inline: 'bg-sky-100/70 hover:bg-sky-100 dark:bg-sky-900/40 dark:hover:bg-sky-900/60',
			badge:
				'bg-sky-100 text-sky-800 ring-sky-300 dark:bg-sky-900/70 dark:text-sky-200 dark:ring-sky-700',
			text: 'text-sky-950 dark:text-sky-100',
			ornament: 'text-sky-600 dark:text-sky-400'
		},
		{
			row: 'bg-amber-50/55 border-r-4 border-amber-500 hover:bg-amber-50 dark:bg-amber-950/35 dark:border-amber-400 dark:hover:bg-amber-900/30',
			card: 'bg-amber-50/70 ring-1 ring-amber-200/90 border-t-4 border-amber-500 hover:bg-amber-50 dark:bg-amber-950/40 dark:ring-amber-800/70 dark:border-amber-400',
			inline:
				'bg-amber-100/70 hover:bg-amber-100 dark:bg-amber-900/40 dark:hover:bg-amber-900/60',
			badge:
				'bg-amber-100 text-amber-800 ring-amber-300 dark:bg-amber-900/70 dark:text-amber-200 dark:ring-amber-700',
			text: 'text-amber-950 dark:text-amber-100',
			ornament: 'text-amber-600 dark:text-amber-400'
		},
		{
			row: 'bg-rose-50/55 border-r-4 border-rose-500 hover:bg-rose-50 dark:bg-rose-950/35 dark:border-rose-400 dark:hover:bg-rose-900/30',
			card: 'bg-rose-50/70 ring-1 ring-rose-200/90 border-t-4 border-rose-500 hover:bg-rose-50 dark:bg-rose-950/40 dark:ring-rose-800/70 dark:border-rose-400',
			inline: 'bg-rose-100/70 hover:bg-rose-100 dark:bg-rose-900/40 dark:hover:bg-rose-900/60',
			badge:
				'bg-rose-100 text-rose-800 ring-rose-300 dark:bg-rose-900/70 dark:text-rose-200 dark:ring-rose-700',
			text: 'text-rose-950 dark:text-rose-100',
			ornament: 'text-rose-600 dark:text-rose-400'
		},
		{
			row: 'bg-violet-50/55 border-r-4 border-violet-500 hover:bg-violet-50 dark:bg-violet-950/35 dark:border-violet-400 dark:hover:bg-violet-900/30',
			card: 'bg-violet-50/70 ring-1 ring-violet-200/90 border-t-4 border-violet-500 hover:bg-violet-50 dark:bg-violet-950/40 dark:ring-violet-800/70 dark:border-violet-400',
			inline:
				'bg-violet-100/70 hover:bg-violet-100 dark:bg-violet-900/40 dark:hover:bg-violet-900/60',
			badge:
				'bg-violet-100 text-violet-800 ring-violet-300 dark:bg-violet-900/70 dark:text-violet-200 dark:ring-violet-700',
			text: 'text-violet-950 dark:text-violet-100',
			ornament: 'text-violet-600 dark:text-violet-400'
		},
		{
			row: 'bg-teal-50/55 border-r-4 border-teal-500 hover:bg-teal-50 dark:bg-teal-950/35 dark:border-teal-400 dark:hover:bg-teal-900/30',
			card: 'bg-teal-50/70 ring-1 ring-teal-200/90 border-t-4 border-teal-500 hover:bg-teal-50 dark:bg-teal-950/40 dark:ring-teal-800/70 dark:border-teal-400',
			inline: 'bg-teal-100/70 hover:bg-teal-100 dark:bg-teal-900/40 dark:hover:bg-teal-900/60',
			badge:
				'bg-teal-100 text-teal-800 ring-teal-300 dark:bg-teal-900/70 dark:text-teal-200 dark:ring-teal-700',
			text: 'text-teal-950 dark:text-teal-100',
			ornament: 'text-teal-600 dark:text-teal-400'
		},
		{
			row: 'bg-indigo-50/55 border-r-4 border-indigo-500 hover:bg-indigo-50 dark:bg-indigo-950/35 dark:border-indigo-400 dark:hover:bg-indigo-900/30',
			card: 'bg-indigo-50/70 ring-1 ring-indigo-200/90 border-t-4 border-indigo-500 hover:bg-indigo-50 dark:bg-indigo-950/40 dark:ring-indigo-800/70 dark:border-indigo-400',
			inline:
				'bg-indigo-100/70 hover:bg-indigo-100 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60',
			badge:
				'bg-indigo-100 text-indigo-800 ring-indigo-300 dark:bg-indigo-900/70 dark:text-indigo-200 dark:ring-indigo-700',
			text: 'text-indigo-950 dark:text-indigo-100',
			ornament: 'text-indigo-600 dark:text-indigo-400'
		},
		{
			row: 'bg-orange-50/55 border-r-4 border-orange-500 hover:bg-orange-50 dark:bg-orange-950/35 dark:border-orange-400 dark:hover:bg-orange-900/30',
			card: 'bg-orange-50/70 ring-1 ring-orange-200/90 border-t-4 border-orange-500 hover:bg-orange-50 dark:bg-orange-950/40 dark:ring-orange-800/70 dark:border-orange-400',
			inline:
				'bg-orange-100/70 hover:bg-orange-100 dark:bg-orange-900/40 dark:hover:bg-orange-900/60',
			badge:
				'bg-orange-100 text-orange-800 ring-orange-300 dark:bg-orange-900/70 dark:text-orange-200 dark:ring-orange-700',
			text: 'text-orange-950 dark:text-orange-100',
			ornament: 'text-orange-600 dark:text-orange-400'
		}
	];

	const NEUTRAL_THEME: ItemColorTheme = {
		row: 'hover:bg-stone-50 dark:hover:bg-emerald-900/20',
		card: 'bg-stone-50/60 ring-1 ring-stone-200/80 hover:bg-stone-100/60 dark:bg-emerald-950/30 dark:ring-emerald-800/60',
		inline: 'hover:bg-stone-100 dark:hover:bg-emerald-900/40',
		badge:
			'bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-900/60 dark:text-emerald-300 dark:ring-emerald-700/60',
		text: 'text-stone-900 dark:text-stone-50',
		ornament: 'text-emerald-600 dark:text-emerald-400'
	};

	const BANNER_GRADIENTS: Record<KitabAccent, string> = {
		amber: 'from-amber-800 via-amber-900 to-stone-950',
		emerald: 'from-emerald-800 via-emerald-900 to-teal-950',
		sky: 'from-sky-800 via-sky-900 to-slate-950',
		violet: 'from-violet-800 via-indigo-900 to-slate-950',
		rose: 'from-rose-800 via-rose-900 to-stone-950'
	};

	const VIEW_MODES: { id: KitabViewMode; label: string }[] = [
		{ id: 'bait', label: 'Bait / Daftar' },
		{ id: 'grid', label: 'Grid' },
		{ id: 'mushaf', label: 'Kitab / Mushaf' },
		{ id: 'acak', label: 'Acak' }
	];

	const PRESET_SIZES = [5, 10] as const;

	let { kitab, onSelectKitab, onBack }: Props = $props();

	let revealedItems = $state<Record<number, boolean>>({});
	let customSizeInput = $state('5');

	onMount(() => {
		kitabPrefsStore.init();
		if (kitabPrefsStore.state.groupSize !== null) {
			customSizeInput = String(kitabPrefsStore.state.groupSize);
		}
	});

	const viewMode = $derived(kitabPrefsStore.state.viewMode);
	const colorful = $derived(kitabPrefsStore.state.colorful);
	const hideMode = $derived(kitabPrefsStore.state.hideMode);
	const groupSize = $derived(kitabPrefsStore.state.groupSize);
	const shuffleSeed = $derived(kitabPrefsStore.state.shuffleSeed);
	const isMemorized = $derived(Boolean(kitabPrefsStore.state.memorizedByKitab[kitab.slug]));

	const kitabIndex = $derived(KITABS.findIndex((k) => k.slug === kitab.slug));
	const prevKitab = $derived(kitabIndex > 0 ? KITABS[kitabIndex - 1] : null);
	const nextKitab = $derived(
		kitabIndex >= 0 && kitabIndex < KITABS.length - 1 ? KITABS[kitabIndex + 1] : null
	);

	const rawSelectedSection = $derived(
		kitabPrefsStore.state.selectedSectionByKitab[kitab.slug] ?? null
	);
	const selectedSection = $derived(
		rawSelectedSection !== null &&
			kitab.sections.some((s) => s.number === rawSelectedSection)
			? rawSelectedSection
			: null
	);

	const activeSections = $derived(
		selectedSection !== null
			? kitab.sections.filter((s) => s.number === selectedSection)
			: kitab.sections
	);

	interface RenderChunk {
		id: string;
		sectionTitle: string;
		startNum: number;
		endNum: number;
		items: KitabItem[];
	}

	const renderChunks = $derived.by<RenderChunk[]>(() => {
		const chunks: RenderChunk[] = [];
		for (const sec of activeSections) {
			const baseItems =
				viewMode === 'acak'
					? (shuffleAyahs(sec.items, shuffleSeed + sec.number * 17) as KitabItem[])
					: sec.items;

			if (groupSize === null || groupSize <= 0 || baseItems.length <= groupSize) {
				chunks.push({
					id: `${sec.number}-0`,
					sectionTitle: sec.arabicTitle,
					startNum: baseItems[0]?.number ?? 1,
					endNum: baseItems[baseItems.length - 1]?.number ?? 1,
					items: baseItems
				});
			} else {
				const size = Math.max(1, Math.floor(groupSize));
				for (let i = 0; i < baseItems.length; i += size) {
					const slice = baseItems.slice(i, i + size);
					chunks.push({
						id: `${sec.number}-${i}`,
						sectionTitle: sec.arabicTitle,
						startNum: slice[0].number,
						endNum: slice[slice.length - 1].number,
						items: slice
					});
				}
			}
		}
		return chunks;
	});

	function getTheme(num: number): ItemColorTheme {
		if (!colorful) return NEUTRAL_THEME;
		return COLOR_THEMES[(num - 1) % COLOR_THEMES.length];
	}

	function toggleReveal(num: number) {
		if (!hideMode) return;
		revealedItems = { ...revealedItems, [num]: !revealedItems[num] };
	}

	function setGrouping(size: number | null) {
		kitabPrefsStore.setGroupSize(size);
		if (size !== null) {
			customSizeInput = String(size);
		}
	}

	function handleCustomSize(event: Event) {
		const value = (event.currentTarget as HTMLInputElement).value;
		customSizeInput = value;
		const parsed = Number.parseInt(value, 10);
		if (Number.isFinite(parsed) && parsed >= 1) {
			kitabPrefsStore.setGroupSize(Math.min(parsed, kitab.totalItems));
		}
	}

	function switchKitab(target: Kitab) {
		revealedItems = {};
		onSelectKitab(target);
	}
</script>

{#snippet baitOrMatanContent(item: KitabItem)}
	<span
		class="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 {getTheme(
			item.number
		).badge}"
	>
		{item.number}
	</span>

	{#if kitab.kind === 'nadzom' && item.syatr1 && item.syatr2}
		<div
			class="font-quran grid flex-1 grid-cols-1 items-center gap-1.5 text-right text-xl leading-[2.2] transition sm:text-2xl md:grid-cols-[1fr_auto_1fr] md:gap-4 {getTheme(
				item.number
			).text} {hideMode && !revealedItems[item.number] ? 'select-none blur-md opacity-40' : ''}"
			dir="rtl"
		>
			<p class="text-right">{item.syatr1}</p>
			<span class="hidden text-base md:inline {getTheme(item.number).ornament}">۞</span>
			<p class="text-left md:text-left">{item.syatr2}</p>
		</div>
	{:else}
		<p
			class="font-quran flex-1 text-right text-xl leading-[2.3] transition sm:text-2xl {getTheme(
				item.number
			).text} {hideMode && !revealedItems[item.number] ? 'select-none blur-md opacity-40' : ''}"
			dir="rtl"
		>
			{item.text}
		</p>
	{/if}
{/snippet}

<div class="mx-auto w-full max-w-5xl space-y-6">
	<!-- Top Bar -->
	<div class="flex flex-wrap items-center justify-between gap-3">
		<button
			type="button"
			onclick={onBack}
			class="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
		>
			<span>&larr;</span>
			<span>Daftar Kitab</span>
		</button>

		<div class="flex flex-wrap items-center gap-2">
			<button
				type="button"
				onclick={() => kitabPrefsStore.setColorful(!colorful)}
				class="rounded-xl px-3.5 py-2 text-xs font-bold transition {colorful
					? 'bg-violet-600 text-white shadow-sm hover:bg-violet-700'
					: 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-200 dark:ring-emerald-800'}"
			>
				{colorful ? '🎨 Warna: Aktif' : '🎨 Warna: Polos'}
			</button>

			<button
				type="button"
				onclick={() => {
					kitabPrefsStore.setHideMode(!hideMode);
					revealedItems = {};
				}}
				class="rounded-xl px-3.5 py-2 text-xs font-bold transition {hideMode
					? 'bg-amber-500 text-white shadow-sm hover:bg-amber-600'
					: 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-200 dark:ring-emerald-800'}"
			>
				{hideMode ? '👁 Tampilkan Semua' : '🙈 Mode Uji Hafalan'}
			</button>

			<button
				type="button"
				onclick={() => kitabPrefsStore.toggleMemorized(kitab.slug)}
				class="rounded-xl px-3.5 py-2 text-xs font-bold transition {isMemorized
					? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
					: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-900/50 dark:text-emerald-300 dark:ring-emerald-700'}"
			>
				{isMemorized ? '✓ Sudah Hafal' : 'Tandai Sudah Hafal'}
			</button>
		</div>
	</div>

	<!-- Kitab Hero Banner -->
	<div
		class="rounded-3xl bg-gradient-to-br {BANNER_GRADIENTS[
			kitab.accent
		]} p-6 text-center text-white shadow-lg sm:p-8"
	>
		<div class="mb-2 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-white/80">
			<span class="rounded-full bg-white/15 px-2.5 py-0.5 uppercase tracking-wider">
				{kitab.kind}
			</span>
			<span>•</span>
			<span>{kitab.category}</span>
			<span>•</span>
			<span>{kitab.totalItems} {kitab.kind === 'nadzom' ? 'Bait' : 'Pasal/Poin'}</span>
			{#if kitab.sections.length > 1}
				<span>•</span>
				<span>{kitab.sections.length} Bab</span>
			{/if}
		</div>

		<h2 class="font-arabic text-3xl font-bold sm:text-5xl" dir="rtl">
			{kitab.arabicTitle}
		</h2>
		<p class="font-arabic mt-2 text-base text-white/80 sm:text-lg" dir="rtl">
			{kitab.authorArabic}
		</p>
	</div>

	<!-- Controls Panel -->
	<div
		class="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200/80 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
	>
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div class="flex flex-wrap items-center gap-1.5">
				<span class="mr-1 text-xs font-bold text-stone-600 dark:text-stone-300">
					Tampilan:
				</span>
				{#each VIEW_MODES as mode (mode.id)}
					<button
						type="button"
						onclick={() => kitabPrefsStore.setViewMode(mode.id)}
						class="rounded-lg px-3 py-1.5 text-xs font-bold transition {viewMode === mode.id
							? 'bg-emerald-600 text-white shadow-sm'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-200 dark:hover:bg-emerald-900'}"
					>
						{mode.label}
					</button>
				{/each}
			</div>

			{#if viewMode === 'acak'}
				<button
					type="button"
					onclick={() => kitabPrefsStore.reshuffle()}
					class="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800 ring-1 ring-amber-300 transition hover:bg-amber-200 dark:bg-amber-900/50 dark:text-amber-200 dark:ring-amber-700"
				>
					🔀 Acak Ulang
				</button>
			{/if}
		</div>

		<!-- Split per X Bait/Paragraf -->
		<div
			class="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3 dark:border-emerald-900/50"
		>
			<div class="flex flex-wrap items-center gap-2">
				<span class="text-xs font-bold text-stone-600 dark:text-stone-300">
					Bagi Per:
				</span>
				<button
					type="button"
					onclick={() => setGrouping(null)}
					class="rounded-lg px-3 py-1.5 text-xs font-bold transition {groupSize === null
						? 'bg-emerald-600 text-white shadow-sm'
						: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-200 dark:hover:bg-emerald-900'}"
				>
					Semua
				</button>
				{#each PRESET_SIZES as preset (preset)}
					<button
						type="button"
						onclick={() => setGrouping(preset)}
						class="rounded-lg px-3 py-1.5 text-xs font-bold transition {groupSize === preset
							? 'bg-emerald-600 text-white shadow-sm'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-200 dark:hover:bg-emerald-900'}"
					>
						Per {preset}
					</button>
				{/each}
			</div>

			<label
				class="flex items-center gap-2 text-xs font-semibold text-stone-600 dark:text-stone-300"
			>
				<span>Custom:</span>
				<input
					type="number"
					min="1"
					max={kitab.totalItems}
					value={customSizeInput}
					oninput={handleCustomSize}
					aria-label="Jumlah bait per bagian"
					class="w-16 rounded-lg border-stone-300 bg-stone-50 px-2 py-1 text-center text-xs font-bold text-stone-900 focus:border-emerald-500 focus:ring-emerald-500 dark:border-emerald-700 dark:bg-emerald-900/60 dark:text-stone-100"
				/>
				<span>{kitab.kind === 'nadzom' ? 'bait' : 'poin'}</span>
			</label>
		</div>

		<!-- Section / Bab Filter (for multi-section kitab) -->
		{#if kitab.sections.length > 1}
			<div
				class="flex flex-wrap items-center gap-1.5 border-t border-stone-100 pt-3 dark:border-emerald-900/50"
				dir="rtl"
			>
				<button
					type="button"
					onclick={() => kitabPrefsStore.setSelectedSection(kitab.slug, null)}
					class="rounded-lg px-2.5 py-1 text-xs font-bold transition {selectedSection ===
					null
						? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-800/70 dark:text-emerald-100 dark:ring-emerald-600'
						: 'bg-stone-50 text-stone-600 hover:bg-stone-100 dark:bg-emerald-950/50 dark:text-stone-300 dark:hover:bg-emerald-900/40'}"
				>
					الكل ({kitab.sections.length})
				</button>
				{#each kitab.sections as sec (sec.number)}
					<button
						type="button"
						onclick={() => kitabPrefsStore.setSelectedSection(kitab.slug, sec.number)}
						class="font-arabic rounded-lg px-2.5 py-1 text-sm font-bold transition {selectedSection ===
						sec.number
							? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-800/70 dark:text-emerald-100 dark:ring-emerald-600'
							: 'bg-stone-50 text-stone-700 hover:bg-stone-100 dark:bg-emerald-950/50 dark:text-stone-300 dark:hover:bg-emerald-900/40'}"
					>
						{sec.arabicTitle}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	{#if hideMode}
		<p class="text-center text-xs font-medium text-amber-700 dark:text-amber-300">
			Mode Uji Hafalan aktif — ketuk bagian yang disamarkan untuk mengintip bacaan.
		</p>
	{/if}

	<!-- Content Chunks -->
	<div class="space-y-5">
		{#each renderChunks as chunk (chunk.id)}
			<div
				class="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/80 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
			>
				<div
					class="flex items-center justify-between border-b border-stone-100 bg-stone-50/80 px-5 py-3 dark:border-emerald-900/50 dark:bg-emerald-900/30"
				>
					<span class="text-xs font-semibold text-stone-500 dark:text-stone-400">
						#{chunk.startNum}–{chunk.endNum} ({chunk.items.length})
					</span>
					<h3
						class="font-arabic text-lg font-bold text-emerald-800 dark:text-emerald-200"
						dir="rtl"
					>
						{chunk.sectionTitle}
					</h3>
				</div>

				{#if viewMode === 'mushaf'}
					<div class="p-6 sm:p-8" dir="rtl">
						<p class="font-quran text-justify text-xl leading-[2.6] sm:text-2xl">
							{#each chunk.items as item (item.number)}
								{#if hideMode}
									<button
										type="button"
										onclick={() => toggleReveal(item.number)}
										class="mx-0.5 inline cursor-pointer rounded-lg px-1.5 py-0.5 text-right transition {getTheme(
											item.number
										).inline} {getTheme(item.number).text} {!revealedItems[item.number]
											? 'select-none blur-md opacity-40'
											: ''}"
									>
										{item.text}
										<span class="mx-1 inline-block {getTheme(item.number).ornament}">
											﴿{toArabicDigits(item.number)}﴾
										</span>
									</button>
								{:else}
									<span
										class="mx-0.5 inline rounded-lg px-1.5 py-0.5 transition {getTheme(
											item.number
										).inline} {getTheme(item.number).text}"
									>
										{item.text}
										<span class="mx-1 inline-block {getTheme(item.number).ornament}">
											﴿{toArabicDigits(item.number)}﴾
										</span>
									</span>
								{/if}
							{/each}
						</p>
					</div>
				{:else if viewMode === 'grid'}
					<div
						class="grid gap-3 p-4 sm:p-5 {kitab.kind === 'nadzom'
							? 'grid-cols-1 md:grid-cols-2'
							: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}"
						dir="rtl"
					>
						{#each chunk.items as item (item.number)}
							{#if hideMode}
								<button
									type="button"
									onclick={() => toggleReveal(item.number)}
									dir="ltr"
									class="flex w-full cursor-pointer items-start justify-between gap-3 rounded-2xl p-4 text-left transition {getTheme(
										item.number
									).card}"
								>
									{@render baitOrMatanContent(item)}
								</button>
							{:else}
								<div
									dir="ltr"
									class="flex items-start justify-between gap-3 rounded-2xl p-4 transition {getTheme(
										item.number
									).card}"
								>
									{@render baitOrMatanContent(item)}
								</div>
							{/if}
						{/each}
					</div>
				{:else}
					<div class="divide-y divide-stone-100 dark:divide-emerald-900/50">
						{#each chunk.items as item (item.number)}
							{#if hideMode}
								<button
									type="button"
									onclick={() => toggleReveal(item.number)}
									class="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left transition sm:p-6 {getTheme(
										item.number
									).row}"
								>
									{@render baitOrMatanContent(item)}
								</button>
							{:else}
								<div
									class="flex items-start justify-between gap-4 p-5 transition sm:p-6 {getTheme(
										item.number
									).row}"
								>
									{@render baitOrMatanContent(item)}
								</div>
							{/if}
						{/each}
					</div>
				{/if}
			</div>
		{/each}
	</div>

	<!-- Prev / Next Kitab Navigation -->
	<div class="flex items-center justify-between gap-4 pt-2">
		{#if prevKitab}
			<button
				type="button"
				onclick={() => switchKitab(prevKitab)}
				class="rounded-2xl bg-white px-4 py-3 text-left text-xs font-bold text-stone-700 shadow-sm ring-1 ring-stone-200 transition hover:ring-emerald-400 dark:bg-emerald-950/50 dark:text-stone-200 dark:ring-emerald-800"
			>
				<span class="block text-[10px] text-stone-400">Kitab Sebelumnya</span>
				<span class="font-arabic text-base">{prevKitab.arabicTitle}</span>
			</button>
		{:else}
			<div></div>
		{/if}

		{#if nextKitab}
			<button
				type="button"
				onclick={() => switchKitab(nextKitab)}
				class="rounded-2xl bg-white px-4 py-3 text-right text-xs font-bold text-stone-700 shadow-sm ring-1 ring-stone-200 transition hover:ring-emerald-400 dark:bg-emerald-950/50 dark:text-stone-200 dark:ring-emerald-800"
			>
				<span class="block text-[10px] text-stone-400">Kitab Berikutnya</span>
				<span class="font-arabic text-base">{nextKitab.arabicTitle}</span>
			</button>
		{/if}
	</div>
</div>
