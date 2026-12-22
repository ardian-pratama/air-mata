# NOTES.md — Migrasi `AirMataPreview.jsx` ke Remotion v4 TypeScript

## Ringkasan Migrasi
- Seluruh shim Remotion (`useCurrentFrame`, `useVideoConfig`, `interpolate`, `spring`, `Easing`, `AbsoluteFill`, `Sequence`, `Img`, `staticFile`, `random`) telah diganti dengan paket **`remotion` v4 asli**.
- Seluruh antarmuka Player (tombol play/pause, scrubber RMS, upload lagu, panel lirik, panel foto, toggle safe area) telah **dibuang**.
- `<Audio src={staticFile('audio/air-mata.mp3')} />` dipasang **satu kali** di dalam `src/Main.tsx`.
- Kode dipecah ke struktur folder sesuai `ARCHITECTURE.md`:
  - `src/config/timeline.ts` (`FPS=60`, `W=1920`, `H=1080`, `TOTAL_FRAMES=1226`, `SCENES`)
  - `src/config/media.ts` (tipe `MainProps`, `PhotoSlots`, helper foto galeri)
  - `src/data/lyrics.json` (8 baris lirik sinkron dari `AirMataPreview.jsx`)
  - `src/data/audio.ts` (`ONSETS`, `RMS`, `pulse`, `pulseWeighted`, `rmsAt`)
  - `src/design/{tokens,fonts,motion}.ts`
  - `src/context/SceneStartContext.tsx` (`SceneStartContext` + `SceneMetaContext` + `useSceneInfo`)
  - `src/camera/CameraRig.tsx`
  - `src/transitions/Transition.tsx`
  - `src/components/{LyricLine.tsx,lyricsUtils.ts}`
  - `src/components/ios/*` (`StatusBar`, `DynamicIsland`, `HomeIndicator`, `IosKeyboard`, `GenericWaveDropIcon`)
  - `src/components/fx/*` (`FilmGrainAndVignette`, `WaterDroplets`)
  - `src/scenes/S01_Lockscreen.tsx` … `S16_Larut.tsx`
  - `src/Main.tsx`, `src/Root.tsx`, `src/index.ts`
- `src/Root.tsx` mendaftarkan composition `Main` serta composition mandiri `S01`…`S16`.

## Keputusan Teknis yang Dipertahankan
1. **Rasio 16:9 (`1920×1080 @60fps`, 1226 frame):** Dipertahankan persis sesuai `AirMataPreview.jsx` terbaru (bukan dikembalikan ke 9:16 `1080×1920` dari draf awal `SPEC.md`).
2. **Tanggal & Waktu UI:** `Senin, 21 Des` / `21 Des` dan `22:14` dipertahankan persis seperti pada `AirMataPreview.jsx`.
3. **Interpolasi Ter-clamp:** Karena `interpolate()` di Remotion v4 default-nya `'extend'`, semua pemanggilan memakai `clampInterpolate()` (`extrapolateLeft: 'clamp'`, `extrapolateRight: 'clamp'`).
4. **Preroll 7 Frame:** Tiap `<Sequence>` dimulai di `Math.max(0, scene.start - 7)` dengan durasi `+14` (S01 mulai 0, S16 berakhir 1226), dan `SceneStartContext + useCurrentFrame()` mengoreksi frame lokal sehingga `0` = awal resmi scene.
5. **Foto Opsional:** Slot `photos` default kosong (`null` / `[]`) agar tidak memicu error 404 saat render. Untuk memakai foto lokal, simpan di `public/photos/` dan kirim lewat `--props` JSON atau ubah default di `src/Root.tsx`.

## Perlu Dipenuhi Sebelum Render
1. **File audio wajib ada:** Letakkan MP3 Anda di:
   ```
   public/audio/air-mata.mp3
   ```
   Atau jalankan scaffolder dengan `--audio path/ke/air-mata.mp3`.
2. **Validasi lirik & font:** `src/design/fonts.ts` memuat `Inter Tight`, `Instrument Serif`, dan `Inter` dari Google Fonts saat browser Remotion memiliki akses internet, dengan fallback ke font sistem jika offline.

## Perintah Verifikasi & Render
Jalankan di dalam folder project ini:

```bash
npm install
node scripts/check-lyrics.mjs
npx tsc --noEmit
node scripts/render-stills.mjs
npx remotion render Main out/video.mp4 --codec=h264 --crf=16
```

Atau otomatis dari skrip Python:

```bash
python3 scaffold_remotion_project.py --out ./air-mata-remotion --audio ./air-mata.mp3 --all
```

## Status Eksekusi Lingkungan
Project ini dibangkitkan dalam bentuk skrip Python (`scaffold_remotion_project.py`). Perintah `npx tsc --noEmit`, render still tiap batas scene, dan `npx remotion render Main out/video.mp4 --codec=h264 --crf=16` **belum dieksekusi di sandbox chat** dan harus dijalankan di lingkungan lokal Anda yang memiliki Node.js + Chromium/FFmpeg.

## Pemeriksaan terhadap `CHECKLIST.md`
- [x] `package.json`, `tsconfig.json`, `remotion.config.ts`, `src/index.ts`, `src/Root.tsx`, `src/Main.tsx`
- [x] `src/data/lyrics.json` tanpa baris kosong (divalidasi oleh `scripts/check-lyrics.mjs`)
- [x] `<Audio src={staticFile('audio/air-mata.mp3')} />` dipasang satu kali di `Main`
- [x] Tidak ada `Math.random()`, `Date.now()`, CSS `@keyframes`, atau `transition` di scene
- [x] Semua `interpolate()` ter-clamp via `clampInterpolate()`
- [x] `LyricLine` membaca frame global via `SceneStartContext + useCurrentFrame()`
- [x] Tidak ada logo merek resmi; hanya ikon SVG generik
- [ ] `npx tsc --noEmit` (dijalankan lokal)
- [ ] Render still tiap batas scene (dijalankan lokal via `scripts/render-stills.mjs`)
- [ ] `npx remotion render Main out/video.mp4 --codec=h264 --crf=16` (dijalankan lokal)
