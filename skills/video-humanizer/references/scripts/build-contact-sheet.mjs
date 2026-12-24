#!/usr/bin/env node
// build-contact-sheet.mjs
// Extracts a 12-frame (4x3) contact sheet PNG and a side-by-side (last frame | first frame) loop seam PNG
// via standard ffmpeg + ffprobe filters (no libfreetype/drawtext required) so the Video Creator agent
// can visually inspect motion progression and loop continuity.
// Usage: node build-contact-sheet.mjs --video <clip.mp4> [--out-dir <dir>]

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function parseArgs(argv) {
  const opts = { video: '', outDir: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--video') opts.video = argv[++i] || '';
    else if (a === '--out-dir') opts.outDir = argv[++i] || '';
    else if (!a.startsWith('-') && !opts.video) opts.video = a;
  }
  if (!opts.video) throw new Error('Usage: node build-contact-sheet.mjs --video <clip.mp4> [--out-dir <dir>]');
  opts.video = resolve(opts.video);
  opts.outDir = resolve(opts.outDir || dirname(opts.video));
  return opts;
}

export function buildContactSheet({ video, outDir }) {
  if (!existsSync(video)) throw new Error(`Video not found: ${video}`);
  mkdirSync(outDir, { recursive: true });
  const probeRaw = execFileSync('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=nb_frames,r_frame_rate:format=duration',
    '-of', 'json', video,
  ], { encoding: 'utf8' });
  const info = JSON.parse(probeRaw);
  const duration = Math.max(0.2, Number(info.format?.duration || 4));
  const rateParts = String(info.streams?.[0]?.r_frame_rate || '30/1').split('/').map(Number);
  const fps = rateParts[1] ? rateParts[0] / rateParts[1] : 30;
  const totalFrames = Math.max(2, Number(info.streams?.[0]?.nb_frames) || Math.round(duration * fps));
  const step = Math.max(1, Math.floor(totalFrames / 12));

  const contactSheet = join(outDir, 'contact-sheet.png');
  execFileSync('ffmpeg', [
    '-y', '-v', 'error', '-i', video,
    '-vf', `select='not(mod(n\\,${step}))',scale=480:-2,tile=4x3:padding=8:margin=8:color=0x101216`,
    '-frames:v', '1', contactSheet,
  ]);

  // Seam check: left = final frame, right = frame 0
  const firstPng = join(outDir, '.frame-first.png');
  const lastPng = join(outDir, '.frame-last.png');
  const seamCheck = join(outDir, 'seam-check.png');
  try {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', video, '-vf', 'select=eq(n\\,0),scale=640:-2', '-frames:v', '1', firstPng]);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-sseof', '-0.12', '-i', video, '-vf', 'scale=640:-2', '-update', '1', '-frames:v', '1', lastPng]);
    execFileSync('ffmpeg', [
      '-y', '-v', 'error', '-i', lastPng, '-i', firstPng,
      '-filter_complex', '[0:v][1:v]hstack=inputs=2',
      '-frames:v', '1', seamCheck,
    ]);
  } finally {
    rmSync(firstPng, { force: true });
    rmSync(lastPng, { force: true });
  }
  return { contactSheet, seamCheck, totalFrames, duration };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    const res = buildContactSheet(opts);
    console.log(JSON.stringify(res));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 2;
  }
}
