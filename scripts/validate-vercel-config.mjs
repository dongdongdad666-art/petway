import { readFile } from 'node:fs/promises';

const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const ignore = await readFile(new URL('../.vercelignore', import.meta.url), 'utf8');
const rewrite = config.rewrites?.find(({ source }) => source === '/(.*)');

if (rewrite?.destination !== '/index.html') {
  throw new Error('Vercel SPA rewrite must map /(.*) to /index.html.');
}

if (config.framework !== 'vite' || config.buildCommand !== 'npm run build' || config.outputDirectory !== 'dist') {
  throw new Error('Vercel must build the Vite app with npm run build and publish dist.');
}

for (const required of [
  '/*',
  '!public',
  '!src',
  '!visual-generation',
  'visual-generation/*',
  '!visual-generation/evaluation-rubric.csv',
  '!package.json',
  '!vite.config.ts',
  '!vercel.json',
]) {
  if (!ignore.split(/\r?\n/).includes(required)) {
    throw new Error(`.vercelignore must contain ${required}.`);
  }
}

console.log('Validated Vercel Vite build, SPA rewrite, and upload allowlist.');
