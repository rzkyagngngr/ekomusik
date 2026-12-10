// Konversi GLB tripo (meshopt, ~1M tris) -> GLB ringan (draco + webp)
// Target: <= 1 MB per model. Jalankan: node scripts/convert-models.mjs
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  dedup, prune, weld, simplify, quantize, meshopt, textureCompress,
} from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import { statSync } from 'node:fs';

const JOBS = [
  // ratio: proporsi segitiga tersisa; tex: resolusi maks tekstur
  { src: 'tmp-models/a.glb', out: 'public/models/tripo-a.glb', ratio: 0.03, tex: 1024 },
  { src: 'tmp-models/b.glb', out: 'public/models/tripo-b.glb', ratio: 0.03, tex: 1024 },
  { src: 'tmp-models/c.glb', out: 'public/models/tripo-c.glb', ratio: 0.03, tex: 1024 },
];

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
    'draco3d.decoder': await draco3d.createDecoderModule(),
    'draco3d.encoder': await draco3d.createEncoderModule(),
  });

await MeshoptSimplifier.ready;

for (const job of JOBS) {
  const before = statSync(job.src).size;
  const doc = await io.read(job.src);
  await doc.transform(
    dedup(),
    prune(),
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: job.ratio, error: 0.001 }),
    textureCompress({
      encoder: sharp,
      targetFormat: 'webp',
      quality: 78,
      resize: [job.tex, job.tex],
    }),
  );
  await io.write(job.out, doc);
  const after = statSync(job.out).size;
  console.log(`${job.out}: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(2)} MB`);
}
console.log('selesai');
