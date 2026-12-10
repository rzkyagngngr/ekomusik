# EKO MUSIK

Situs profil toko perkusi Islami — rebana, bedug, darbuka, keprak, angklung.
Scroll-driven 3D parallax, light/dark mode, katalog 104 varian.

## Menjalankan

```bash
npm install
npm run dev      # dev server (Vite)
npm run build    # produksi -> dist/
npm run preview  # tes hasil build
```

## Stack

- Vite + TypeScript, tanpa framework UI
- Three.js — model GLB di-scrub oleh scroll (satu nilai progress menggerakkan semuanya)
- Model 3D: Tripo AI, dikompres via `scripts/convert-models.mjs` (target ≤ 1 MB/model)
- Foto produk: WebP lazy-loaded, sumber dari katalog Shopee

Dokumentasi lengkap ada di [HANDOVER.md](HANDOVER.md).
