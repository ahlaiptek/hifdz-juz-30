<script lang="ts">
	import { onMount } from 'svelte';
	import { JUZ_30_SURAHS, toArabicDigits, type Surah } from '#lib/data/juz30.ts';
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

	const orderedSurahs = $derived(getOrderedSurahs(JUZ_30_SURAHS, hafalUrutanStore.state.direction));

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

	const masteredPercent = $derived(Math.round((hafalUrutanStore.masteredCount / 37) * 100));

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

<div class="mx-auto w-full max-w-4xl space-y-5">
	<!-- Top Navigation -->
	<div class="flex flex-wrap items-center justify-between gap-3">
		<button
			type="button"
			onclick={onExit}
			class="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-300 dark:ring-emerald-800/60"
		>
			<span>&larr;</span>
			<span>Beranda</span>
		</button>

		<button
			type="button"
			onclick={onOpenQuiz}
			class="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100 dark:bg-emerald-900/50 dark:text-emerald-300 dark:ring-emerald-700/60"
		>
			<span>🔢</span>
			<span>Uji di Tebak Urutan Surat</span>
		</button>
	</div>

	<!-- Header & Overall Order Mastery -->
	<section
		class="rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 p-5 text-white shadow-lg sm:p-6"
	>
		<div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
			<div>
				<span
					class="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold tracking-wide text-emerald-100"
				>
					Mode Proses Menghafal • 37 Surat
				</span>
				<h2 class="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl">
					Proses Menghafal Urutan Surat
				</h2>
				<p class="mt-1 text-xs text-emerald-100/90 sm:text-sm">
					Hafalkan bertahap per bagian: lihat daftar, latihan sambung urutan, lalu susun acak.
				</p>
			</div>

			<div class="shrink-0 rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
				<p class="text-[11px] font-medium text-emerald-200">Hafal Urutan</p>
				<p class="mt-0.5 text-xl font-extrabold">
					{hafalUrutanStore.masteredCount}/37 ({masteredPercent}%)
				</p>
			</div>
		</div>

		<div class="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/15">
			<div
				class="h-full rounded-full bg-emerald-400 transition-all duration-300"
				style="width: {masteredPercent}%"
			></div>
		</div>
	</section>

	<!-- Direction & Grouping Controls -->
	<section
		class="space-y-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200/80 sm:p-5 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
	>
		<div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
			<!-- Direction -->
			<div class="space-y-1.5">
				<p class="text-xs font-bold tracking-wide text-stone-500 uppercase dark:text-stone-400">
					Arah Urutan
				</p>
				<div class="flex flex-wrap gap-2">
					<button
						type="button"
						onclick={() => handleSelectDirection('maju')}
						class="rounded-xl px-3.5 py-2 text-xs font-bold transition {hafalUrutanStore.state
							.direction === 'maju'
							? 'bg-emerald-600 text-white shadow-sm'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/40 dark:text-stone-300'}"
					>
						Maju (78 → 114)
					</button>
					<button
						type="button"
						onclick={() => handleSelectDirection('mundur')}
						class="rounded-xl px-3.5 py-2 text-xs font-bold transition {hafalUrutanStore.state
							.direction === 'mundur'
							? 'bg-emerald-600 text-white shadow-sm'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/40 dark:text-stone-300'}"
					>
						Mundur (114 → 78)
					</button>
				</div>
			</div>

			<!-- Chunk Size -->
			<div class="space-y-1.5">
				<p class="text-xs font-bold tracking-wide text-stone-500 uppercase dark:text-stone-400">
					Bagi Bertahap
				</p>
				<div class="flex flex-wrap items-center gap-2">
					<button
						type="button"
						onclick={() => handleSelectGroupSize(null)}
						class="rounded-xl px-3 py-2 text-xs font-bold transition {hafalUrutanStore.state
							.groupSize === null
							? 'bg-emerald-600 text-white shadow-sm'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/40 dark:text-stone-300'}"
					>
						Semua (37)
					</button>
					<button
						type="button"
						onclick={() => handleSelectGroupSize(5)}
						class="rounded-xl px-3 py-2 text-xs font-bold transition {hafalUrutanStore.state
							.groupSize === 5
							? 'bg-emerald-600 text-white shadow-sm'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/40 dark:text-stone-300'}"
					>
						Per 5 Surat
					</button>
					<label
						class="flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300"
					>
						<span>Per</span>
						<input
							type="number"
							min="1"
							max="37"
							aria-label="Jumlah surat per bagian"
							value={customSizeInput}
							oninput={(e) => handleCustomSizeInput(e.currentTarget.value)}
							class="w-16 rounded-xl border-stone-200 bg-stone-50 px-2.5 py-1.5 text-center text-xs font-bold text-stone-900 focus:border-emerald-500 focus:ring-emerald-500 dark:border-emerald-800 dark:bg-emerald-900/40 dark:text-stone-100"
						/>
						<span>Surat</span>
					</label>
				</div>
			</div>
		</div>

		<!-- Group Selector -->
		{#if groups.length > 1}
			<div class="space-y-1.5 border-t border-stone-100 pt-3 dark:border-emerald-900/60">
				<p class="text-xs font-bold tracking-wide text-stone-500 uppercase dark:text-stone-400">
					Pilih Bagian ({groups.length} Bagian)
				</p>
				<div class="flex flex-wrap gap-2">
					{#each groups as group (group.index)}
						<button
							type="button"
							onclick={() => handleSelectGroup(group.index)}
							class="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition {safeGroupIndex ===
							group.index
								? 'bg-emerald-600 text-white shadow-sm'
								: isGroupCompleted(group)
									? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-200 dark:ring-emerald-700'
									: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-950/60 dark:text-stone-300'}"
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
	<div class="grid grid-cols-3 gap-2 rounded-2xl bg-stone-100 p-1.5 dark:bg-emerald-950/60">
		<button
			type="button"
			onclick={() => handleSelectStage('hafalkan')}
			class="rounded-xl px-3 py-2.5 text-xs font-extrabold transition sm:text-sm {hafalUrutanStore
				.state.stage === 'hafalkan'
				? 'bg-white text-emerald-700 shadow-sm dark:bg-emerald-900/70 dark:text-emerald-200'
				: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
		>
			1. Lihat & Hafalkan
		</button>
		<button
			type="button"
			onclick={() => handleSelectStage('sambung')}
			class="rounded-xl px-3 py-2.5 text-xs font-extrabold transition sm:text-sm {hafalUrutanStore
				.state.stage === 'sambung'
				? 'bg-white text-emerald-700 shadow-sm dark:bg-emerald-900/70 dark:text-emerald-200'
				: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
		>
			2. Sambung Urutan
		</button>
		<button
			type="button"
			onclick={() => handleSelectStage('susun')}
			class="rounded-xl px-3 py-2.5 text-xs font-extrabold transition sm:text-sm {hafalUrutanStore
				.state.stage === 'susun'
				? 'bg-white text-emerald-700 shadow-sm dark:bg-emerald-900/70 dark:text-emerald-200'
				: 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'}"
		>
			3. Susun Urutan
		</button>
	</div>

	<!-- Stage 1: Lihat & Hafalkan -->
	{#if hafalUrutanStore.state.stage === 'hafalkan'}
		<section
			class="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/80 sm:p-6 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
		>
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h3 class="text-base font-extrabold text-stone-900 dark:text-stone-50">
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
						class="rounded-xl px-3.5 py-2 text-xs font-bold transition {hafalUrutanStore.state
							.blurNames
							? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300 dark:bg-amber-900/50 dark:text-amber-200 dark:ring-amber-700'
							: 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-200'}"
					>
						{hafalUrutanStore.state.blurNames ? '👁️ Mode Samar: Aktif' : '🙈 Mode Samar'}
					</button>

					<button
						type="button"
						onclick={() =>
							hafalUrutanStore.markGroupMastered(
								activeSurahs.map((s) => s.number),
								!isGroupFullyMastered
							)}
						class="rounded-xl px-3.5 py-2 text-xs font-bold transition {isGroupFullyMastered
							? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-200'
							: 'bg-emerald-600 text-white hover:bg-emerald-700'}"
					>
						{isGroupFullyMastered ? '✓ Bagian Ini Hafal' : 'Tandai Bagian Ini Hafal'}
					</button>
				</div>
			</div>

			<div class="space-y-2.5">
				{#each activeSurahs as surah, idx (surah.number)}
					<div
						class="flex items-center justify-between gap-3 rounded-2xl p-3.5 ring-1 transition {hafalUrutanStore
							.state.masteredSurahs[surah.number]
							? 'bg-emerald-50/70 ring-emerald-200 dark:bg-emerald-900/30 dark:ring-emerald-700/70'
							: 'bg-stone-50/70 ring-stone-200/80 dark:bg-emerald-950/50 dark:ring-emerald-800/60'}"
					>
						<div class="flex items-center gap-3.5">
							<span
								class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-extrabold text-emerald-700 shadow-sm ring-1 ring-stone-200/70 dark:bg-emerald-900/60 dark:text-emerald-300 dark:ring-emerald-700/50"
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
							class="shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition {hafalUrutanStore
								.state.masteredSurahs[surah.number]
								? 'bg-emerald-600 text-white hover:bg-emerald-700'
								: 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100 dark:bg-emerald-900/50 dark:text-stone-200 dark:ring-emerald-700'}"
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
						class="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
					>
						Lanjut ke Tahap 2: Sambung Urutan &rarr;
					</button>
				</div>
			{/if}
		</section>

		<!-- Stage 2: Sambung Urutan -->
	{:else if hafalUrutanStore.state.stage === 'sambung'}
		<section
			class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200/80 sm:p-8 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
		>
			{#if activeSurahs.length < 2}
				<div class="space-y-3 text-center">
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
						class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl dark:bg-emerald-900/70"
					>
						{sambungScore === sambungTotalSteps ? '🌟' : '📖'}
					</div>
					<div>
						<h3 class="text-xl font-extrabold text-stone-900 dark:text-stone-50">
							Latihan Sambung Selesai!
						</h3>
						<p class="mt-1 text-sm text-stone-600 dark:text-stone-400">
							Skor Anda: <span class="font-extrabold text-emerald-600 dark:text-emerald-400">
								{sambungScore}/{sambungTotalSteps}
							</span>
						</p>
					</div>
					<div class="flex flex-wrap justify-center gap-2.5">
						<button
							type="button"
							onclick={() => handleSelectStage('sambung')}
							class="rounded-xl bg-stone-100 px-4 py-2.5 text-xs font-bold text-stone-700 transition hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-200"
						>
							Ulangi Sambung
						</button>
						{#if safeGroupIndex + 1 < groups.length}
							<button
								type="button"
								onclick={goToNextGroup}
								class="rounded-xl bg-stone-100 px-4 py-2.5 text-xs font-bold text-stone-700 transition hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-200"
							>
								Lanjut Bagian Berikutnya
							</button>
						{/if}
						<button
							type="button"
							onclick={() => handleSelectStage('susun')}
							class="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
						>
							Lanjut ke Tahap 3: Susun Urutan &rarr;
						</button>
					</div>
				</div>
			{:else if sambungPromptSurah && sambungTargetSurah}
				<div class="space-y-6">
					<div
						class="flex items-center justify-between text-xs font-bold text-stone-500 dark:text-stone-400"
					>
						<span>Langkah {sambungIndex + 1}/{sambungTotalSteps}</span>
						<span class="text-emerald-700 dark:text-emerald-400">Benar: {sambungScore}</span>
					</div>

					<div class="rounded-2xl bg-stone-50 p-6 text-center dark:bg-emerald-900/30">
						<p class="text-xs font-bold tracking-wide text-stone-500 uppercase dark:text-stone-400">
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
								class="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
							>
								Munculkan Jawaban
							</button>
						</div>
					{:else}
						<div
							class="space-y-4 rounded-2xl bg-emerald-50 p-5 text-center ring-1 ring-emerald-200 dark:bg-emerald-900/40 dark:ring-emerald-700"
						>
							<p class="text-xs font-bold text-emerald-700 dark:text-emerald-300">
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
									class="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
								>
									✓ Benar / Hafal
								</button>
								<button
									type="button"
									onclick={() => handleSambungCheck(false)}
									class="rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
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
			class="space-y-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200/80 sm:p-6 dark:bg-emerald-950/40 dark:ring-emerald-800/60"
		>
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h3 class="text-base font-extrabold text-stone-900 dark:text-stone-50">
						Susun Urutan Surat ({hafalUrutanStore.state.direction === 'maju'
							? `${activeGroup?.startNumber} → ${activeGroup?.endNumber}`
							: `${activeGroup?.startNumber} → ${activeGroup?.endNumber}`})
					</h3>
					<p class="text-xs text-stone-500 dark:text-stone-400">
						Ketuk nama surat di bawah secara berurutan dari posisi pertama hingga terakhir.
					</p>
				</div>

				<button
					type="button"
					onclick={() => handleSelectStage('susun')}
					class="rounded-xl bg-stone-100 px-3.5 py-2 text-xs font-bold text-stone-700 transition hover:bg-stone-200 dark:bg-emerald-900/50 dark:text-stone-200"
				>
					🔀 Acak Ulang
				</button>
			</div>

			<!-- Placed Slots -->
			<div class="space-y-2">
				<p class="text-xs font-bold tracking-wide text-stone-500 uppercase dark:text-stone-400">
					Urutan Terpilih ({susunPlacedSurahs.length}/{activeSurahs.length})
				</p>
				<div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
					{#each activeSurahs as expectedSurah, idx (expectedSurah.number)}
						{#if susunPlacedSurahs[idx]}
							<div
								class="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2.5 ring-1 ring-emerald-300 dark:bg-emerald-900/40 dark:ring-emerald-700"
							>
								<span class="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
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
									? 'border-emerald-400 bg-emerald-50/40 dark:border-emerald-600 dark:bg-emerald-950/40'
									: 'border-stone-200 bg-stone-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20'}"
							>
								<span class="text-xs font-bold text-stone-400 dark:text-stone-500">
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
					class="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800/60"
				>
					Belum tepat! Coba ingat kembali urutan surat ke-{activeSurahs[susunPlacedNumbers.length]
						?.number}.
				</div>
			{/if}

			<!-- Remaining Shuffled Pool -->
			{#if !susunCompleted}
				<div class="space-y-2">
					<p class="text-xs font-bold tracking-wide text-stone-500 uppercase dark:text-stone-400">
						Pilih Surat Berikutnya
					</p>
					<div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
						{#each susunRemainingPool as surah (surah.number)}
							<button
								type="button"
								onclick={() => handleSusunPick(surah)}
								class="flex items-center justify-center rounded-2xl bg-stone-50 px-4 py-3.5 ring-1 transition hover:bg-emerald-50 hover:ring-emerald-400 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/60 {susunWrongSurahNumber ===
								surah.number
									? 'ring-2 ring-rose-500'
									: 'ring-stone-200 dark:ring-emerald-800/60'}"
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
					class="space-y-4 rounded-2xl bg-emerald-50 p-5 text-center ring-1 ring-emerald-200 dark:bg-emerald-900/40 dark:ring-emerald-700"
				>
					<p class="text-lg font-extrabold text-emerald-800 dark:text-emerald-200">
						🌟 MasyaAllah! Semua surat bagian ini tersusun benar!
					</p>
					<p class="text-xs font-medium text-stone-600 dark:text-stone-300">
						Total kesalahan: {susunMistakes}
					</p>
					<div class="flex flex-wrap justify-center gap-2.5">
						<button
							type="button"
							onclick={() => handleSelectStage('susun')}
							class="rounded-xl bg-white px-4 py-2 text-xs font-bold text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 dark:bg-emerald-950/60 dark:text-stone-200 dark:ring-emerald-700"
						>
							Acak Ulang
						</button>
						{#if safeGroupIndex + 1 < groups.length}
							<button
								type="button"
								onclick={goToNextGroup}
								class="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
							>
								Lanjut Bagian Berikutnya &rarr;
							</button>
						{:else}
							<button
								type="button"
								onclick={onOpenQuiz}
								class="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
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
