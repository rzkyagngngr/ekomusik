# Handover — EKO MUSIK

## Ringkasan

Situs profil toko perkusi Islami **EKO MUSIK**. Bahasa desain terinspirasi keynote produk premium (referensi: Solis Audio/VibeFather): putih dominan, hijau secondary, tipografi editorial (Fraunces + Space Grotesk + JetBrains Mono), scroll-driven 3D parallax, light/dark mode.

## Struktur

```
index.html          — markup: topbar, reel (4 acts), chapters, galeri, kontak
src/main.ts         — semua logika: theme, 3D stage, scroll engine, galeri, lightbox
src/style.css       — design tokens + layout + dark mode
public/models/      — GLB: tripo-a (darbuka), tripo-b (rebana), tripo-c (bedug)
                      + rebana/darbuka/bedug.glb versi prosedural lama (cadangan)
public/img/         — 104 foto produk WebP (dari shopee_ready, 169 MB -> 5,9 MB)
public/catalog.json — katalog produk
scripts/convert-models.mjs — pipeline kompresi model
viewer.html         — viewer debug model: /viewer.html?m=tripo-a
```

## Cara kerja scroll engine

Satu nilai `smooth` (0-1) dari tinggi `#reel` menggerakkan semua: rotasi/posisi model 3D, visibility act, parallax. `WINDOWS` di main.ts mengatur rentang progress tiap instrumen. Debug: `?scrub=0.5` memaksa progress; `?flat=1` menyembunyikan reel; `?only=galeri` isolasi galeri.

## Pipeline aset

**Model 3D** — sumber Tripo AI (~1 juta tris, 10-18 MB). Jalankan `node scripts/convert-models.mjs`:
simplify 3% + tekstur WebP 1024px -> **0.4-0.7 MB per model**.

PENTING — pelajaran kompresi: **jangan pakai draco/quantize/meshopt() untuk output** — decode chain-nya hang di three.js (terbukti saat testing; file valid tapi `loader.load` tidak pernah resolve). Output polos (tanpa kompresi geometri) sudah cukup kecil karena simplifikasi agresif. Input tripo memakai EXT_meshopt_compression, jadi MeshoptDecoder tetap dipasang di loader.

**Foto** — PNG katalog dikonversi ke WebP q80, lazy-load di galeri.

## Status & sisa pekerjaan

- [x] Hero 3D + reel 3 instrumen scrub-scroll
- [x] Light/dark mode (localStorage)
- [x] Chapters per kategori dengan kolase parallax
- [x] Galeri 104 varian + filter chips + lightbox
- [x] Model Tripo terintegrasi (darbuka=a, rebana=b, bedug=c — **verifikasi visual urutannya**)
- [ ] **Mobile-first belum dipoles** — layout chapter/galeri perlu media query < 768px
- [ ] Orientasi/tilt tiap model baru perlu tuning manual (MODELS di main.ts)
- [ ] JS bundle 627 KB — bisa di-split dengan dynamic import three.js
- [ ] Model prosedural lama masih ada di public/models — hapus kalau tidak dipakai
