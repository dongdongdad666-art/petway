import { execFileSync } from 'node:child_process';
import { unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const intermediate = resolve(root, 'film/.petway-poster.png');
const output = resolve(root, 'public/media/film/petway-poster.webp');
const remotion = resolve(root, 'node_modules/@remotion/cli/remotion-cli.js');

execFileSync(process.execPath, [remotion,
  'still',
  'film/remotion/index.ts',
  'PetwayConcept',
  intermediate,
  '--frame=1824',
  '--image-format=png',
], { cwd: root, stdio: 'inherit' });

await sharp(intermediate).webp({ quality: 88 }).toFile(output);
unlinkSync(intermediate);
console.log(`Wrote poster to ${output}`);
