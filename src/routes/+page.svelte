<script lang="ts">
	import { resolve } from '$app/paths';
	import { AVAILABLE_JUZ_LIST, getSurahByNumber } from '#lib/data/index.ts';
	import { MODE_LABELS } from '#lib/quiz/modes.ts';
	import {
		applyProgressBackup,
		downloadProgressBackup,
		parseProgressBackup
	} from '#lib/stores/backup.ts';
	import { hafalUrutanStore } from '#lib/stores/hafalUrutan.svelte.ts';
	import { juzStore } from '#lib/stores/juz.svelte.ts';
	import { melanjutkanAyatStore } from '#lib/stores/melanjutkanAyat.svelte.ts';
	import { progressStore } from '#lib/stores/progress.svelte.ts';

	let confirmReset = $state(false);
	let resetDoneMessage = $state(false);
	let backupFeedback = $state<{ type: 'success' | 'error'; message: string } | null>(null);
	let importInputEl: HTMLInputElement | undefined = $state();

	function handleExportBackup() {
		confirmReset = false;
		resetDoneMessage = false;
		const filename = downloadProgressBackup();
		backupFeedback = {
			type: 'success',
			message: `Data progres berhasil diekspor ke ${filename}.`
		};
	}

	async function handleImportBackup(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		confirmReset = false;
		resetDoneMessage = false;

		try {
			const raw = await file.text();
			const parsed = parseProgressBackup(raw);
			applyProgressBackup(parsed);
			backupFeedback = {
				type: 'success',
				message: 'Data progres berhasil diimpor dan diterapkan.'
			};
		} catch (err) {
			backupFeedback = {
				type: 'error',
				message: err instanceof Error ? err.message : 'Gagal mengimpor file backup.'
			};
		} finally {
			input.value = '';
		}
	}

	const activeMeta = $derived(juzStore.meta);
	const activeSurahs = $derived(juzStore.surahs);
	const memorizedInJuz = $derived(progressStore.getMemorizedCountForJuz(juzStore.activeJuz));
	const memorizedPercent = $derived(
		activeSurahs.length > 0 ? Math.round((memorizedInJuz / activeSurahs.length) * 100) : 0
	);
	const hasAnyData = $derived(
		progressStore.hasAnyData ||
			Object.keys(melanjutkanAyatStore.state.sessionsBySurah).length > 0 ||
			hafalUrutanStore.hasAnyData
	);

	const multipleChoiceModes = [
		{
			slug: 'urutan',
			num: '01',
			title: '1. Tebak Urutan Surat',
			desc: 'Uji ketepatan posisi surat dalam juz yang dipilih',
			best: () => progressStore.state.modeStats.urutan.bestAccuracy,
			badge: null
		},
		{
			slug: 'jumlah-ayat',
			num: '02',
			title: '2. Tebak Jumlah Ayat',
			desc: 'Hafalkan jumlah ayat setiap surat pada juz aktif',
			best: () => progressStore.state.modeStats.jumlah_ayat.bestAccuracy,
			badge: null
		},
		{
			slug: 'makkiyah-madaniyah',
			num: '03',
			title: '3. Tebak Makkiyah / Madaniyah',
			desc: 'Kenali kategori turunnya masing-masing surat',
			best: () => progressStore.state.modeStats.makkiyah_madaniyah.bestAccuracy,
			badge: null
		},
		{
			slug: 'lanjutan-ayat',
			num: '04',
			title: '4. Tebak Lanjutan Ayat x di Surat x',
			desc: 'Pilih ayat berikutnya yang tepat setelah ayat pemantik',
			best: () => 0,
			badge: 'Pilih Surat'
		},
		{
			slug: 'sebelum-ayat',
			num: '05',
			title: '5. Tebak Sebelum Ayat x di Surat x',
			desc: 'Tentukan ayat yang mendahului ayat yang ditampilkan',
			best: () => 0,
			badge: 'Pilih Surat'
		}
	] as const;
</script>

<div class="space-y-8">
	<!-- Hero & Progress Summary -->
	<section
		class="relative overflow-hidden rounded-2xl border border-emerald-900/20 bg-gradient-to-br from-emerald-900 via-emerald-950 to-[#071a14] p-6 text-white shadow-sm sm:p-8"
	>
		<div
			class="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"
		></div>

		<div class="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
			<div class="max-w-xl space-y-2.5">
				<div class="flex flex-wrap items-center gap-2">
					{#each AVAILABLE_JUZ_LIST as juz (juz.number)}
						<button
							type="button"
							onclick={() => juzStore.setActiveJuz(juz.number)}
							class="rounded-full border px-3 py-1 text-[11px] font-semibold transition {juzStore.activeJuz ===
							juz.number
								? 'border-emerald-300/60 bg-emerald-400/20 text-white'
								: 'border-white/15 bg-white/5 text-emerald-100/75 hover:bg-white/10 hover:text-white'}"
						>
							{juz.title}
						</button>
					{/each}
				</div>
				<div
					class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-emerald-100"
				>
					<span>{activeMeta.subtitle}</span>
					<span class="text-emerald-300/60">•</span>
					<span>Tanpa Terjemah</span>
				</div>
				<h2 class="text-2xl font-bold tracking-tight text-white sm:text-3xl">
					Latih &amp; Murojaah Hafalan {activeMeta.title}
				</h2>
				<p class="text-xs leading-relaxed text-emerald-100/80 sm:text-sm">
					Fokus pada kelancaran bacaan mushaf, ketepatan urutan surat, dan sambung ayat secara
					terstruktur.
				</p>

				<div class="pt-1">
					<div class="mb-1.5 flex items-center justify-between text-[11px] text-emerald-200/90">
						<span>Progres Hafalan Keseluruhan</span>
						<span class="font-semibold tabular-nums">
							{memorizedInJuz} / {activeSurahs.length} Surat ({memorizedPercent}%)
						</span>
					</div>
					<div class="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
						<div
							class="h-full rounded-full bg-emerald-400 transition-all duration-500"
							style="width: {memorizedPercent}%"
						></div>
					</div>
				</div>
			</div>

			<div class="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[340px]">
				<div
					class="rounded-xl border border-white/10 bg-white/[0.07] p-3.5 text-center backdrop-blur-sm"
				>
					<p class="text-[11px] font-medium text-emerald-200/80">Hafalan</p>
					<p class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{memorizedPercent}%</p>
				</div>
				<div
					class="rounded-xl border border-white/10 bg-white/[0.07] p-3.5 text-center backdrop-blur-sm"
				>
					<p class="text-[11px] font-medium text-emerald-200/80">Akurasi</p>
					<p class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">
						{progressStore.overallAccuracy}%
					</p>
				</div>
				<div
					class="rounded-xl border border-white/10 bg-white/[0.07] p-3.5 text-center backdrop-blur-sm"
				>
					<p class="text-[11px] font-medium text-emerald-200/80">Streak Terbaik</p>
					<p class="mt-1 text-xl font-bold tabular-nums sm:text-2xl">
						{progressStore.state.bestAnswerStreak}
					</p>
				</div>
			</div>
		</div>
	</section>

	<!-- Primary Learning Modes -->
	<section class="space-y-3">
		<div class="flex items-center justify-between">
			<h3 class="text-xs font-bold tracking-wider text-stone-500 uppercase dark:text-stone-400">
				Mode Utama
			</h3>
		</div>

		<div class="grid grid-cols-1 gap-3.5 md:grid-cols-3">
			<a
				href={resolve('/murojaah')}
				class="group flex flex-col justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-5 transition hover:border-emerald-400 hover:shadow-sm dark:border-emerald-900/70 dark:bg-[#111a16] dark:hover:border-emerald-600"
			>
				<div class="space-y-3">
					<div class="flex items-center justify-between">
						<span
							class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-950 dark:text-emerald-400 dark:ring-emerald-800/70"
						>
							<svg
								class="h-5 w-5"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
								<path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
							</svg>
						</span>
						<svg
							class="h-4 w-4 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600 dark:text-stone-500 dark:group-hover:text-emerald-400"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M5 12h14" />
							<path d="m12 5 7 7-7 7" />
						</svg>
					</div>
					<div>
						<h4 class="text-sm font-bold text-stone-900 sm:text-base dark:text-stone-50">
							Murojaah &amp; Baca Mushaf {activeMeta.title}
						</h4>
						<p class="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
							Baca {activeSurahs.length} surat, mode samar, &amp; tandai hafalan
						</p>
					</div>
				</div>
			</a>

			<a
				href={resolve('/kuis/[mode]', { mode: 'melanjutkan-ayat' })}
				class="group flex flex-col justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-5 transition hover:border-emerald-400 hover:shadow-sm dark:border-emerald-900/70 dark:bg-[#111a16] dark:hover:border-emerald-600"
			>
				<div class="space-y-3">
					<div class="flex items-center justify-between">
						<span
							class="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-200/70 dark:bg-teal-950/70 dark:text-teal-400 dark:ring-teal-800/70"
						>
							<svg
								class="h-5 w-5"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
								<path d="M19 10v2a7 7 0 0 1-14 0v-2" />
								<line x1="12" x2="12" y1="19" y2="22" />
							</svg>
						</span>
						<svg
							class="h-4 w-4 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600 dark:text-stone-500 dark:group-hover:text-emerald-400"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M5 12h14" />
							<path d="m12 5 7 7-7 7" />
						</svg>
					</div>
					<div>
						<h4 class="text-sm font-bold text-stone-900 sm:text-base dark:text-stone-50">
							Kuis Melanjutkan Ayat (Bacakan)
						</h4>
						<p class="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
							Pilih surat, mulai dari ayat 1 atau ayat x, lalu cek jawaban
						</p>
					</div>
				</div>
			</a>

			<a
				href={resolve('/hafal-urutan')}
				class="group flex flex-col justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-5 transition hover:border-amber-400 hover:shadow-sm dark:border-emerald-900/70 dark:bg-[#111a16] dark:hover:border-amber-600/70"
			>
				<div class="space-y-3">
					<div class="flex items-center justify-between">
						<span
							class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 dark:bg-amber-950/60 dark:text-amber-400 dark:ring-amber-800/60"
						>
							<svg
								class="h-5 w-5"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<line x1="8" x2="21" y1="6" y2="6" />
								<line x1="8" x2="21" y1="12" y2="12" />
								<line x1="8" x2="21" y1="18" y2="18" />
								<line x1="3" x2="3.01" y1="6" y2="6" />
								<line x1="3" x2="3.01" y1="12" y2="12" />
								<line x1="3" x2="3.01" y1="18" y2="18" />
							</svg>
						</span>
						<svg
							class="h-4 w-4 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-amber-600 dark:text-stone-500 dark:group-hover:text-amber-400"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M5 12h14" />
							<path d="m12 5 7 7-7 7" />
						</svg>
					</div>
					<div>
						<h4 class="text-sm font-bold text-stone-900 sm:text-base dark:text-stone-50">
							Proses Menghafal Urutan Surat
						</h4>
						<p class="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
							Hafal bertahap per bagian: lihat samar, sambung, &amp; susun acak
						</p>
					</div>
				</div>
			</a>
		</div>
	</section>

	<!-- Grouped Multiple-Choice Quiz Menu -->
	<section class="space-y-3">
		<h3 class="text-xs font-bold tracking-wider text-stone-500 uppercase dark:text-stone-400">
			Kuis Pilihan Ganda
		</h3>

		<div
			class="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200/90 bg-white dark:divide-emerald-950 dark:border-emerald-900/70 dark:bg-[#111a16]"
		>
			{#each multipleChoiceModes as item (item.slug)}
				<a
					href={resolve('/kuis/[mode]', { mode: item.slug })}
					class="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-stone-50/90 dark:hover:bg-emerald-950/40"
				>
					<div class="flex items-center gap-4">
						<span
							class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-xs font-bold text-stone-600 tabular-nums transition group-hover:bg-emerald-100 group-hover:text-emerald-800 dark:bg-emerald-950/80 dark:text-stone-400 dark:group-hover:bg-emerald-900 dark:group-hover:text-emerald-300"
						>
							{item.num}
						</span>
						<div>
							<p class="text-sm font-semibold text-stone-900 dark:text-stone-100">
								{item.title}
							</p>
							<p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
								{item.desc}
							</p>
						</div>
					</div>

					<div class="flex shrink-0 items-center gap-3">
						{#if item.best() > 0}
							<span
								class="rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 tabular-nums ring-1 ring-emerald-200/70 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800/70"
							>
								Best: {item.best()}%
							</span>
						{:else if item.badge}
							<span
								class="hidden rounded-md bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600 sm:inline-block dark:bg-emerald-950/80 dark:text-stone-400"
							>
								{item.badge}
							</span>
						{/if}
						<svg
							class="h-4 w-4 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600 dark:text-stone-500 dark:group-hover:text-emerald-400"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="m9 18 6-6-6-6" />
						</svg>
					</div>
				</a>
			{/each}
		</div>
	</section>

	<!-- Recent Activity & Data Management -->
	<section
		class="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 dark:border-emerald-900/70 dark:bg-[#111a16]"
	>
		<div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
			<div>
				<h3 class="text-sm font-bold text-stone-900 dark:text-stone-50">
					Data &amp; Riwayat Latihan
				</h3>
				<p class="mt-0.5 text-xs text-stone-500 tabular-nums dark:text-stone-400">
					Tersimpan di localStorage browser • {progressStore.state.totalXp} XP •
					{memorizedInJuz}/{activeSurahs.length} surat hafal ({activeMeta.title}) • {progressStore
						.state.totalAnswered} soal terjawab
				</p>
			</div>

			<input
				bind:this={importInputEl}
				type="file"
				accept=".json,application/json"
				onchange={handleImportBackup}
				class="hidden"
				aria-label="Import file backup progres"
			/>

			{#if !confirmReset}
				<div class="flex flex-wrap items-center gap-2">
					<button
						type="button"
						onclick={handleExportBackup}
						class="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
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
							<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
							<polyline points="7 10 12 15 17 10" />
							<line x1="12" x2="12" y1="15" y2="3" />
						</svg>
						<span>Export Progres</span>
					</button>

					<button
						type="button"
						onclick={() => importInputEl?.click()}
						class="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-stone-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-900/70 dark:bg-emerald-950/30 dark:text-stone-200 dark:hover:bg-emerald-900/50"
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
							<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
							<polyline points="17 8 12 3 7 8" />
							<line x1="12" x2="12" y1="3" y2="15" />
						</svg>
						<span>Import Progres</span>
					</button>

					<button
						type="button"
						disabled={!hasAnyData}
						onclick={() => {
							confirmReset = true;
							resetDoneMessage = false;
							backupFeedback = null;
						}}
						class="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition {hasAnyData
							? 'border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50'
							: 'cursor-not-allowed border border-stone-200/70 bg-stone-100 text-stone-400 dark:border-emerald-950 dark:bg-emerald-950/30 dark:text-stone-600'}"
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
							<path d="M3 6h18" />
							<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
							<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
						</svg>
						<span>Reset Semua Data</span>
					</button>
				</div>
			{:else}
				<div class="flex flex-wrap items-center gap-2">
					<span class="text-xs font-medium text-rose-600 dark:text-rose-400">
						Hapus semua progres, XP &amp; hafalan?
					</span>
					<button
						type="button"
						onclick={() => {
							progressStore.resetProgress();
							melanjutkanAyatStore.resetAll();
							hafalUrutanStore.resetAll();
							confirmReset = false;
							resetDoneMessage = true;
						}}
						class="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
					>
						Ya, Reset Semua
					</button>
					<button
						type="button"
						onclick={() => (confirmReset = false)}
						class="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-emerald-800 dark:bg-emerald-950 dark:text-stone-200"
					>
						Batal
					</button>
				</div>
			{/if}
		</div>

		{#if backupFeedback}
			<div
				class="mt-4 rounded-xl border px-4 py-2.5 text-xs font-medium {backupFeedback.type ===
				'success'
					? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300'
					: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/60 dark:text-rose-300'}"
			>
				{backupFeedback.message}
			</div>
		{/if}

		{#if resetDoneMessage}
			<div
				class="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300"
			>
				Semua data progres, XP, streak, dan status hafalan telah direset.
			</div>
		{/if}

		{#if progressStore.state.recentSessions.length > 0}
			<div class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
				{#each progressStore.state.recentSessions.slice(0, 6) as session (session.id)}
					<div
						class="flex items-center justify-between rounded-xl border border-stone-200/70 bg-stone-50/70 px-3.5 py-2.5 dark:border-emerald-900/50 dark:bg-emerald-950/30"
					>
						<div class="min-w-0">
							<p class="truncate text-xs font-semibold text-stone-800 dark:text-stone-100">
								{MODE_LABELS[session.mode]}
							</p>
							{#if session.surahNumber}
								<p class="font-arabic text-sm text-emerald-700 dark:text-emerald-400">
									{getSurahByNumber(session.surahNumber)?.arabicName}
								</p>
							{/if}
						</div>
						<span
							class="ml-2 shrink-0 rounded-md bg-emerald-100/80 px-2 py-0.5 text-xs font-bold text-emerald-800 tabular-nums dark:bg-emerald-900/60 dark:text-emerald-200"
						>
							{session.score}/{session.total}
						</span>
					</div>
				{/each}
			</div>
		{/if}
	</section>
</div>
