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
const CHAPTERS: { cat: string; title: string; desc: string }[] = [
  {
    cat: 'rebana',
    title: 'Rebana',
    desc: 'Tulang punggung majelis. Frame mahoni yang ringan di pangkuan, membran kambing yang menjawab lembutnya tepakan — dari hadroh pelan sampai qosidah cepat.',
  },
  {
    cat: 'bedug',
    title: 'Bedug',
    desc: 'Suara paling tua di kampung. Barel kayu beranyaman tali, dipukul sekali dan seluruh gang tahu waktunya sudah tiba.',
  },
  {
    cat: 'darbuka',
    title: 'Darbuka',
    desc: 'Yang menari di atas irama. Cawan sempit, nada tajam — ka-nya melesat di sela-sela pukulan rebana seperti percikan.',
  },
  {
    cat: 'keprak',
    title: 'Keprak',
    desc: 'Kecil tapi pemegang tempo. Suara keringnya memagari irama agar seluruh pemain tetap dalam satu langkah.',
  },
  {
    cat: 'angklung',
    title: 'Angklung',
    desc: 'Bambu yang digoyang menjadi nada. Satu alat satu nada — dimainkan bersama, berubah menjadi melodi yang utuh.',
  },
];

function buildChapters() {
  const host = document.getElementById('chapter-list')!;
  CHAPTERS.forEach((c, idx) => {
    const variants = catalog[c.cat] ?? [];
    const imgs = pickImgs(variants);
    const chips = variants.slice(0, 5).map((v) => `<span>${pretty(v.id)}</span>`).join('');
    const layers = imgs
      .map((im, i) => {
        const arch = i === 0 ? ' px-arch' : '';
        return `<div class="px-layer px-${i + 1}${arch}" data-speed="${[0.06, -0.1, 0.14][i]}">
          <img src="/${im.src}" alt="${c.title} — ${pretty((im as any).variant ?? '')}" loading="lazy"/></div>`;
      })
      .join('');
    host.insertAdjacentHTML(
      'beforeend',
      `<article class="chapter">
        <div class="chapter-copy">
          <span class="chapter-index">0${idx + 1} / ${c.cat.toUpperCase()}</span>
          <h3>${c.title}</h3>
          <p class="chapter-desc">${c.desc}</p>
          <div class="chapter-variants">${chips}</div>
        </div>
        <div class="chapter-media">${layers}</div>
      </article>`
    );
  });
}
buildChapters();

/* ================= GALLERY ================= */
function buildGallery() {
  const chipsHost = document.getElementById('chips')!;
  const grid = document.getElementById('grid')!;
  const cats = Object.keys(catalog);
  const allCards: { el: HTMLElement; cat: string }[] = [];

  const render = (filter: string) => {
    grid.innerHTML = '';
    allCards.length = 0;
    for (const cat of cats) {
      if (filter !== 'semua' && cat !== filter) continue;
      for (const v of catalog[cat]) {
        const hero =
          v.images.find((i) => i.kind === '1_hero') ??
          v.images.find((i) => i.kind === 'photo') ??
          v.images[0];
        if (!hero) continue;
        const el = document.createElement('figure');
        el.className = 'card';
        el.innerHTML = `<img src="/${hero.src}" alt="${cat} ${pretty(v.id)}" loading="lazy"/>
          <figcaption class="card-cap">${cat} · ${pretty(v.id)}</figcaption>`;
        el.addEventListener('click', () => openLightbox(hero.src));
        grid.appendChild(el);
        allCards.push({ el, cat });
      }
    }
    observeCards();
  };

  ['semua', ...cats].forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'chip' + (i === 0 ? ' active' : '');
    b.textContent = c;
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
buildGallery();

/* ================= LIGHTBOX ================= */
const lb = document.getElementById('lightbox') as HTMLDialogElement;
const lbImg = lb.querySelector('img')!;
function openLightbox(src: string) {
  lbImg.src = '/' + src;
  lb.showModal();
}
lb.querySelector('.lb-close')!.addEventListener('click', () => lb.close());
lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });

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

// load models
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
type Rig = { root: THREE.Group; spin: number; tilt: THREE.Euler };
const rigs: Record<string, Rig> = {};
const MODELS: Record<string, { url: string; tilt: [number, number, number]; spin: number; fit: number }> = {
  rebana:  { url: '/models/tripo-c.glb', tilt: [0.18, 0.55, -0.04], spin: 1.0, fit: 2.3 },
  darbuka: { url: '/models/tripo-a.glb', tilt: [0.04, 0, -0.02], spin: 1.0, fit: 2.45 },
  bedug:   { url: '/models/tripo-b.glb', tilt: [0.42, 0, -0.1],  spin: 0.8, fit: 2.3 },
};

await Promise.all(
  Object.entries(MODELS).map(([name, cfg]) =>
    new Promise<void>((resolve) => {
      loader.load(cfg.url, (g) => {
        const root = new THREE.Group();
        const inner = g.scene;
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
        rigs[name] = { root, spin: cfg.spin, tilt: new THREE.Euler(...cfg.tilt) };
        resolve();
      }, undefined, () => resolve());
    })
  )
);

/* ================= INSTRUMENT SOUND ================= */
type InstrumentName = 'rebana' | 'darbuka' | 'bedug';
const SOUND_SRC: Record<InstrumentName, string> = {
  rebana: '/audio/rebana.mp3',
  darbuka: '/audio/darbuka.mp3',
  bedug: '/audio/bedug.mp3',
};
const pulses: Record<InstrumentName, number> = { rebana: 0, darbuka: 0, bedug: 0 };
const audioPools = {} as Record<InstrumentName, HTMLAudioElement[]>;
const audioCursors: Record<InstrumentName, number> = { rebana: 0, darbuka: 0, bedug: 0 };

function instrumentAudioPool(name: InstrumentName) {
  audioPools[name] ??= Array.from({ length: 3 }, () => {
    const audio = new Audio(SOUND_SRC[name]);
    audio.preload = 'auto';
    audio.volume = 0.88;
    audio.load();
    return audio;
  });
  return audioPools[name];
}

for (const name of Object.keys(SOUND_SRC) as InstrumentName[]) instrumentAudioPool(name);

function playInstrumentSound(name: InstrumentName) {
  const pool = instrumentAudioPool(name);
  const audio = pool[audioCursors[name] % pool.length];
  audioCursors[name] += 1;
  audio.pause();
  audio.currentTime = 0;
  void audio.play().catch(() => {});
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const pickBox = new THREE.Box3();
const pickSphere = new THREE.Sphere();
const pickCenter = new THREE.Vector3();
function pickInstrument(clientX: number, clientY: number): InstrumentName | null {
  pointer.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  let best: { name: InstrumentName; distance: number } | null = null;
  for (const name of Object.keys(rigs) as InstrumentName[]) {
    const rig = rigs[name];
    if (!rig?.root.visible) continue;
    const hit = raycaster.intersectObject(rig.root, true)[0];
    if (hit) {
      if (!best || hit.distance < best.distance) best = { name, distance: hit.distance };
      continue;
    }

    // fallback toleran: area dalam siluet bounding sphere tetap dianggap kena,
    // supaya tap pada membran/permukaan berlubang tidak meleset.
    pickBox.setFromObject(rig.root);
    pickBox.getBoundingSphere(pickSphere);
    pickCenter.copy(pickSphere.center).sub(raycaster.ray.origin);
    const alongRay = pickCenter.dot(raycaster.ray.direction);
    const missDistance = raycaster.ray.distanceToPoint(pickSphere.center);
    if (alongRay > 0 && missDistance <= pickSphere.radius * 0.78) {
      const distance = raycaster.ray.origin.distanceTo(pickSphere.center) + missDistance;
      if (!best || distance < best.distance) best = { name, distance };
    }
  }
  return best?.name ?? null;
}

addEventListener('click', (event) => {
  const targetEl = event.target as HTMLElement | null;
  if (targetEl?.closest('a, button, dialog, input, textarea, select')) return;
  const name = pickInstrument(event.clientX, event.clientY);
  if (!name) return;
  pulses[name] = 1;
  playInstrumentSound(name);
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
  ['rebana', 0.0, 0.46],
  ['darbuka', 0.46, 0.75],
  ['bedug', 0.75, 1.001],
];

const pxLayers = [...document.querySelectorAll<HTMLElement>('.px-layer')];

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
  const sideX = compact ? 0.18 : 1.25;
  const baseY = compact ? -0.58 : 0;
  const scaleBase = compact ? 0.52 : 1;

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
      sideX,
      baseY + (1 - pop) * -2.4 + Math.sin(time * 0.9) * 0.045,
      0
    );
    const hitPulse = pulses[name as InstrumentName] ?? 0;
    const s = scaleBase * (0.82 + pop * 0.18) * (name === 'rebana' ? 1.05 : 1.0);
    r.root.scale.setScalar(s * (0.9 + local * 0.1) * (1 + hitPulse * 0.07));
    pulses[name as InstrumentName] = hitPulse * 0.86;
  }

  // shadow follows active model
  shadow.position.x = sideX;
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
