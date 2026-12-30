<script lang="ts">
	import { onMount } from 'svelte';
	import { toArabicDigits, type Surah } from '#lib/data/index.ts';
	import { juzStore } from '#lib/stores/juz.svelte.ts';
	import { hafalUrutanStore } from '#lib/stores/hafalUrutan.svelte.ts';
	import {
		getOrderedSurahs,
		groupSurahs,
		shuffleSurahs,
		type SurahGroup,
		type UrutanStage
	} from '#lib/urutan/process.ts';

	interface Props {
		onExit: () => void;
		onOpenQuiz: () => void;
	}

	let { onExit, onOpenQuiz }: Props = $props();

	let customSizeInput = $state('5');
	let peekedSurahs = $state<Record<number, boolean>>({});

	// Stage 2 (Sambung Urutan) local state
	let sambungIndex = $state(0);
	let sambungRevealed = $state(false);
	let sambungScore = $state(0);
	let sambungFinished = $state(false);

	// Stage 3 (Susun Urutan) local state
	let susunSeed = $state(1);
	let susunPlacedNumbers = $state<number[]>([]);
	let susunMistakes = $state(0);
	let susunWrongSurahNumber = $state<number | null>(null);

	onMount(() => {
		hafalUrutanStore.init();
		if (hafalUrutanStore.state.groupSize !== null) {
			customSizeInput = String(hafalUrutanStore.state.groupSize);
		}
	});

	const juzSurahs = $derived(juzStore.surahs);
	const firstSurahNum = $derived(juzSurahs[0]?.number ?? 1);
	const lastSurahNum = $derived(juzSurahs[juzSurahs.length - 1]?.number ?? 114);
	const orderedSurahs = $derived(getOrderedSurahs(juzSurahs, hafalUrutanStore.state.direction));

	const groups = $derived(groupSurahs(orderedSurahs, hafalUrutanStore.state.groupSize));

	const safeGroupIndex = $derived(
		groups.length === 0 ? 0 : Math.min(hafalUrutanStore.state.selectedGroupIndex, groups.length - 1)
	);

	const activeGroup = $derived<SurahGroup | null>(groups[safeGroupIndex] ?? null);
	const activeSurahs = $derived(activeGroup?.surahs ?? []);

	const isGroupFullyMastered = $derived.by(() => {
		if (activeSurahs.length === 0) return false;
		return activeSurahs.every((s) => Boolean(hafalUrutanStore.state.masteredSurahs[s.number]));
	});

	const masteredInJuzCount = $derived(
		juzSurahs.filter((s) => Boolean(hafalUrutanStore.state.masteredSurahs[s.number])).length
	);
	const masteredPercent = $derived(
		juzSurahs.length > 0 ? Math.round((masteredInJuzCount / juzSurahs.length) * 100) : 0
	);

	// Stage 2 derived values
	const sambungTotalSteps = $derived(Math.max(0, activeSurahs.length - 1));
	const sambungPromptSurah = $derived(activeSurahs[sambungIndex] ?? null);
	const sambungTargetSurah = $derived(activeSurahs[sambungIndex + 1] ?? null);

	// Stage 3 derived values
	const susunShuffledPool = $derived(shuffleSurahs(activeSurahs, susunSeed));
	const susunPlacedSurahs = $derived(
		susunPlacedNumbers
			.map((num) => activeSurahs.find((s) => s.number === num))
			.filter((s): s is Surah => Boolean(s))
	);
	const susunRemainingPool = $derived(
		susunShuffledPool.filter((s) => !susunPlacedNumbers.includes(s.number))
	);
	const susunCompleted = $derived(
		activeSurahs.length > 0 && susunPlacedNumbers.length === activeSurahs.length
	);

	function resetInteractiveStages() {
		sambungIndex = 0;
		sambungRevealed = false;
		sambungScore = 0;
		sambungFinished = false;
		susunPlacedNumbers = [];
		susunMistakes = 0;
		susunWrongSurahNumber = null;
		susunSeed += 1;
	}

	function handleSelectDirection(dir: 'maju' | 'mundur') {
		hafalUrutanStore.setDirection(dir);
		peekedSurahs = {};
		resetInteractiveStages();
	}

	function handleSelectGroupSize(size: number | null) {
		hafalUrutanStore.setGroupSize(size);
		if (size !== null) {
			customSizeInput = String(size);
		}
		peekedSurahs = {};
		resetInteractiveStages();
	}

	function handleCustomSizeInput(value: string) {
		customSizeInput = value;
		const parsed = Number.parseInt(value, 10);
		if (Number.isFinite(parsed) && parsed >= 1) {
			hafalUrutanStore.setGroupSize(parsed);
			peekedSurahs = {};
			resetInteractiveStages();
		}
	}

	function handleSelectGroup(index: number) {
		hafalUrutanStore.setSelectedGroupIndex(index);
		peekedSurahs = {};
		resetInteractiveStages();
	}

	function handleSelectStage(stage: UrutanStage) {
		hafalUrutanStore.setStage(stage);
		if (stage === 'sambung') {
			sambungIndex = 0;
			sambungRevealed = false;
			sambungScore = 0;
			sambungFinished = false;
		} else if (stage === 'susun') {
			susunPlacedNumbers = [];
			susunMistakes = 0;
			susunWrongSurahNumber = null;
			susunSeed += 1;
		}
	}

	function togglePeek(surahNumber: number) {
		peekedSurahs = {
			...peekedSurahs,
			[surahNumber]: !peekedSurahs[surahNumber]
		};
	}

	function handleSambungCheck(isCorrect: boolean) {
		if (!sambungRevealed || sambungFinished || !sambungTargetSurah) return;

		if (isCorrect) {
			sambungScore += 1;
			if (sambungPromptSurah && sambungIndex === 0) {
				hafalUrutanStore.setSurahMastered(sambungPromptSurah.number, true);
			}
			hafalUrutanStore.setSurahMastered(sambungTargetSurah.number, true);
		}

		if (sambungIndex + 1 < sambungTotalSteps) {
			sambungIndex += 1;
			sambungRevealed = false;
		} else {
			sambungFinished = true;
		}
	}

	function handleSusunPick(surah: Surah) {
		if (susunCompleted) return;
		const expectedSurah = activeSurahs[susunPlacedNumbers.length];
		if (!expectedSurah) return;

		if (surah.number === expectedSurah.number) {
			susunWrongSurahNumber = null;
			const nextPlaced = [...susunPlacedNumbers, surah.number];
			susunPlacedNumbers = nextPlaced;
			if (nextPlaced.length === activeSurahs.length && susunMistakes === 0) {
				hafalUrutanStore.markGroupMastered(
					activeSurahs.map((s) => s.number),
					true
				);
			}
		} else {
			susunMistakes += 1;
			susunWrongSurahNumber = surah.number;
		}
	}

	function goToNextGroup() {
		if (safeGroupIndex + 1 < groups.length) {
			handleSelectGroup(safeGroupIndex + 1);
		}
	}

	function isGroupCompleted(group: SurahGroup): boolean {
		return group.surahs.every((s) => Boolean(hafalUrutanStore.state.masteredSurahs[s.number]));
	}
</script>

<div class="mx-auto w-full max-w-4xl space-y-6">
	<!-- Top Navigation -->
	<div class="flex flex-wrap items-center justify-between gap-3">
		<button
			type="button"
			onclick={onExit}
			class="inline-flex items-center gap-1.5 rounded-xl border border-stone-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-[#111a16] dark:text-stone-300"
		>
			<svg
				class="h-3.5 w-3.5"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2.2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="m15 18-6-6 6-6" />
			</svg>
			<span>Beranda</span>
		</button>

		<button
			type="button"
			onclick={onOpenQuiz}
			class="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300"
		>
			<svg
				class="h-3.5 w-3.5"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M12 20h9" />
				<path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
			</svg>
			<span>Uji di Tebak Urutan Surat</span>
		</button>
	</div>

	<!-- Header & Overall Order Mastery -->
	<section
		class="rounded-2xl border border-emerald-900/20 bg-gradient-to-br from-emerald-900 via-emerald-950 to-[#071a14] p-6 text-white shadow-sm"
	>
		<div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
			<div>
				<span
					class="inline-block rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-100"
				>
					Mode Proses Menghafal • {juzSurahs.length} Surat ({juzStore.meta.title})
				</span>
				<h2 class="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
					Proses Menghafal Urutan Surat
				</h2>
				<p class="mt-1 text-xs text-emerald-100/85 sm:text-sm">
					Hafalkan bertahap per bagian: lihat daftar, latihan sambung urutan, lalu susun acak.
				</p>
			</div>

			<div
				class="shrink-0 rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3 text-center backdrop-blur-sm"
			>
				<p class="text-[11px] font-medium text-emerald-200/80">Hafal Urutan</p>
				<p class="mt-0.5 text-xl font-bold tabular-nums">
					{masteredInJuzCount}/{juzSurahs.length} ({masteredPercent}%)
				</p>
			</div>
		</div>

		<div class="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
			<div
				class="h-full rounded-full bg-emerald-400 transition-all duration-300"
				style="width: {masteredPercent}%"
			></div>
		</div>
	</section>

	<!-- Direction & Grouping Controls -->
	<section
		class="space-y-4 rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-5 dark:border-emerald-900/70 dark:bg-[#111a16]"
	>
		<div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
			<!-- Direction -->
			<div class="space-y-1.5">
				<p
					class="text-[11px] font-bold tracking-wider text-stone-500 uppercase dark:text-stone-400"
				>
					Arah Urutan
				</p>
				<div class="flex flex-wrap gap-1.5">
					<button
						type="button"
						onclick={() => handleSelectDirection('maju')}
						class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {hafalUrutanStore.state
							.direction === 'maju'
							? 'bg-emerald-600 text-white shadow-xs'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 dark:bg-emerald-950/60 dark:text-stone-300'}"
					>
						Maju ({firstSurahNum} → {lastSurahNum})
					</button>
					<button
						type="button"
						onclick={() => handleSelectDirection('mundur')}
						class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {hafalUrutanStore.state
							.direction === 'mundur'
							? 'bg-emerald-600 text-white shadow-xs'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 dark:bg-emerald-950/60 dark:text-stone-300'}"
					>
						Mundur ({lastSurahNum} → {firstSurahNum})
					</button>
				</div>
			</div>

			<!-- Chunk Size -->
			<div class="space-y-1.5">
				<p
					class="text-[11px] font-bold tracking-wider text-stone-500 uppercase dark:text-stone-400"
				>
					Bagi Bertahap
				</p>
				<div class="flex flex-wrap items-center gap-1.5">
					<button
						type="button"
						onclick={() => handleSelectGroupSize(null)}
						class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {hafalUrutanStore.state
							.groupSize === null
							? 'bg-emerald-600 text-white shadow-xs'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 dark:bg-emerald-950/60 dark:text-stone-300'}"
					>
						Semua ({juzSurahs.length})
					</button>
					<button
						type="button"
						onclick={() => handleSelectGroupSize(5)}
						class="rounded-lg px-3 py-1.5 text-xs font-semibold transition {hafalUrutanStore.state
							.groupSize === 5
							? 'bg-emerald-600 text-white shadow-xs'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 dark:bg-emerald-950/60 dark:text-stone-300'}"
					>
						Per 5 Surat
					</button>
					<label
						class="ml-1 flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-stone-300"
					>
						<span>Per</span>
						<input
							type="number"
							min="1"
							max={juzSurahs.length}
							aria-label="Jumlah surat per bagian"
							value={customSizeInput}
							oninput={(e) => handleCustomSizeInput(e.currentTarget.value)}
							class="w-16 rounded-lg border-stone-200 bg-stone-50 px-2 py-1 text-center text-xs font-semibold text-stone-900 tabular-nums focus:border-emerald-500 focus:ring-emerald-500 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-stone-100"
						/>
						<span>Surat</span>
					</label>
				</div>
			</div>
		</div>

		<!-- Group Selector -->
		{#if groups.length > 1}
			<div class="space-y-2 border-t border-stone-100 pt-3.5 dark:border-emerald-950">
				<p
					class="text-[11px] font-bold tracking-wider text-stone-500 uppercase dark:text-stone-400"
				>
					Pilih Bagian ({groups.length} Bagian)
				</p>
				<div class="flex flex-wrap gap-1.5">
					{#each groups as group (group.index)}
						<button
							type="button"
							onclick={() => handleSelectGroup(group.index)}
							class="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition {safeGroupIndex ===
							group.index
								? 'bg-emerald-600 text-white shadow-xs'
								: isGroupCompleted(group)
									? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-200 dark:ring-emerald-800'
									: 'bg-stone-100 text-stone-700 hover:bg-stone-200/80 dark:bg-emerald-950/40 dark:text-stone-300'}"
						>
							{#if isGroupCompleted(group)}
								<span>✓</span>
							{/if}
							<span>Bagian {group.index + 1} ({group.startNumber}–{group.endNumber})</span>
						</button>
					{/each}
				</div>
			</div>
		{/if}
	</section>

	<!-- 3-Stage Process Tabs -->
	<div
		class="grid grid-cols-3 gap-1.5 rounded-xl border border-stone-200/90 bg-stone-100/80 p-1 dark:border-emerald-900/60 dark:bg-emerald-950/50"
	>
		<button
			type="button"
			onclick={() => handleSelectStage('hafalkan')}
			class="rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm {hafalUrutanStore
				.state.stage === 'hafalkan'
				? 'bg-white text-emerald-800 shadow-xs dark:bg-emerald-900/80 dark:text-emerald-100'
				: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
		>
			1. Lihat &amp; Hafalkan
		</button>
		<button
			type="button"
			onclick={() => handleSelectStage('sambung')}
			class="rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm {hafalUrutanStore
				.state.stage === 'sambung'
				? 'bg-white text-emerald-800 shadow-xs dark:bg-emerald-900/80 dark:text-emerald-100'
				: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
		>
			2. Sambung Urutan
		</button>
		<button
			type="button"
			onclick={() => handleSelectStage('susun')}
			class="rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm {hafalUrutanStore
				.state.stage === 'susun'
				? 'bg-white text-emerald-800 shadow-xs dark:bg-emerald-900/80 dark:text-emerald-100'
				: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
		>
			3. Susun Urutan
		</button>
	</div>

	<!-- Stage 1: Lihat & Hafalkan -->
	{#if hafalUrutanStore.state.stage === 'hafalkan'}
		<section
			class="space-y-4 rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 dark:border-emerald-900/70 dark:bg-[#111a16]"
		>
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h3 class="text-base font-bold text-stone-900 dark:text-stone-50">
						Daftar Urutan {activeGroup
							? `(${activeGroup.startNumber}–${activeGroup.endNumber})`
							: ''}
					</h3>
					<p class="text-xs text-stone-500 dark:text-stone-400">
						Aktifkan Mode Samar untuk menguji ingatan Anda, ketuk kartu untuk mengintip nama surat.
					</p>
				</div>

				<div class="flex flex-wrap items-center gap-2">
					<button
						type="button"
						onclick={() => hafalUrutanStore.toggleBlurNames()}
						class="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition {hafalUrutanStore
							.state.blurNames
							? 'border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200'
							: 'border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-stone-200'}"
					>
						{hafalUrutanStore.state.blurNames ? 'Mode Samar: Aktif' : 'Mode Samar'}
					</button>

					<button
						type="button"
						onclick={() =>
							hafalUrutanStore.markGroupMastered(
								activeSurahs.map((s) => s.number),
								!isGroupFullyMastered
							)}
						class="rounded-xl px-3.5 py-2 text-xs font-semibold transition {isGroupFullyMastered
							? 'border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
							: 'bg-emerald-600 text-white hover:bg-emerald-700'}"
					>
						{isGroupFullyMastered ? '✓ Bagian Ini Hafal' : 'Tandai Bagian Ini Hafal'}
					</button>
				</div>
			</div>

			<div class="space-y-2.5">
				{#each activeSurahs as surah, idx (surah.number)}
					<div
						class="flex items-center justify-between gap-3 rounded-xl border p-3.5 transition {hafalUrutanStore
							.state.masteredSurahs[surah.number]
							? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800/70 dark:bg-emerald-950/30'
							: 'border-stone-200/80 bg-stone-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'}"
					>
						<div class="flex items-center gap-3.5">
							<span
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200/80 bg-white text-xs font-bold text-emerald-700 tabular-nums dark:border-emerald-800/70 dark:bg-emerald-950 dark:text-emerald-300"
							>
								{surah.number}
							</span>

							<button
								type="button"
								onclick={() => {
									if (hafalUrutanStore.state.blurNames) togglePeek(surah.number);
								}}
								class="text-left"
							>
								<p
									class="font-arabic text-xl font-bold text-stone-900 transition sm:text-2xl dark:text-stone-50 {hafalUrutanStore
										.state.blurNames && !peekedSurahs[surah.number]
										? 'blur-sm select-none'
										: ''}"
								>
									{surah.arabicName}
								</p>
								<p class="text-[11px] font-medium text-stone-500 dark:text-stone-400">
									Urutan #{idx + 1} • {surah.numberOfAyahs} ayat • {surah.revelationType}
									{#if hafalUrutanStore.state.blurNames && !peekedSurahs[surah.number]}
										• <span class="text-amber-600 dark:text-amber-400">Ketuk untuk intip</span>
									{/if}
								</p>
							</button>
						</div>

						<button
							type="button"
							onclick={() => hafalUrutanStore.toggleSurahMastered(surah.number)}
							class="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition {hafalUrutanStore
								.state.masteredSurahs[surah.number]
								? 'bg-emerald-600 text-white hover:bg-emerald-700'
								: 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-stone-200'}"
						>
							{hafalUrutanStore.state.masteredSurahs[surah.number] ? '✓ Hafal' : 'Tandai'}
						</button>
					</div>
				{/each}
			</div>

			{#if activeSurahs.length >= 2}
				<div class="flex justify-end pt-2">
					<button
						type="button"
						onclick={() => handleSelectStage('sambung')}
						class="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
					>
						Lanjut ke Tahap 2: Sambung Urutan &rarr;
					</button>
				</div>
			{/if}
		</section>

		<!-- Stage 2: Sambung Urutan -->
	{:else if hafalUrutanStore.state.stage === 'sambung'}
		<section
			class="rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 dark:border-emerald-900/70 dark:bg-[#111a16]"
		>
			{#if activeSurahs.length < 2}
				<div class="space-y-2 text-center">
					<p class="text-sm font-bold text-stone-700 dark:text-stone-200">
						Bagian ini hanya berisi 1 surat.
					</p>
					<p class="text-xs text-stone-500 dark:text-stone-400">
						Pilih pembagian minimal 2 surat per bagian untuk berlatih sambung urutan.
					</p>
				</div>
			{:else if sambungFinished}
				<div class="space-y-5 text-center">
					<div
						class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400"
					>
						<svg
							class="h-7 w-7"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
							<polyline points="22 4 12 14.01 9 11.01" />
						</svg>
					</div>
					<div>
						<h3 class="text-xl font-bold text-stone-900 dark:text-stone-50">
							Latihan Sambung Selesai!
						</h3>
						<p class="mt-1 text-sm text-stone-500 dark:text-stone-400">
							Skor Anda: <span
								class="font-bold text-emerald-600 tabular-nums dark:text-emerald-400"
							>
								{sambungScore}/{sambungTotalSteps}
							</span>
						</p>
					</div>
					<div class="flex flex-wrap justify-center gap-2.5">
						<button
							type="button"
							onclick={() => handleSelectStage('sambung')}
							class="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-stone-200"
						>
							Ulangi Sambung
						</button>
						{#if safeGroupIndex + 1 < groups.length}
							<button
								type="button"
								onclick={goToNextGroup}
								class="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-stone-200"
							>
								Lanjut Bagian Berikutnya
							</button>
						{/if}
						<button
							type="button"
							onclick={() => handleSelectStage('susun')}
							class="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
						>
							Lanjut ke Tahap 3: Susun Urutan &rarr;
						</button>
					</div>
				</div>
			{:else if sambungPromptSurah && sambungTargetSurah}
				<div class="space-y-6">
					<div
						class="flex items-center justify-between text-xs font-semibold text-stone-500 tabular-nums dark:text-stone-400"
					>
						<span>Langkah {sambungIndex + 1}/{sambungTotalSteps}</span>
						<span class="text-emerald-700 dark:text-emerald-400">Benar: {sambungScore}</span>
					</div>

					<div
						class="rounded-xl border border-stone-200/70 bg-stone-50/70 p-6 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30"
					>
						<p
							class="text-[11px] font-bold tracking-wider text-stone-500 uppercase dark:text-stone-400"
						>
							Surat ke-{sambungPromptSurah.number}
						</p>
						<p
							class="font-arabic mt-2 text-3xl font-bold text-stone-900 sm:text-4xl dark:text-stone-50"
						>
							{sambungPromptSurah.arabicName}
						</p>
						<p class="mt-4 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
							Sebutkan surat {hafalUrutanStore.state.direction === 'maju'
								? 'berikutnya'
								: 'sebelumnya'} (ke-{sambungTargetSurah.number})
						</p>
					</div>

					{#if !sambungRevealed}
						<div class="flex justify-center">
							<button
								type="button"
								onclick={() => (sambungRevealed = true)}
								class="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
							>
								Munculkan Jawaban
							</button>
						</div>
					{:else}
						<div
							class="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-center dark:border-emerald-800/70 dark:bg-emerald-950/50"
						>
							<p class="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
								Jawaban — Surat ke-{sambungTargetSurah.number} ({toArabicDigits(
									sambungTargetSurah.number
								)})
							</p>
							<p class="font-arabic text-3xl font-bold text-stone-900 dark:text-stone-50">
								{sambungTargetSurah.arabicName}
							</p>
							<p class="text-xs font-medium text-stone-600 dark:text-stone-300">
								Apakah ingatan Anda benar?
							</p>
							<div class="flex flex-wrap justify-center gap-3">
								<button
									type="button"
									onclick={() => handleSambungCheck(true)}
									class="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
								>
									✓ Benar / Hafal
								</button>
								<button
									type="button"
									onclick={() => handleSambungCheck(false)}
									class="rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-700"
								>
									✕ Belum Hafal
								</button>
							</div>
						</div>
					{/if}
				</div>
			{/if}
		</section>

		<!-- Stage 3: Susun Urutan -->
	{:else}
		<section
			class="space-y-5 rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 dark:border-emerald-900/70 dark:bg-[#111a16]"
		>
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h3 class="text-base font-bold text-stone-900 dark:text-stone-50">
						Susun Urutan Surat ({activeGroup?.startNumber} → {activeGroup?.endNumber})
					</h3>
					<p class="text-xs text-stone-500 dark:text-stone-400">
						Ketuk nama surat di bawah secara berurutan dari posisi pertama hingga terakhir.
					</p>
				</div>

				<button
					type="button"
					onclick={() => handleSelectStage('susun')}
					class="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-stone-200"
				>
					<svg
						class="h-3.5 w-3.5"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<polyline points="16 3 21 3 21 8" />
						<line x1="4" x2="21" y1="20" y2="3" />
						<polyline points="21 16 21 21 16 21" />
						<line x1="15" x2="21" y1="15" y2="21" />
						<line x1="4" x2="9" y1="4" y2="9" />
					</svg>
					<span>Acak Ulang</span>
				</button>
			</div>

			<!-- Placed Slots -->
			<div class="space-y-2">
				<p
					class="text-[11px] font-bold tracking-wider text-stone-500 uppercase tabular-nums dark:text-stone-400"
				>
					Urutan Terpilih ({susunPlacedSurahs.length}/{activeSurahs.length})
				</p>
				<div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
					{#each activeSurahs as expectedSurah, idx (expectedSurah.number)}
						{#if susunPlacedSurahs[idx]}
							<div
								class="flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50/70 px-3.5 py-2.5 dark:border-emerald-800 dark:bg-emerald-950/50"
							>
								<span class="text-xs font-bold text-emerald-800 tabular-nums dark:text-emerald-300">
									#{idx + 1} • Surat {susunPlacedSurahs[idx].number}
								</span>
								<span class="font-arabic text-lg font-bold text-stone-900 dark:text-stone-50">
									{susunPlacedSurahs[idx].arabicName}
								</span>
							</div>
						{:else}
							<div
								class="flex items-center justify-between rounded-xl border border-dashed px-3.5 py-2.5 {idx ===
								susunPlacedSurahs.length
									? 'border-emerald-400 bg-emerald-50/30 dark:border-emerald-700 dark:bg-emerald-950/30'
									: 'border-stone-200 bg-stone-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/10'}"
							>
								<span class="text-xs font-semibold text-stone-400 tabular-nums dark:text-stone-500">
									#{idx + 1} • Surat ke-{expectedSurah.number}
								</span>
								<span class="text-xs text-stone-400 dark:text-stone-500">
									{idx === susunPlacedSurahs.length ? 'Pilih surat...' : 'Menunggu'}
								</span>
							</div>
						{/if}
					{/each}
				</div>
			</div>

			{#if susunWrongSurahNumber !== null}
				<div
					class="rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-300"
				>
					Belum tepat! Coba ingat kembali urutan surat ke-{activeSurahs[susunPlacedNumbers.length]
						?.number}.
				</div>
			{/if}

			<!-- Remaining Shuffled Pool -->
			{#if !susunCompleted}
				<div class="space-y-2">
					<p
						class="text-[11px] font-bold tracking-wider text-stone-500 uppercase dark:text-stone-400"
					>
						Pilih Surat Berikutnya
					</p>
					<div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
						{#each susunRemainingPool as surah (surah.number)}
							<button
								type="button"
								onclick={() => handleSusunPick(surah)}
								class="flex items-center justify-center rounded-xl border bg-stone-50/70 px-4 py-3.5 transition hover:border-emerald-400 hover:bg-emerald-50/50 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/50 {susunWrongSurahNumber ===
								surah.number
									? 'border-rose-500 ring-1 ring-rose-500'
									: 'border-stone-200/90 dark:border-emerald-900/60'}"
							>
								<span class="font-arabic text-xl font-bold text-stone-900 dark:text-stone-50">
									{surah.arabicName}
								</span>
							</button>
						{/each}
					</div>
				</div>
			{:else}
				<div
					class="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-center dark:border-emerald-800/70 dark:bg-emerald-950/50"
				>
					<p class="text-lg font-bold text-emerald-800 dark:text-emerald-200">
						MasyaAllah! Semua surat bagian ini tersusun benar!
					</p>
					<p class="text-xs font-medium text-stone-600 tabular-nums dark:text-stone-300">
						Total kesalahan: {susunMistakes}
					</p>
					<div class="flex flex-wrap justify-center gap-2.5">
						<button
							type="button"
							onclick={() => handleSelectStage('susun')}
							class="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-stone-200"
						>
							Acak Ulang
						</button>
						{#if safeGroupIndex + 1 < groups.length}
							<button
								type="button"
								onclick={goToNextGroup}
								class="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
							>
								Lanjut Bagian Berikutnya &rarr;
							</button>
						{:else}
							<button
								type="button"
								onclick={onOpenQuiz}
								class="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
							>
								Uji di Kuis Tebak Urutan &rarr;
							</button>
						{/if}
					</div>
				</div>
			{/if}
		</section>
	{/if}
</div>
