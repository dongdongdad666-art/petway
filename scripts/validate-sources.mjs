import { readFileSync } from 'node:fs';

const text = readFileSync(new URL('../research/source-log.md', import.meta.url), 'utf8');
const ids = ['iata-2026-guidance', 'ec-pet-entry', 'lufthansa-cabin-pet'];
for (const id of ids) {
  if (!text.includes(`ID: ${id}`)) throw new Error(`Missing source: ${id}`);
}
for (const field of ['Owner:', 'URL:', 'Retrieved:', 'Applies to:', 'Usage in prototype:']) {
  const count = text.split(field).length - 1;
  if (count < ids.length) throw new Error(`Incomplete source field: ${field}`);
}
console.log(`Validated ${ids.length} official sources.`);
