# حِفْظُ الْقُرْآنِ — Hifdz Al-Qur'an

Aplikasi web interaktif untuk membantu proses menghafal, murojaah, dan kuis Al-Qur'an multi-juz (saat ini tersedia **Juz 1** dan **Juz 30**, siap dikembangkan ke seluruh 30 juz) secara langsung dengan teks Arab Uthmani **tanpa terjemah sama sekali**.

Seluruh progres latihan disimpan secara lokal di browser menggunakan `localStorage` tanpa perlu login.

## Struktur Data Tersebar

Data mushaf dipisah per surat dan per juz agar ringan diproses:
- `src/lib/data/surahs/001.ts`, `002.ts`, `078.ts`–`114.ts`: data ayat per surat.
- `src/lib/data/juz/juz01.ts`, `juz30.ts`: definisi segmen ayat untuk masing-masing juz.
- `src/lib/data/juz/index.ts`: registry seluruh juz yang tersedia.

## Fitur Utama

1. **Tebak Urutan Surat** — Menebak surat sebelum, sesudah, serta nomor urut surat (78–114).
2. **Tebak Jumlah Ayat** — Menguji hafalan jumlah ayat dari setiap surat di Juz 'Amma.
3. **Tebak Makkiyah / Madaniyah** — Membedakan golongan surat Makkiyah dan Madaniyah.
4. **Tebak Lanjutan Ayat x di Surat x** — Memilih surat terlebih dahulu, lalu menebak ayat lanjutan dari ayat yang ditampilkan.
5. **Tebak Sebelum Ayat x di Surat x** — Memilih surat terlebih dahulu, lalu menebak ayat sebelum ayat yang ditampilkan.
6. **Mode Murojaah & Baca Mushaf** — Membaca surat Juz 30 (Arab saja), dilengkapi **Mode Uji Hafalan (Samar)** untuk mengaburkan ayat dan mengetuknya saat ingin mengintip, serta penanda **Sudah Hafal**.
7. **Progres Lokal (`localStorage`)** — Menyimpan XP, streak jawaban, akurasi per mode, status hafalan per surat, riwayat sesi, serta tema terang/gelap.
8. **Responsif Mobile & Desktop** — Mendukung tampilan sentuh di ponsel maupun shortcut keyboard (`1`–`4` untuk memilih jawaban, `Enter`/`Space` untuk lanjut) di desktop.

## Teknologi

- [SvelteKit](https://svelte.dev/docs/kit) + Svelte 5 (Runes)
- [Tailwind CSS v4](https://tailwindcss.com/)
- TypeScript
- Tipografi Arab: `Amiri Quran` & `Amiri`
- Pengujian: Vitest & Playwright

## Menjalankan Proyek

```sh
# Install dependencies
bun install

# Jalankan server development
bun run dev
```

## Pengujian & Build

```sh
# Typecheck
bun run check

# Unit test
bun run test:unit --run src/lib/quiz/generator.spec.ts

# E2E test (Playwright)
npx playwright test src/routes/page.svelte.e2e.ts

# Build produksi
bun run build
```
