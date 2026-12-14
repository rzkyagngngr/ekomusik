# PRD — EKO MUSIK (rebuild spec)

Dokumen ini cukup untuk membangun ulang situs dari nol tanpa melihat kode lama.

## 1. Konsep produk

Situs profil (bukan ecommerce) untuk toko perkusi Islami **EKO MUSIK**. Satu halaman panjang, scroll-driven 3D parallax, light & dark mode. Referensi bahasa desain: keynote launch produk premium (Solis Audio / Teenage Engineering) — objek yang bicara, UI setipis mungkin, zero marketing fluff. Nuansa warna: **putih dominan, hijau secondary**. Bukan ecommerce: tidak ada cart, tidak ada harga — CTA hanya WhatsApp & link Shopee.

## 2. Lokasi aset (penting!)

### 2a. Model 3D — dua sumber

**Sudah dikompres, siap pakai** (copy apa adanya):
```
ekomusik-web/public/models/tripo-a.glb   (480 KB) — DARBUKA (tinggi, Y dominant)
ekomusik-web/public/models/tripo-b.glb   (660 KB) — REBANA  (perlu verifikasi visual)
ekomusik-web/public/models/tripo-c.glb   (370 KB) — BEDUG   (horizontal, sumbu panjang Z)
```
Plus cadangan prosedural: `rebana.glb`, `darbuka.glb`, `bedug.glb` (low-poly stylized, 90-210 KB).

**Sumber mentah** (kalau perlu re-encode): `C:\Users\ILCS\Downloads\tripo_pbr_model_*_meshopt.glb`
- `...d5136893...` = a (darbuka), `...e0d0e3b3...` = b, `...49ffcd60...` = c
- Masing-masing 10-18 MB, ~1 juta segitiga. Pipeline kompresi: simplify ke 3% + tekstur WebP 1024px via `@gltf-transform`. **JANGAN pakai draco/quantize/meshopt compression di output — decode chain-nya hang di three.js.**

### 2b. Foto produk

**Sudah dikonversi WebP, siap pakai:**
```
ekomusik-web/public/img/*.webp           — 104 foto (5,9 MB total)
ekomusik-web/public/catalog.json         — indeksnya
```

**Sumber mentah** (PNG sintetis, 169 MB): `C:\Users\ILCS\Documents\musik\shopee_ready\<kategori>\<varian>\*.png`
- Kategori: `angklung`, `bedug`, `darbuka`, `keprak`, `rebana`
- Contoh: `shopee_ready/rebana/baut_biru_multi_ukuran/1_hero.png`
- Konversi: WebP kualitas 80, nama file `<kategori>--<varian>--<fileasli>.webp`

### 2c. Schema catalog.json

```json
{
  "<kategori>": [
    {
      "id": "<varian_slug>",
      "images": [
        { "src": "img/<file>.webp", "kind": "1_hero|2_ukuran|3_detail|photo" }
      ]
    }
  ]
}
```
Kategori: angklung (3 varian), bedug, darbuka, keprak, rebana — total 104 foto.

## 3. Design system

### Palet (CSS custom properties)

| token | light | dark |
|---|---|---|
| `--paper` (bg) | `#f7f5ef` | `#0a120e` |
| `--paper-2` | `#efeadf` | `#0e1a14` |
| `--ink` | `#15211b` | `#f0ebdd` |
| `--ink-soft` | `#43534b` | `#9fb0a6` |
| `--green` (aksen utama) | `#0b5c3f` | `#2fae7d` |
| `--green-bright` | `#12805a` | `#3ecf95` |
| `--brass` (aksen kedua) | `#b0832f` | `#cfa14a` |
| `--card` | `#fffdf8` | `#101c15` |

Dark mode: atribut `data-theme` di `<html>`, persist di `localStorage` key `eko-theme`, respect `prefers-color-scheme`, set SEBELUM paint (inline script di head, anti-flash).

### Tipografi (fontsource, self-hosted)

- **Fraunces** 500/600 — judul editorial, `letter-spacing:-.02em`, hero `clamp(3.6rem,11vw,9.5rem)` line-height .92
- **Space Grotesk** 400/500 — body
- **JetBrains Mono** 400 — kicker/label, uppercase `letter-spacing:.28em`, ukuran .72rem

## 4. Struktur halaman (atas → bawah)

1. **Topbar fixed** — brand mark (lingkaran ganda SVG) + "EKO**MUSIK**" (MUSIK hijau), nav: Instrumen/Galeri/Kontak, tombol toggle tema (ikon matahari/bulan, rotate 18° saat hover). Background blur gradient muncul setelah scroll > 40px.
2. **Reel 3D** — 4 act × 100vh, canvas `#stage` fixed di belakang:
   - Act 0 hero: kicker "PERKUSI ISLAMI · BUATAN TANGAN", judul "EKO MUSIK", sub "Rebana, bedug, darbuka — digulung dari kayu pilihan, disetel satu per satu sebelum berangkat.", hint "gulir perlahan" dengan ikon mouse
   - Act 1 "01 — Rebana / Frame yang menjawab telapak."
   - Act 2 "02 — Darbuka / Cawan yang bernyanyi tajam."
   - Act 3 "03 — Bedug / Bass yang memanggil."
3. **Chapters** (`#instrumen`) — header "Koleksi / Lima keluarga bunyi." lalu 5 chapter (rebana, bedug, darbuka, keprak, angklung). Tiap chapter: index "01 / REBANA", judul, deskripsi (copy di bawah), chips 5 varian pertama, kolase 3 foto produk berlapis yang ber-parallax beda kecepatan (data-speed 0.06 / -0.1 / 0.14; foto pertama berbentuk arch).
4. **Craft strip** — band hijau penuh, 4 angka count-up saat masuk viewport: 12 tahun bengkel berdiri / 104 varian / 3 kali disetel / 1 bengkel bukan pabrik.
5. **Galeri** (`#galeri`) — "Lihat lebih dekat.", chips filter (semua + 5 kategori), grid foto (5 kolom desktop) dengan label `<KATEGORI> · <VARIAN>` overlay, klik → lightbox `<dialog>`.
6. **Footer** (`#kontak`) — "Mau dengar bunyinya dulu?", copy, CTA WhatsApp (`btn-primary` hijau) + Toko Shopee (`btn-ghost`), fine print.

### Copy chapters (persis)

- **Rebana** — "Tulang punggung majelis. Frame mahoni yang ringan di pangkuan, membran kambing yang menjawab lembutnya tepakan — dari hadroh pelan sampai qosidah cepat."
- **Bedug** — "Suara paling tua di kampung. Barel kayu beranyaman tali, dipukul sekali dan seluruh gang tahu waktunya sudah tiba."
- **Darbuka** — "Yang menari di atas irama. Cawan sempit, nada tajam — ka-nya melesat di sela-sela pukulan rebana seperti percikan."
- **Keprak** — "Kecil tapi pemegang tempo. Suara keringnya memagari irama agar seluruh pemain tetap dalam satu langkah."
- **Angklung** — "Bambu yang digoyang menjadi nada. Satu alat satu nada — dimainkan bersama, berubah menjadi melodi yang utuh."

## 5. Mesin scroll & 3D (inti pengalaman)

- Satu nilai `progress` ∈ [0,1] dihitung dari bounding rect `#reel` (total tinggi reel minus viewport). Nilai `smooth` mengejar `target` dengan lerp 0.075/frame (buttery, bukan smooth-scroll library).
- **Window aktif model:** rebana [0, 0.46], darbuka [0.46, 0.75], bedug [0.75, 1.0]. Di luar window → `visible=false`. Transisi masuk/keluar: rotasi Y berputar (`spin` per model) + drift posisi X ke kanan (model menempati separuh kanan layar desktop).
- Teks act fade in/out berdasarkan window lokal dengan easing `t*t*(3-2t)`.
- Respect `prefers-reduced-motion` (skip lerp, langsung snap).
- **Scene:** kamera perspective FOV 34 di z=5.4. Lighting "studio keynote": SpotLight putih key (intensity 180, posisi 3,6,4), DirectionalLight rim hijau `#2fae7d` (2.2, dari -4,2,-3), fill hangat `#ffe6c0` (0.9), ambient 0.55, environment RoomEnvironment PMREM (intensity 0.55), ACESFilmic tone mapping exposure 1.05.
- **Contact shadow:** plane 3.2×3.2 dengan radial gradient canvas texture (bukan shadow map — lebih ringan).
- **Normalisasi model saat load:** hitung bbox, scale agar dimensi maks = `fit` (rebana 2.3, darbuka 2.6, bedug 2.8), pusatkan ke origin. Tilt per model: rebana (0.9,0,-0.22), darbuka (0,0,0), bedug (0.1,0,0).
- Canvas `pointer-events:none`, `position:fixed`, fade out (`opacity:0`) setelah reel selesai (`past-reel`).
- Renderer: `setPixelRatio(min(devicePixelRatio, 2))`.

## 6. Stack & batasan teknis

- **Vite + TypeScript + three@0.187**, fontsource. Tanpa framework UI, tanpa GSAP — murni rAF + lerp.
- GLTFLoader + **MeshoptDecoder wajib dipasang** (output mengekspor EXT_meshopt_compression dari input tripo).
- Target payload first load < 1 MB sebelum foto lazy. Budget per model 3D ≤ 1 MB.
- Foto galeri `loading="lazy"`.
- Tidak ada video, tidak ada hero image besar — semua real-time.
- Mobile-first: layout chapter bergeser kolom tunggal, grid galeri 2 kolom, model 3D center di bawah teks pada < 768px.

## 7. Acceptance criteria

1. Scroll halus 60fps di laptop menengah; model berganti mengikuti window progress.
2. Dark/light toggle tanpa flash saat reload.
3. `npm run build` sukses; `dist` siap deploy static host mana pun.
4. Lighthouse performance ≥ 85 mobile dengan foto lazy.
5. Semua copy persis seperti spesifikasi di atas.
