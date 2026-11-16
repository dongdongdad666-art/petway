import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const sampleRate = 48_000;
const durationSeconds = 78;
const samples = sampleRate * durationSeconds;
const output = resolve(import.meta.dirname, '../public/media/film/petway-ambience.wav');
const data = Buffer.alloc(samples * 2);
const sceneStarts = [0, 8, 17, 27, 36, 54, 66, 74];
const interactionClicks = [19.8, 23.2, 30.8, 56, 61, 68.4, 70.9];
let seed = 47_921;

for (let index = 0; index < samples; index += 1) {
  const time = index / sampleRate;
  seed = (seed * 48_271) % 2_147_483_647;
  const noise = (seed / 2_147_483_647 - 0.5) * 0.008;
  const breathing = 0.78 + Math.sin(time * Math.PI * 2 * 0.08) * 0.16;
  const bed = (
    Math.sin(time * Math.PI * 2 * 110) * 0.03
    + Math.sin(time * Math.PI * 2 * 196) * 0.06
    + Math.sin(time * Math.PI * 2 * 246) * 0.04
    + Math.sin(time * Math.PI * 2 * 330) * 0.025
  ) * breathing;
  const pulse = sceneStarts.reduce((sum, start) => {
    const offset = time - start;
    return offset >= 0 && offset < 0.8 ? sum + Math.sin(offset * Math.PI * 2 * 440) * Math.exp(-offset * 7) * 0.12 : sum;
  }, 0);
  const click = interactionClicks.reduce((sum, start) => {
    const offset = time - start;
    return offset >= 0 && offset < 0.18 ? sum + (Math.sin(offset * Math.PI * 2 * 880) + Math.sin(offset * Math.PI * 2 * 1320) * 0.45) * Math.exp(-offset * 24) * 0.16 : sum;
  }, 0);
  const envelope = Math.min(1, time / 1.5, (durationSeconds - time) / 2);
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, (bed + pulse + click + noise) * envelope)) * 32767), index * 2);
}

const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(sampleRate, 24);
header.writeUInt32LE(sampleRate * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, Buffer.concat([header, data]));
console.log(`Wrote ${durationSeconds}s authored ambience to ${output}`);
