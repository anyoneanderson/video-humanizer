#!/usr/bin/env node
// generate-i2v-clip.mjs
// Keyframe-anchored Web cinema & Living-Still generator for video-humanizer.
// Providers:
//   1. --provider kling-mcp (DEFAULT): connects directly to Kling's official remote OAuth MCP server (https://kling.ai/mcp),
//      uploads local start/end keyframes once via file_upload, runs image_to_video (kling-video-v4_0), polls query_tasks,
//      downloads urlWithoutWatermark, and finalizes Web-safe MP4 + poster.jpg + 12-frame contact-sheet.png + seam-check.png.
//   2. --provider veo: Google Gemini API Veo 3.1 (GEMINI_API_KEY predictLongRunning with image + lastFrame bookending).
//   3. --provider kling-api: Direct Kling developer REST API (KLING_ACCESS_KEY + KLING_SECRET_KEY HS256 JWT).
//   4. --finalize-only --raw-idle <raw.mp4> [--raw-entry <raw-entry.mp4>] [--anchor <anchor.jpg>] --out-dir <dir>:
//      Normalizes already-downloaded MP4 clips into muted yuv420p +faststart Web assets and builds contact-sheet.png.

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildContactSheet } from './build-contact-sheet.mjs';
import { withKlingMcp } from './kling-mcp-client.mjs';

const DEFAULT_NEGATIVE = 'burned-in text, subtitles, watermark, logo overlay, UI chrome, split screen, morphing fingers, sudden zoom jump, camera shake, lens flare overload';

function b64url(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(JSON.stringify(input), 'utf8');
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export function signKlingJwt(accessKey, secretKey, nowSec = Math.floor(Date.now() / 1000)) {
  if (!accessKey || !secretKey) throw new Error('Both KLING_ACCESS_KEY and KLING_SECRET_KEY are required to sign a Kling JWT.');
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const payload = b64url({ iss: accessKey, exp: nowSec + 1800, nbf: nowSec - 5 });
  const signingInput = `${header}.${payload}`;
  const sig = b64url(createHmac('sha256', secretKey).update(signingInput).digest());
  return `${signingInput}.${sig}`;
}

function mimeForPath(filePath) {
  const ext = extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

function parseArgs(argv) {
  const opts = {
    provider: 'kling-mcp',
    finalizeOnly: false,
    oneshot: false,
    rawEntry: '',
    rawIdle: '',
    entryStart: '',
    anchor: '',
    tail: '',
    entryPrompt: '',
    idlePrompt: '',
    negativePrompt: DEFAULT_NEGATIVE,
    duration: 5,
    resolution: '720p',
    model: '',
    crf: 23,
    outName: 'idle.mp4',
    outDir: '',
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--provider') opts.provider = (argv[++i] || '').toLowerCase();
    else if (a === '--finalize-only') opts.finalizeOnly = true;
    else if (a === '--oneshot') opts.oneshot = true;
    else if (a === '--raw-entry') opts.rawEntry = argv[++i] || '';
    else if (a === '--raw-idle') opts.rawIdle = argv[++i] || '';
    else if (a === '--entry-start') opts.entryStart = argv[++i] || '';
    else if (a === '--anchor') opts.anchor = argv[++i] || '';
    else if (a === '--tail') opts.tail = argv[++i] || '';
    else if (a === '--entry-prompt') opts.entryPrompt = argv[++i] || '';
    else if (a === '--idle-prompt' || a === '--prompt') opts.idlePrompt = argv[++i] || '';
    else if (a === '--negative-prompt') opts.negativePrompt = argv[++i] || DEFAULT_NEGATIVE;
    else if (a === '--duration') opts.duration = Number(argv[++i] || 5);
    else if (a === '--resolution') opts.resolution = argv[++i] || '720p';
    else if (a === '--model') opts.model = argv[++i] || '';
    else if (a === '--crf') opts.crf = Number(argv[++i] || 23);
    else if (a === '--out-name') opts.outName = argv[++i] || 'idle.mp4';
    else if (a === '--out-dir') opts.outDir = argv[++i] || '';
    else throw new Error(`Unknown option: ${a}`);
  }
  opts.outDir = resolve(opts.outDir || join(process.cwd(), 'video-out'));

  if (opts.finalizeOnly) {
    if (!opts.rawIdle) throw new Error('Pass --raw-idle <downloaded.mp4> with --finalize-only.');
    opts.rawIdle = resolve(opts.rawIdle);
    if (!existsSync(opts.rawIdle)) throw new Error(`Raw clip not found: ${opts.rawIdle}`);
    if (opts.rawEntry) {
      opts.rawEntry = resolve(opts.rawEntry);
      if (!existsSync(opts.rawEntry)) throw new Error(`Raw entry clip not found: ${opts.rawEntry}`);
    }
    if (opts.anchor) {
      opts.anchor = resolve(opts.anchor);
      if (!existsSync(opts.anchor)) throw new Error(`Anchor keyframe not found: ${opts.anchor}`);
    }
    return opts;
  }

  if (opts.provider === 'kling') opts.provider = 'kling-mcp';
  if (!['kling-mcp', 'kling-api', 'veo'].includes(opts.provider)) {
    throw new Error(`Unsupported --provider "${opts.provider}". Choose "kling-mcp", "veo", or "kling-api".`);
  }
  if (!opts.anchor) throw new Error('Pass --anchor <02-idle-anchor.jpg> (required anchor keyframe).');
  if (!opts.idlePrompt) throw new Error('Pass --idle-prompt "<motion description>".');
  opts.anchor = resolve(opts.anchor);
  if (!existsSync(opts.anchor)) throw new Error(`Anchor keyframe not found: ${opts.anchor}`);
  if (opts.entryStart) {
    opts.entryStart = resolve(opts.entryStart);
    if (!existsSync(opts.entryStart)) throw new Error(`Entry start keyframe not found: ${opts.entryStart}`);
  }
  if (opts.tail) {
    opts.tail = resolve(opts.tail);
    if (!existsSync(opts.tail)) throw new Error(`Tail end keyframe not found: ${opts.tail}`);
  }
  return opts;
}

function writePoster({ anchorPath = '', idleVideoPath = '', posterPath }) {
  mkdirSync(dirname(posterPath), { recursive: true });
  if (anchorPath && existsSync(anchorPath)) {
    try {
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', anchorPath, '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-q:v', '3', posterPath]);
      return;
    } catch {
      copyFileSync(anchorPath, posterPath);
      return;
    }
  }
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', idleVideoPath, '-vf', 'select=eq(n\\,0)', '-frames:v', '1', '-q:v', '3', posterPath]);
}

export function transcodeWebMp4(rawMp4, outMp4, crf = 23) {
  mkdirSync(dirname(outMp4), { recursive: true });
  execFileSync('ffmpeg', [
    '-y', '-v', 'error', '-i', rawMp4,
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf),
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
    outMp4,
  ]);
}

export function finalizeWebHero({ rawIdle, rawEntry = '', anchor = '', outDir, outName = 'idle.mp4', crf = 23 }) {
  mkdirSync(outDir, { recursive: true });
  let entryVideo = null;
  if (rawEntry) {
    entryVideo = join(outDir, 'entry.mp4');
    transcodeWebMp4(rawEntry, entryVideo, crf);
  }
  const idleVideo = join(outDir, outName);
  transcodeWebMp4(rawIdle, idleVideo, crf);

  const posterPath = join(outDir, 'poster.jpg');
  writePoster({ anchorPath: anchor, idleVideoPath: idleVideo, posterPath });

  const sheet = buildContactSheet({ video: idleVideo, outDir });
  return {
    mode: 'finalize-web-hero',
    entryVideo,
    idleVideo,
    poster: posterPath,
    contactSheet: sheet.contactSheet,
    seamCheck: sheet.seamCheck,
  };
}

async function sleep(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

export async function downloadBinary(url, destPath, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`Failed to download generated video (${res.status}): ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  mkdirSync(dirname(destPath), { recursive: true });
  writeFileSync(destPath, buf);
}

async function runKlingMcpRawClip({ startImage, endImage, prompt, duration, resolution, model, rawDest }) {
  await withKlingMcp(async (session) => {
    const sub = await session.submitImageToVideo({
      startImage,
      endImage,
      prompt,
      duration,
      resolution: resolution || '720p',
      model: model || 'kling-video-v4_0',
    });
    const done = await session.pollGeneration(sub.generationId, { taskTraceId: sub.taskTraceId });
    await downloadBinary(done.videoUrl, rawDest);
  });
  return rawDest;
}

async function runKlingApiRawClip({ startImage, endImage, prompt, negativePrompt, duration, model, rawDest }) {
  const ak = process.env.KLING_ACCESS_KEY || '';
  const sk = process.env.KLING_SECRET_KEY || '';
  const baseUrl = (process.env.KLING_API_BASE || 'https://api.klingai.com').replace(/\/+$/, '');
  const token = signKlingJwt(ak, sk);

  const body = {
    model_name: model || 'kling-v2-1',
    mode: 'pro',
    duration: String(duration >= 8 ? 10 : 5),
    image: readFileSync(startImage).toString('base64'),
    prompt,
    negative_prompt: negativePrompt,
  };
  if (endImage) body.image_tail = readFileSync(endImage).toString('base64');

  const createRes = await fetch(`${baseUrl}/v1/videos/image2video`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const createJson = await createRes.json();
  const taskId = createJson?.data?.task_id;
  if (!createRes.ok || !taskId) {
    throw new Error(`Kling API create failed (${createRes.status}): ${JSON.stringify(createJson)}`);
  }

  for (let attempt = 0; attempt < 90; attempt++) {
    await sleep(5000);
    const pollToken = signKlingJwt(ak, sk);
    const pollRes = await fetch(`${baseUrl}/v1/videos/image2video/${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${pollToken}` },
    });
    const pollJson = await pollRes.json();
    const status = pollJson?.data?.task_status;
    if (status === 'succeed') {
      const videoUrl = pollJson?.data?.task_result?.videos?.[0]?.url;
      if (!videoUrl) throw new Error(`Kling task ${taskId} succeeded without video URL`);
      await downloadBinary(videoUrl, rawDest);
      return rawDest;
    }
    if (status === 'failed') {
      throw new Error(`Kling task ${taskId} failed: ${pollJson?.data?.task_status_msg || 'unknown error'}`);
    }
  }
  throw new Error(`Timed out waiting for Kling task ${taskId}`);
}

async function runVeoApiRawClip({ startImage, endImage, prompt, negativePrompt, duration, model, rawDest }) {
  const apiKey = process.env.GEMINI_API_KEY || '';
  const baseUrl = (process.env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
  const modelName = model || 'veo-3.1-generate-preview';

  const parameters = {
    aspectRatio: '16:9',
    durationSeconds: duration <= 5 ? 4 : (duration <= 7 ? 6 : 8),
    negativePrompt,
  };
  if (endImage) {
    parameters.lastFrame = {
      bytesBase64Encoded: readFileSync(endImage).toString('base64'),
      mimeType: mimeForPath(endImage),
    };
  }

  const body = {
    instances: [{
      prompt,
      image: {
        bytesBase64Encoded: readFileSync(startImage).toString('base64'),
        mimeType: mimeForPath(startImage),
      },
    }],
    parameters,
  };

  const createRes = await fetch(`${baseUrl}/models/${encodeURIComponent(modelName)}:predictLongRunning`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(body),
  });
  const createJson = await createRes.json();
  const opName = createJson?.name;
  if (!createRes.ok || !opName) {
    throw new Error(`Veo API create failed (${createRes.status}): ${JSON.stringify(createJson)}`);
  }

  for (let attempt = 0; attempt < 90; attempt++) {
    await sleep(5000);
    const pollRes = await fetch(`${baseUrl}/${opName}`, {
      headers: { 'x-goog-api-key': apiKey },
    });
    const pollJson = await pollRes.json();
    if (pollJson?.done) {
      if (pollJson?.error) throw new Error(`Veo operation failed: ${JSON.stringify(pollJson.error)}`);
      const uri = pollJson?.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri
        || pollJson?.response?.videos?.[0]?.uri;
      if (!uri) throw new Error(`Veo operation completed without video URI: ${JSON.stringify(pollJson)}`);
      await downloadBinary(uri, rawDest, { 'x-goog-api-key': apiKey });
      return rawDest;
    }
  }
  throw new Error(`Timed out waiting for Veo operation ${opName}`);
}

export async function generateI2vClips(opts) {
  mkdirSync(opts.outDir, { recursive: true });

  if (opts.finalizeOnly) {
    return finalizeWebHero({
      rawIdle: opts.rawIdle,
      rawEntry: opts.rawEntry,
      anchor: opts.anchor,
      outDir: opts.outDir,
      outName: opts.outName,
      crf: opts.crf,
    });
  }

  if (opts.provider === 'kling-api' && !(process.env.KLING_ACCESS_KEY && process.env.KLING_SECRET_KEY)) {
    throw new Error('Kling REST API requires KLING_ACCESS_KEY and KLING_SECRET_KEY (or use default --provider kling-mcp).');
  }
  if (opts.provider === 'veo' && !process.env.GEMINI_API_KEY) {
    throw new Error('Veo 3.1 REST API requires GEMINI_API_KEY in the environment.');
  }

  const runner = opts.provider === 'kling-mcp'
    ? runKlingMcpRawClip
    : (opts.provider === 'kling-api' ? runKlingApiRawClip : runVeoApiRawClip);

  const rawEntryPath = opts.entryStart ? join(opts.outDir, '.raw-entry.mp4') : '';
  const rawIdlePath = join(opts.outDir, '.raw-idle.mp4');

  try {
    if (opts.entryStart) {
      await runner({
        startImage: opts.entryStart,
        endImage: opts.anchor,
        prompt: opts.entryPrompt || opts.idlePrompt,
        negativePrompt: opts.negativePrompt,
        duration: opts.duration,
        resolution: opts.resolution,
        model: opts.model,
        rawDest: rawEntryPath,
      });
    }
    await runner({
      startImage: opts.anchor,
      endImage: opts.tail ? opts.tail : (opts.oneshot ? '' : opts.anchor),
      prompt: opts.idlePrompt,
      negativePrompt: opts.negativePrompt,
      duration: opts.duration,
      resolution: opts.resolution,
      model: opts.model,
      rawDest: rawIdlePath,
    });

    const finalized = finalizeWebHero({
      rawIdle: rawIdlePath,
      rawEntry: rawEntryPath,
      anchor: opts.anchor,
      outDir: opts.outDir,
      outName: opts.outName,
      crf: opts.crf,
    });
    return { ...finalized, mode: opts.provider };
  } finally {
    if (rawEntryPath) rmSync(rawEntryPath, { force: true });
    rmSync(rawIdlePath, { force: true });
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    generateI2vClips(parseArgs(process.argv.slice(2)))
      .then((res) => console.log(JSON.stringify(res, null, 2)))
      .catch((err) => {
        console.error(err.message);
        process.exitCode = 1;
      });
  } catch (err) {
    console.error(err.message);
    process.exitCode = 2;
  }
}
