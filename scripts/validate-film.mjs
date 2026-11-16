import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseMedia } from '@remotion/media-parser';
import { nodeReader } from '@remotion/media-parser/node';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const ledgerPath = resolve(root, 'film/shot-list.csv');
const interactionPath = resolve(root, 'film/interaction-map.csv');
const expectedHeader = 'shot_id,start_sec,end_sec,source_type,source_path,is_simulation,label_visible,review_status';
const expectedInteractionHeader = 'beat_id,start_sec,end_sec,user_action,system_response,evidence_basis';

if (!existsSync(ledgerPath)) throw new Error('Missing film/shot-list.csv.');
if (!existsSync(interactionPath)) throw new Error('Missing film/interaction-map.csv.');

const [header, ...lines] = readFileSync(ledgerPath, 'utf8').trim().split(/\r?\n/);
if (header !== expectedHeader) throw new Error('Film shot ledger header does not match the contract.');
if (lines.length < 7) throw new Error(`Expected at least seven concrete shots, found ${lines.length}.`);

const rows = lines.map((line, index) => {
  const cells = line.split(',');
  if (cells.length !== 8) throw new Error(`Shot row ${index + 2} must contain 8 columns.`);
  return cells;
});

const duration = Math.max(...rows.map((row) => Number(row[2])));
if (duration < 60 || duration > 90) throw new Error(`Film duration ${duration}s is outside 60–90s.`);
if (Number(rows[0][1]) !== 0) throw new Error('Film timeline must start at 0s.');

for (const [index, row] of rows.entries()) {
  const [shotId, start, end, sourceType, sourcePath, isSimulation, labelVisible, reviewStatus] = row;
  if (Number(start) >= Number(end)) throw new Error(`Invalid timing for ${shotId}.`);
  if (index > 0 && Number(start) !== Number(rows[index - 1][2])) throw new Error(`Timeline gap or overlap before ${shotId}.`);
  if (isSimulation === 'yes' && labelVisible !== 'yes') throw new Error(`Simulation label missing for ${shotId}.`);
  if (!['yes', 'no'].includes(isSimulation) || !['yes', 'no'].includes(labelVisible)) throw new Error(`Invalid yes/no value for ${shotId}.`);
  if (reviewStatus !== 'approved') throw new Error(`Unapproved shot in final ledger: ${shotId}.`);
  if (!['graphic-authoring', 'prototype-capture', 'aigc-preview'].includes(sourceType)) throw new Error(`Unknown source type for ${shotId}: ${sourceType}`);
  const assetPath = resolve(root, sourcePath);
  if (!existsSync(assetPath) || statSync(assetPath).size === 0) throw new Error(`Missing source asset for ${shotId}: ${sourcePath}`);
}

const [interactionHeader, ...interactionLines] = readFileSync(interactionPath, 'utf8').trim().split(/\r?\n/);
if (interactionHeader !== expectedInteractionHeader) throw new Error('Film interaction map header does not match the contract.');
if (interactionLines.length < 6) throw new Error(`Expected at least six product interaction beats, found ${interactionLines.length}.`);
for (const [index, line] of interactionLines.entries()) {
  const cells = line.split(',');
  if (cells.length !== 6) throw new Error(`Interaction row ${index + 2} must contain 6 columns.`);
  const [, start, end, action, response, evidence] = cells;
  if (Number(start) >= Number(end) || Number(start) < 0 || Number(end) > duration) throw new Error(`Invalid timing in interaction row ${index + 2}.`);
  if (!action || !response || !evidence) throw new Error(`Interaction row ${index + 2} lacks action, response, or evidence.`);
}

for (const required of [
  'public/media/generated/millet-airport-preview.webp',
  'public/media/generated/millet-hotel-preview.webp',
]) {
  const row = rows.find((candidate) => candidate[4] === required);
  if (!row) throw new Error(`Generated preview missing from ledger: ${required}`);
  if (row[5] !== 'yes' || row[6] !== 'yes') throw new Error(`Generated preview lacks simulation disclosure: ${required}`);
}

for (const required of [
  'public/media/film/petway-concept.mp4',
  'public/media/film/petway-poster.webp',
  'public/media/film/petway-ambience.wav',
]) {
  const outputPath = resolve(root, required);
  if (!existsSync(outputPath) || statSync(outputPath).size === 0) throw new Error(`Missing film output: ${required}`);
}

const wav = readFileSync(resolve(root, 'public/media/film/petway-ambience.wav'));
let wavSquares = 0;
let wavPeak = 0;
let wavSamples = 0;
for (let offset = 44; offset < wav.length; offset += 2) {
  const sample = wav.readInt16LE(offset) / 32768;
  wavSquares += sample * sample;
  wavPeak = Math.max(wavPeak, Math.abs(sample));
  wavSamples += 1;
}
const wavRms = Math.sqrt(wavSquares / wavSamples);
if (wavRms < 0.03 || wavPeak < 0.12) throw new Error(`Film ambience is effectively inaudible: RMS ${wavRms.toFixed(4)}, peak ${wavPeak.toFixed(4)}.`);
if (wavPeak > 0.95) throw new Error(`Film ambience risks clipping: peak ${wavPeak.toFixed(4)}.`);

const video = await parseMedia({
  src: resolve(root, 'public/media/film/petway-concept.mp4'),
  reader: nodeReader,
  acknowledgeRemotionLicense: true,
  fields: { dimensions: true, durationInSeconds: true, fps: true, videoCodec: true, audioCodec: true, container: true },
});
if (video.dimensions?.width !== 1920 || video.dimensions?.height !== 1080) throw new Error(`Unexpected film dimensions: ${JSON.stringify(video.dimensions)}`);
if (video.fps !== 24) throw new Error(`Expected 24 fps, found ${video.fps}.`);
if (video.durationInSeconds === null || Math.abs(video.durationInSeconds - 78) > 0.2) throw new Error(`Expected approximately 78s, found ${video.durationInSeconds}s.`);
if (video.container !== 'mp4' || video.videoCodec !== 'h264' || video.audioCodec !== 'aac') throw new Error(`Unexpected media encoding: ${video.container}/${video.videoCodec}/${video.audioCodec}.`);

const poster = await sharp(resolve(root, 'public/media/film/petway-poster.webp')).metadata();
if (poster.format !== 'webp' || poster.width !== 1920 || poster.height !== 1080) throw new Error(`Unexpected poster format or dimensions: ${poster.format} ${poster.width}x${poster.height}.`);

console.log(`Validated ${rows.length} shots, ${interactionLines.length} interaction beats, audible ambience, ${duration}s ledger, and ${video.dimensions.width}x${video.dimensions.height} ${video.videoCodec} output at ${video.fps} fps.`);
