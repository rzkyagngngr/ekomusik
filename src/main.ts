import './style.css';
import '@fontsource/fraunces/500.css';
import '@fontsource/fraunces/600.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/jetbrains-mono/400.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/* ================= THEME ================= */
const themeBtn = document.getElementById('theme-toggle')!;
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('eko-theme', next); } catch {}
});

/* ================= LANGUAGE ================= */
type Lang = 'id' | 'en';
const I18N: Record<Lang, Record<string, unknown>> = {
  id: {
    meta: {
      title: 'EKO MUSIK — Toko Musik Muslim Modern',
      description: 'EKO MUSIK — toko musik muslim modern: rebana, gitar, sound system, dan perlengkapan musik. Stok jelas, bisa tanya dulu sebelum beli.',
    },
    nav: { instruments: 'Instrumen', process: 'Layanan', gallery: 'Galeri', contact: 'Kontak' },
    hero: {
      kicker: 'Toko Musik Muslim · Modern',
      title: 'Musik untuk majelis,<br/><em>latihan, dan panggung.</em>',
      sub: 'Rebana, gitar, sound system, dan perlengkapan musik — pilih alat yang sesuai, lalu tanyakan stoknya langsung.',
      primary: 'Lihat koleksi',
      secondary: 'Tanya stok',
      hint: 'sentuh instrumen · gulir',
    },
    acts: {
      rebana: {
        kicker: '01 — Rebana',
        title: 'Rebana untuk<br/>hadroh dan majelis.',
        copy: 'Tersedia beberapa ukuran dan finishing. Cocok untuk pemakaian rutin majelis, sekolah, atau acara.',
      },
      darbuka: {
        kicker: '02 — Darbuka',
        title: 'Darbuka untuk<br/>ritme yang hidup.',
        copy: 'Pilihan darbuka dengan respons cepat untuk latihan, pengiring qosidah, atau kebutuhan panggung.',
      },
      bedug: {
        kicker: '03 — Bedug',
        title: 'Bedug untuk<br/>masjid dan acara.',
        copy: 'Tersedia pilihan bedug kayu dengan suara besar. Ukuran bisa disesuaikan dengan kebutuhan ruangan.',
      },
      angklung: {
        kicker: '04 — Angklung',
        title: 'Angklung untuk<br/>sekolah dan komunitas.',
        copy: 'Satu tabung satu nada. Bisa dibeli satuan atau satu set — sentuh modelnya untuk mencoba bunyi.',
      },
    },
    collection: {
      kicker: 'Koleksi',
      title: 'Pilihan instrumen di toko.',
      copy: 'Selain perkusi tradisional, kami juga melayani kebutuhan gitar, sound system, dan perlengkapan pendukung. Tanyakan stok terbaru lewat WhatsApp.',
    },
    process: {
      kicker: 'Layanan toko',
      title: 'Belanja lebih mudah, dari pilih alat sampai siap dipakai.',
      one: { title: 'Tentukan kebutuhan', copy: 'Untuk majelis, sekolah, latihan pribadi, atau sound acara — kami bantu arahkan pilihan yang sesuai.' },
      two: { title: 'Cek stok dan ukuran', copy: 'Tanyakan varian, ukuran, warna, dan kisaran harga sebelum datang ke toko atau checkout online.' },
      three: { title: 'Cek kondisi alat', copy: 'Alat dicek kelengkapan dan kondisi dasarnya sebelum diserahkan atau dikirim.' },
      four: { title: 'Ambil atau kirim', copy: 'Bisa datang langsung ke toko, belanja lewat Shopee, atau konsultasi dulu melalui WhatsApp.' },
    },
    craft: {
      one: 'tahun melayani pelanggan',
      two: 'varian dalam katalog',
      three: 'tahap cek sebelum kirim',
      four: 'toko fisik & online',
    },
    gallery: {
      kicker: 'Galeri',
      title: 'Lihat lebih dekat.',
      copy: 'Lihat sebagian varian yang tersedia. Untuk gitar, sound system, dan stok lainnya, silakan tanya langsung.',
      all: 'Semua',
    },
    footer: {
      kicker: 'Kontak',
      title: 'Tanya stok<br/>dulu?',
      copy: 'Butuh rebana, gitar, sound system, atau perlengkapan lain? Kirim kebutuhan Anda, kami bantu cek.',
      shopee: 'Toko Shopee',
      address: 'Alamat Toko',
      fine: 'EKO MUSIK — toko musik muslim modern · harga & stok mengikuti toko resmi',
      creditPrefix: 'Suara angklung:',
    },
    aria: { theme: 'Ganti tema', language: 'Ganti bahasa', close: 'Tutup', product: 'foto produk' },
    chapters: {
      rebana: {
        title: 'Rebana',
        desc: 'Pilihan rebana untuk majelis, sekolah, dan pemain hadroh. Tersedia beberapa ukuran, finishing, dan model baut.',
      },
      bedug: {
        title: 'Bedug',
        desc: 'Pilihan bedug kayu untuk masjid, majelis, dan acara. Tanyakan ukuran serta ketersediaan sebelum datang.',
      },
      darbuka: {
        title: 'Darbuka',
        desc: 'Pilihan darbuka untuk latihan dan pengiring. Cocok untuk pemain yang membutuhkan respons cepat dan nada tegas.',
      },
      keprak: {
        title: 'Keprak',
        desc: 'Keprak untuk menjaga tempo dalam permainan hadroh. Ringkas dibawa dan mudah dipakai latihan.',
      },
      angklung: {
        title: 'Angklung',
        desc: 'Angklung untuk sekolah, komunitas, dan acara. Bisa satuan per nada atau set — coba nadanya langsung di halaman ini.',
      },
    },
  },
  en: {
    meta: {
      title: 'EKO MUSIK — Modern Muslim Music Store',
      description: 'EKO MUSIK — a modern Muslim music store: rebana, guitars, sound systems, and musical accessories. Ask before you buy.',
    },
    nav: { instruments: 'Instruments', process: 'Service', gallery: 'Gallery', contact: 'Contact' },
    hero: {
      kicker: 'Muslim Music Store · Modern',
      title: `Music for gatherings,<br/><em>practice, and the stage.</em>`,
      sub: 'Rebana, guitars, sound systems, and musical accessories — choose what fits, then ask us about availability.',
      primary: 'View collection',
      secondary: 'Ask about stock',
      hint: 'touch the instruments · scroll',
    },
    acts: {
      rebana: {
        kicker: '01 — Rebana',
        title: 'Rebana for<br/>hadroh and gatherings.',
        copy: 'Available in several sizes and finishes. Suitable for regular gatherings, schools, and events.',
      },
      darbuka: {
        kicker: '02 — Darbuka',
        title: 'Darbuka for<br/>a lively rhythm.',
        copy: 'A selection of responsive darbukas for practice, qasidah accompaniment, or stage use.',
      },
      bedug: {
        kicker: '03 — Bedug',
        title: 'Bedug for<br/>mosques and events.',
        copy: 'Wooden bedug options with a big sound. Sizes can be matched to the room and use case.',
      },
      angklung: {
        kicker: '04 — Angklung',
        title: 'Angklung for<br/>schools and communities.',
        copy: 'One tube, one note. Available individually or as a set — touch the model to try the sound.',
      },
    },
    collection: {
      kicker: 'Collection',
      title: 'Instruments available in store.',
      copy: 'Besides traditional percussion, we also help with guitars, sound systems, and supporting equipment. Ask for current stock on WhatsApp.',
    },
    process: {
      kicker: 'Store service',
      title: 'Easier shopping, from choosing the right instrument to getting it ready to use.',
      one: { title: 'Define your needs', copy: 'For gatherings, schools, personal practice, or event sound — we help point you to the right option.' },
      two: { title: 'Check stock and sizes', copy: 'Ask about variants, sizes, colors, and price ranges before visiting the store or checking out online.' },
      three: { title: 'Check the instrument', copy: 'We check basic condition and completeness before the item is handed over or shipped.' },
      four: { title: 'Pickup or delivery', copy: 'Visit the store, order through Shopee, or consult first through WhatsApp.' },
    },
    craft: {
      one: 'years serving customers',
      two: 'variants in the catalogue',
      three: 'checks before shipping',
      four: 'physical & online store',
    },
    gallery: {
      kicker: 'Gallery',
      title: 'Take a closer look.',
      copy: 'See some of the available variants. For guitars, sound systems, and other stock, please ask us directly.',
      all: 'All',
    },
    footer: {
      kicker: 'Contact',
      title: 'Want to ask<br/>about stock?',
      copy: 'Need a rebana, guitar, sound system, or other equipment? Send us what you need and we will check it.',
      shopee: 'Shopee Store',
      address: 'Store Location',
      fine: 'EKO MUSIK — modern Muslim music store · prices and stock follow the official store',
      creditPrefix: 'Angklung audio:',
    },
    aria: { theme: 'Switch theme', language: 'Switch language', close: 'Close', product: 'product photo' },
    chapters: {
      rebana: {
        title: 'Rebana',
        desc: 'Rebana options for gatherings, schools, and hadroh players. Available in several sizes, finishes, and fitting styles.',
      },
      bedug: {
        title: 'Bedug',
        desc: 'Wooden bedug options for mosques, gatherings, and events. Ask about size and availability before visiting.',
      },
      darbuka: {
        title: 'Darbuka',
        desc: 'Darbuka options for practice and accompaniment, for players who need quick response and clear articulation.',
      },
      keprak: {
        title: 'Keprak',
        desc: 'Keprak helps keep tempo in hadroh playing. It is compact to carry and easy to use in practice.',
      },
      angklung: {
        title: 'Angklung',
        desc: 'Angklung for schools, communities, and events. Available per note or as a set — try the notes directly on this page.',
      },
    },
  },
};
const langToggle = document.getElementById('lang-toggle')!;
const langParam = new URLSearchParams(location.search).get('lang');
let storedLang: string | null = null;
try { storedLang = localStorage.getItem('eko-lang'); } catch {}
let lang: Lang = langParam === 'en' || langParam === 'id'
  ? langParam
  : storedLang === 'en' ? 'en' : 'id';
let pxLayers: HTMLElement[] = [];

function t(path: string): string {
  let value: unknown = I18N[lang];
  for (const part of path.split('.')) value = (value as Record<string, unknown> | undefined)?.[part];
  return typeof value === 'string' ? value : path;
}
const chapterTitle = (cat: string) => t(`chapters.${cat}.title`);
const chapterDesc = (cat: string) => t(`chapters.${cat}.desc`);

/* ================= CATALOG DATA ================= */
type Img = { src: string; kind: string };
type Variant = { id: string; images: Img[] };
type Catalog = Record<string, Variant[]>;
let catalog: Catalog = {};
try {
  catalog = await (await fetch('/catalog.json')).json();
} catch { catalog = {}; }

const pretty = (s: string) =>
  s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const pickImgs = (v: Variant[], n = 3): Img[] => {
  const all = v.flatMap((x) => x.images.map((im) => ({ ...im, variant: x.id })));
  const heroes = all.filter((i) => i.kind === '1_hero');
  const photos = all.filter((i) => i.kind === 'photo');
  const pool = [...heroes, ...photos, ...all];
  const uniq: Img[] = [];
  const seen = new Set<string>();
  for (const im of pool) {
    if (!seen.has(im.src)) { seen.add(im.src); uniq.push(im); }
    if (uniq.length >= n) break;
  }
  return uniq;
};

/* ================= CHAPTERS ================= */
const CHAPTER_CATS = ['rebana', 'bedug', 'darbuka', 'keprak', 'angklung'];

function buildChapters() {
  const host = document.getElementById('chapter-list')!;
  host.innerHTML = '';
  CHAPTER_CATS.forEach((cat, idx) => {
    const title = chapterTitle(cat);
    const variants = catalog[cat] ?? [];
    const imgs = pickImgs(variants);
    const chips = variants.slice(0, 5).map((v) => `<span>${pretty(v.id)}</span>`).join('');
    const layers = imgs
      .map((im, i) => {
        const arch = i === 0 ? ' px-arch' : '';
        return `<div class="px-layer px-${i + 1}${arch}" data-speed="${[0.06, -0.1, 0.14][i]}">
          <img src="/${im.src}" alt="${title} — ${pretty((im as any).variant ?? '')}" loading="lazy"/></div>`;
      })
      .join('');
    host.insertAdjacentHTML(
      'beforeend',
      `<article class="chapter" data-num="0${idx + 1}">
        <div class="chapter-copy">
          <span class="chapter-index">0${idx + 1} / ${cat.toUpperCase()}</span>
          <h3>${title}</h3>
          <p class="chapter-desc">${chapterDesc(cat)}</p>
          <div class="chapter-variants">${chips}</div>
        </div>
        <div class="chapter-media">${layers}</div>
      </article>`
    );
  });
  pxLayers = [...document.querySelectorAll<HTMLElement>('.px-layer')];
}

/* ================= GALLERY ================= */
function buildGallery() {
  const chipsHost = document.getElementById('chips')!;
  const grid = document.getElementById('grid')!;
  chipsHost.innerHTML = '';
  grid.innerHTML = '';
  const cats = Object.keys(catalog);

  const render = (filter: string) => {
    grid.innerHTML = '';
    for (const cat of cats) {
      if (filter !== 'semua' && cat !== filter) continue;
      for (const v of catalog[cat]) {
        const hero =
          v.images.find((i) => i.kind === '1_hero') ??
          v.images.find((i) => i.kind === 'photo') ??
          v.images[0];
        if (!hero) continue;
        const title = chapterTitle(cat);
        const el = document.createElement('figure');
        el.className = 'card';
        el.innerHTML = `<img src="/${hero.src}" alt="${title} ${pretty(v.id)}" loading="lazy"/>
          <figcaption class="card-cap">${title} · ${pretty(v.id)}</figcaption>`;
        el.addEventListener('click', () => openLightbox(hero.src));
        grid.appendChild(el);
      }
    }
    observeCards();
  };

  ['semua', ...cats].forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'chip' + (i === 0 ? ' active' : '');
    b.textContent = c === 'semua' ? t('gallery.all') : chapterTitle(c);
    b.addEventListener('click', () => {
      chipsHost.querySelectorAll('.chip').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      render(c);
    });
    chipsHost.appendChild(b);
  });
  render('semua');
}

function observeCards() {
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
    { threshold: 0.15 }
  );
  document.querySelectorAll('.card:not(.in)').forEach((c) => io.observe(c));
}

function applyLanguage(next: Lang = lang, persist = false) {
  lang = next;
  if (persist) {
    try { localStorage.setItem('eko-lang', lang); } catch {}
  }
  document.documentElement.lang = lang;
  document.title = t('meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n!);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml!);
  });
  document.querySelectorAll<HTMLElement>('[data-lang-option]').forEach((el) => {
    el.classList.toggle('active', el.dataset.langOption === lang);
  });
  themeBtn.setAttribute('aria-label', t('aria.theme'));
  langToggle.setAttribute('aria-label', t('aria.language'));
  lbImg.alt = t('aria.product');
  lb.querySelector('.lb-close')!.setAttribute('aria-label', t('aria.close'));
  buildChapters();
  buildGallery();
}

langToggle.addEventListener('click', () => {
  applyLanguage(lang === 'id' ? 'en' : 'id', true);
});

/* ================= LIGHTBOX ================= */
const lb = document.getElementById('lightbox') as HTMLDialogElement;
const lbImg = lb.querySelector('img')!;
function openLightbox(src: string) {
  lbImg.src = '/' + src;
  lb.showModal();
}
lb.querySelector('.lb-close')!.addEventListener('click', () => lb.close());
lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });

applyLanguage();

/* ================= COUNT-UP ================= */
{
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target as HTMLElement;
      const target = +(el.dataset.count || '0');
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.max(0, Math.min(1, (t - t0) / 1400));
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.craft-num').forEach((n) => io.observe(n));
}

/* ================= 3D STAGE ================= */
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 0.4, 5.4);
camera.lookAt(0, 0, 0);

// lighting: studio keynote — key spotlight, rim hijau, fill hangat
const key = new THREE.SpotLight(0xffffff, 180, 30, Math.PI / 5, 0.45, 1.6);
key.position.set(3, 6, 4);
scene.add(key);
const rim = new THREE.DirectionalLight(0x2fae7d, 2.2);
rim.position.set(-4, 2, -3);
scene.add(rim);
const fill = new THREE.DirectionalLight(0xffe6c0, 0.9);
fill.position.set(-2, -1, 4);
scene.add(fill);
scene.add(new THREE.AmbientLight(0xffffff, 0.55));

// environment untuk metal/keramik — RoomEnvironment prosedural, tanpa aset
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
}

// contact shadow
function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, 'rgba(0,0,0,.55)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const shadow = new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 3.2),
  new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })
);
shadow.rotation.x = -Math.PI / 2;
shadow.position.y = -1.35;
scene.add(shadow);

// aura geometri Islami + partikel lembut di belakang instrumen
const aura = new THREE.Group();
const ringMat = new THREE.MeshBasicMaterial({ color: 0xd6ad5c, transparent: true, opacity: 0.22, depthWrite: false });
const ringMatGreen = new THREE.MeshBasicMaterial({ color: 0x61d6ad, transparent: true, opacity: 0.14, depthWrite: false });
const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.008, 12, 180), ringMat);
const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.006, 12, 180), ringMatGreen);
ringA.rotation.x = Math.PI / 2.7;
ringB.rotation.x = Math.PI / 2.25;
ringB.rotation.y = 0.34;
aura.add(ringA, ringB);
{
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const radius = i % 2 === 0 ? 1.52 : 0.72;
    const angle = (i % 16) / 16 * Math.PI * 2 + Math.PI / 16;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, -0.05));
  }
  const star = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: 0xd6ad5c, transparent: true, opacity: 0.2 })
  );
  aura.add(star);
}
{
  const count = 120;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const radius = 0.8 + Math.random() * 1.55;
    const angle = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius * 0.82;
    positions[i * 3 + 2] = -0.5 - Math.random() * 1.4;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ color: 0xd9c58c, size: 0.018, transparent: true, opacity: 0.42, depthWrite: false })
  );
  aura.add(particles);
}
aura.visible = false;
scene.add(aura);

// load models
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
type Rig = { root: THREE.Group; inner: THREE.Group; spin: number; tilt: THREE.Euler };
const rigs: Record<string, Rig> = {};
const MODELS: Record<string, { url: string; tilt: [number, number, number]; spin: number; fit: number }> = {
  rebana:   { url: '/models/tripo-c.glb',  tilt: [0.18, 0.55, -0.04], spin: 1.0, fit: 2.3 },
  darbuka:  { url: '/models/tripo-a.glb',  tilt: [0.04, 0, -0.02],    spin: 1.0, fit: 2.45 },
  bedug:    { url: '/models/tripo-b.glb',  tilt: [0.42, 0, -0.1],     spin: 0.8, fit: 2.3 },
  angklung: { url: '/models/angklung.glb', tilt: [0.04, 0.12, -0.02], spin: 0.7, fit: 2.55 },
};

function makeBambooTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#c79a5d';
  g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 3) {
    const wave = Math.sin(x * 0.19) * 0.5 + Math.sin(x * 0.047) * 0.5;
    g.strokeStyle = `rgba(82,45,16,${0.055 + Math.abs(wave) * 0.045})`;
    g.beginPath();
    g.moveTo(x + wave * 2, 0);
    g.bezierCurveTo(x - wave * 4, 82, x + wave * 5, 164, x + wave * 2, 256);
    g.stroke();
  }
  for (let y = 30; y < 256; y += 64) {
    const grad = g.createLinearGradient(0, y - 5, 0, y + 7);
    grad.addColorStop(0, 'rgba(84,48,18,0)');
    grad.addColorStop(0.5, 'rgba(84,48,18,.24)');
    grad.addColorStop(1, 'rgba(255,232,176,.12)');
    g.fillStyle = grad;
    g.fillRect(0, y - 5, 256, 13);
  }
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 3);
  return texture;
}

void Promise.all(
  Object.entries(MODELS).map(([name, cfg]) =>
    new Promise<void>((resolve) => {
      loader.load(cfg.url, (g) => {
        const root = new THREE.Group();
        const inner = g.scene;
        if (name === 'angklung') {
          const bambooMaterial = new THREE.MeshStandardMaterial({
            map: makeBambooTexture(),
            color: 0xd7ad6d,
            roughness: 0.72,
            metalness: 0,
            side: THREE.DoubleSide,
          });
          inner.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) (obj as THREE.Mesh).material = bambooMaterial;
          });
        }
        // normalisasi: fit ke ukuran target, pusatkan ke origin
        const box = new THREE.Box3().setFromObject(inner);
        const size = box.getSize(new THREE.Vector3());
        const ctr = box.getCenter(new THREE.Vector3());
        const s = cfg.fit / Math.max(size.x, size.y, size.z);
        inner.scale.setScalar(s);
        inner.position.sub(ctr.multiplyScalar(s));
        root.add(inner);
        root.visible = false;
        scene.add(root);
        rigs[name] = { root, inner, spin: cfg.spin, tilt: new THREE.Euler(...cfg.tilt) };
        resolve();
      }, undefined, () => resolve());
    })
  )
);

/* ================= INSTRUMENT SOUND ================= */
type InstrumentName = 'rebana' | 'darbuka' | 'bedug' | 'angklung';
type DrumInstrumentName = Exclude<InstrumentName, 'angklung'>;
const SOUND_SRC: Record<DrumInstrumentName, string> = {
  rebana: '/audio/rebana.mp3',
  darbuka: '/audio/darbuka.mp3',
  bedug: '/audio/bedug.mp3',
};
const ANGKLUNG_NOTES = [
  { x: -0.633, src: '/audio/angklung-live-c4.mp3' },
  { x: -0.411, src: '/audio/angklung-live-d4.mp3' },
  { x: -0.189, src: '/audio/angklung-live-e4.mp3' },
  { x: -0.001, src: '/audio/angklung-live-f4.mp3' },
  { x: 0.187, src: '/audio/angklung-live-g4.mp3' },
  { x: 0.375, src: '/audio/angklung-live-a4.mp3' },
  { x: 0.546, src: '/audio/angklung-live-b4.mp3' },
  { x: 0.717, src: '/audio/angklung-live-c5.mp3' },
] as const;
const pulses: Record<InstrumentName, number> = { rebana: 0, darbuka: 0, bedug: 0, angklung: 0 };
const audioPools = new Map<string, HTMLAudioElement[]>();
const audioCursors = new Map<string, number>();

function audioPool(src: string) {
  let pool = audioPools.get(src);
  if (!pool) {
    pool = Array.from({ length: 2 }, () => {
      const audio = new Audio(src);
      audio.preload = 'auto';
      audio.volume = 0.88;
      audio.load();
      return audio;
    });
    audioPools.set(src, pool);
  }
  return pool;
}

for (const src of [...Object.values(SOUND_SRC), ...ANGKLUNG_NOTES.map((note) => note.src)]) audioPool(src);

function playAudio(src: string) {
  const pool = audioPool(src);
  const cursor = audioCursors.get(src) ?? 0;
  const audio = pool[cursor % pool.length];
  audioCursors.set(src, cursor + 1);
  audio.pause();
  audio.currentTime = 0;
  void audio.play().catch(() => {});
}

function playInstrumentSound(name: InstrumentName, noteIndex?: number) {
  if (name === 'angklung') {
    const index = Math.min(ANGKLUNG_NOTES.length - 1, Math.max(0, noteIndex ?? 3));
    playAudio(ANGKLUNG_NOTES[index].src);
    return;
  }
  playAudio(SOUND_SRC[name]);
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const pickBox = new THREE.Box3();
const pickSphere = new THREE.Sphere();
const pickCenter = new THREE.Vector3();
type InstrumentPick = { name: InstrumentName; distance: number; point: THREE.Vector3 };
function pickInstrument(clientX: number, clientY: number): InstrumentPick | null {
  pointer.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  let best: InstrumentPick | null = null;
  for (const name of Object.keys(rigs) as InstrumentName[]) {
    const rig = rigs[name];
    if (!rig?.root.visible) continue;
    const hit = raycaster.intersectObject(rig.root, true)[0];
    if (hit) {
      if (!best || hit.distance < best.distance) best = { name, distance: hit.distance, point: hit.point.clone() };
      continue;
    }

    // fallback toleran: area dalam siluet bounding sphere tetap dianggap kena,
    // supaya tap pada membran/permukaan berlubang tidak meleset.
    pickBox.setFromObject(rig.root);
    pickBox.getBoundingSphere(pickSphere);
    pickCenter.copy(pickSphere.center).sub(raycaster.ray.origin);
    const alongRay = pickCenter.dot(raycaster.ray.direction);
    const missDistance = raycaster.ray.distanceToPoint(pickSphere.center);
    if (alongRay > 0 && missDistance <= pickSphere.radius * 0.9) {
      const distance = raycaster.ray.origin.distanceTo(pickSphere.center) + missDistance;
      const point = raycaster.ray.at(alongRay, new THREE.Vector3());
      if (!best || distance < best.distance) best = { name, distance, point };
    }
  }
  return best;
}

function pickAngklungNote(point: THREE.Vector3) {
  const rig = rigs.angklung;
  if (!rig) return 3;
  const local = rig.inner.worldToLocal(point.clone());
  let bestIndex = 3;
  let bestDistance = Infinity;
  ANGKLUNG_NOTES.forEach((note, index) => {
    const distance = Math.abs(local.x - note.x);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });
  return bestIndex;
}

function triggerInstrumentAt(clientX: number, clientY: number, targetEl: HTMLElement | null) {
  if (targetEl?.closest('a, button, dialog, input, textarea, select')) return;
  const pick = pickInstrument(clientX, clientY);
  if (!pick) return;
  pulses[pick.name] = 1;
  playInstrumentSound(pick.name, pick.name === 'angklung' ? pickAngklungNote(pick.point) : undefined);
}

// Safari mobile tidak selalu mengirim click untuk div non-interaktif.
// Untuk touch, picu dari pointerup dengan toleransi gerakan kecil; click tetap dipakai untuk mouse/pen.
let touchStart: { x: number; y: number; time: number } | null = null;
let lastTouchTrigger: { x: number; y: number; time: number } | null = null;
addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch') {
    touchStart = { x: event.clientX, y: event.clientY, time: performance.now() };
  }
}, { passive: true });
addEventListener('pointercancel', () => { touchStart = null; }, { passive: true });
addEventListener('pointerup', (event) => {
  if (event.pointerType !== 'touch' || !touchStart) return;
  const dx = event.clientX - touchStart.x;
  const dy = event.clientY - touchStart.y;
  const elapsed = performance.now() - touchStart.time;
  touchStart = null;
  if (dx * dx + dy * dy > 18 * 18 || elapsed > 800) return;
  lastTouchTrigger = { x: event.clientX, y: event.clientY, time: performance.now() };
  triggerInstrumentAt(event.clientX, event.clientY, event.target as HTMLElement | null);
}, { passive: true });
addEventListener('click', (event) => {
  // pointerup touch sudah memicu lebih dulu; hindari bunyi ganda saat click menyusul.
  // Safari/mobile masih punya click delay, jadi cocokkan juga koordinatnya.
  if (lastTouchTrigger) {
    const dx = event.clientX - lastTouchTrigger.x;
    const dy = event.clientY - lastTouchTrigger.y;
    if (dx * dx + dy * dy <= 24 * 24 && performance.now() - lastTouchTrigger.time < 900) return;
  }
  triggerInstrumentAt(event.clientX, event.clientY, event.target as HTMLElement | null);
}, { passive: true });

/* ================= SCROLL ENGINE ================= */
const reel = document.getElementById('reel')!;
const acts = [...document.querySelectorAll<HTMLElement>('.reel-act')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// satu nilai scroll halus yang menggerakkan semuanya
let target = 0;
let smooth = 0;
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const scrubParam = new URLSearchParams(location.search).get('scrub');
let reelBottom = innerHeight;
function reelProgress() {
  if (scrubParam !== null) return clamp01(parseFloat(scrubParam) || 0);
  const r = reel.getBoundingClientRect();
  reelBottom = r.bottom;
  const total = r.height - innerHeight;
  return clamp01(-r.top / Math.max(1, total));
}

// window aktif tiap model dalam progress reel: [start, end]
const WINDOWS: [string, number, number][] = [
  ['rebana', 0.0, 0.38],
  ['darbuka', 0.38, 0.63],
  ['bedug', 0.63, 0.82],
  ['angklung', 0.82, 1.001],
];

function frame(t: number) {
  target = reelProgress();
  smooth += (target - smooth) * (reduced || scrubParam !== null ? 1 : 0.075);

  // --- body classes
  document.body.classList.toggle('scrolled', scrollY > 40);
  document.body.classList.toggle('past-reel', scrubParam === null && reelBottom < innerHeight * 0.45);

  // --- act text fade
  acts.forEach((a) => {
    const r = a.getBoundingClientRect();
    const centerOffset = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2);
    const vis = ease(clamp01(1 - Math.abs(centerOffset) * 0.65));
    const opacity = Math.min(1, vis * 1.35);
    (a as HTMLElement).style.opacity = String(opacity);
    (a as HTMLElement).style.transform = `translateY(${(1 - opacity) * 26}px)`;
  });

  // --- model rig
  const time = t / 1000;
  const aspect = innerWidth / innerHeight;
  const compact = aspect <= 1.1;
  const sideX = compact ? 0.14 : 1.32;
  const heroCenter = 1 - clamp01(smooth / 0.13);
  const baseY = compact ? -0.58 : -0.06;
  const scaleBase = compact ? 0.52 : 1;
  let activeName: InstrumentName | null = null;
  let activeVisibility = 0;

  for (const [name, r] of Object.entries(rigs)) {
    const win = WINDOWS.find(([n]) => n === name)!;
    const [start, end] = [win[1], win[2]];
    const fadeSpan = 0.055;
    const inP = start <= 0.001 ? 1 : clamp01((smooth - start) / fadeSpan);
    const outP = end >= 0.999 ? 1 : clamp01((end - smooth) / fadeSpan);
    const vis = Math.min(inP, outP);
    r.root.visible = vis > 0.01;
    if (!r.root.visible) continue;

    const local = clamp01((smooth - start) / (end - start));
    r.root.rotation.copy(r.tilt);
    r.root.rotation.y += (smooth * Math.PI * 2.6 + time * 0.06) * r.spin;
    const pop = ease(clamp01(vis * 1.4));
    r.root.position.set(
      sideX * (1 - heroCenter),
      baseY - heroCenter * (compact ? 0.08 : 1.28) + (1 - pop) * -2.4 + Math.sin(time * 0.9) * 0.045,
      0
    );
    if (vis > activeVisibility) {
      activeVisibility = vis;
      activeName = name as InstrumentName;
    }
    const hitPulse = pulses[name as InstrumentName] ?? 0;
    const heroScale = 1 - heroCenter * (compact ? 0.04 : 0.32);
    const s = scaleBase * heroScale * (0.82 + pop * 0.18) * (name === 'rebana' ? 1.05 : 1.0);
    r.root.scale.setScalar(s * (0.9 + local * 0.1) * (1 + hitPulse * 0.07));
    pulses[name as InstrumentName] = hitPulse * 0.86;
  }

  // aura dan shadow mengikuti model aktif
  if (activeName && rigs[activeName]?.root.visible) {
    const activeRoot = rigs[activeName].root;
    aura.visible = true;
    aura.position.set(activeRoot.position.x, activeRoot.position.y + 0.04, -0.72);
    aura.rotation.z = time * 0.055;
    aura.rotation.y = Math.sin(time * 0.18) * 0.08;
    aura.scale.setScalar((compact ? 0.72 : 1.02) * activeRoot.scale.x);
    shadow.position.x = activeRoot.position.x;
  } else {
    aura.visible = false;
    shadow.position.x = sideX * (1 - heroCenter);
  }
  shadow.position.y = compact ? -1.42 : -1.35;
  (shadow.material as THREE.MeshBasicMaterial).opacity =
    document.documentElement.dataset.theme === 'dark' ? 0.55 : 0.35;

  // --- parallax layers
  for (const el of pxLayers) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) continue;
    const center = r.top + r.height / 2 - innerHeight / 2;
    const speed = parseFloat(el.dataset.speed || '0');
    el.style.transform = `translateY(${(-center * speed).toFixed(1)}px)`;
  }

  renderer.setSize(innerWidth, innerHeight, false);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// debug helpers untuk screenshot/verifikasi
if (new URLSearchParams(location.search).has('flat')) {
  (document.getElementById('reel') as HTMLElement).style.display = 'none';
  canvas.style.display = 'none';
}
const yParam = new URLSearchParams(location.search).get('y');
if (yParam) addEventListener('load', () => setTimeout(() => scrollTo({ top: +yParam, behavior: 'instant' as ScrollBehavior }), 300));
if (new URLSearchParams(location.search).get('only') === 'galeri') {
  for (const el of document.querySelectorAll('#reel, #instrumen, footer, #stage')) (el as HTMLElement).style.display = 'none';
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});
