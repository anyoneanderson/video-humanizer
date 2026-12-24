#!/usr/bin/env node
// video-humanizer-check.mjs
// 8-rule media (ffprobe/ffmpeg) and HTML integration checker for Web hero and inline Living-Still videos.
// Usage:
//   node video-humanizer-check.mjs [--kind web-hero|living-still|oneshot] [--loop] [--html page.html]
//     [--poster poster.jpg] [--contact-sheet contact-sheet.png] [--skip-sidecars] [--allow r1,r2] [--json] [video.mp4]
// Exit codes: 0 = FAIL 0, 1 = FAIL >= 1, 2 = usage or file error.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const RULES = [
  'video-codec-not-web-safe',
  'web-video-unmuted-audio',
  'web-video-file-overbudget',
  'video-duration-out-of-range',
  'missing-poster-or-contact-sheet',
  'loop-seam-mismatch',
  'inline-living-still-chrome-slop',
  'excessive-simultaneous-autoplay',
];

export function checkEmbedHtml(html) {
  const findings = [];
  const add = (severity, rule, message, excerpt = '') => findings.push({ severity, rule, message, excerpt });

  const clean = html.replace(/<!--[\s\S]*?-->/g, '');

  // Rule 7: inline-living-still-chrome-slop
  // Any container marked data-living-still or class="...living-still..." acts as a quiet <img> replacement:
  // no native <video controls>, no scrim overlay, and no heading/CTA button inside the figure.
  const livingBlocks = [...clean.matchAll(/<(figure|div)\b([^>]*?(?:data-living-still|\bliving-still\b)[^>]*)>([\s\S]*?)<\/\1>/gi)];
  for (const m of livingBlocks) {
    const inner = m[3];
    if (/<video\b[^>]*\bcontrols\b/i.test(inner)) {
      add('FAIL', 'inline-living-still-chrome-slop',
        'Living-still inline video must not show native <video controls>; render it as a quiet borderless photograph replacement');
    }
    if (/<h[1-6]\b|<button\b|class\s*=\s*["'][^"']*\b(?:scrim|btn|cta)\b/i.test(inner)) {
      add('FAIL', 'inline-living-still-chrome-slop',
        'Living-still inline video frame contains scrim, heading or CTA overlay; keep copy outside the frame just like an <img>');
    }
  }

  // Rule 8: excessive-simultaneous-autoplay
  const videos = [...clean.matchAll(/<video\b([^>]*)>/gi)].map((m) => m[1]);
  const autoVideos = videos.filter((attrs) => /\bautoplay\b/i.test(attrs));
  const hasInViewObserver = /IntersectionObserver|data-inview-video/i.test(clean);
  if (autoVideos.length > 3 && !hasInViewObserver) {
    add('FAIL', 'excessive-simultaneous-autoplay',
      `Page has ${autoVideos.length} <video autoplay> tags without IntersectionObserver pause-on-leave gating; play lower-section loops only while in view`);
  }

  return findings;
}

function frameMeanY(videoPath, atEnd = false) {
  const args = ['-v', 'error'];
  if (atEnd) args.push('-sseof', '-0.12');
  args.push('-i', videoPath, '-vf', 'scale=32:18,format=gray', '-frames:v', '1', '-f', 'rawvideo', 'pipe:1');
  const buf = execFileSync('ffmpeg', args);
  if (!buf.length) return null;
  const slice = buf.length >= 576 ? buf.subarray(buf.length - 576) : buf;
  let sum = 0;
  for (let i = 0; i < slice.length; i++) sum += slice[i];
  return { mean: sum / slice.length, pixels: slice };
}

export function checkVideoFile(videoPath, { kind = 'web-hero', loop = false, posterPath = '', contactSheetPath = '', skipSidecars = false } = {}) {
  const findings = [];
  const add = (severity, rule, message, excerpt = '') => findings.push({ severity, rule, message, excerpt });
  const abs = resolve(videoPath);
  const bytes = statSync(abs).size;
  const mb = bytes / (1024 * 1024);

  // Rule 3: web-video-file-overbudget
  if (kind === 'living-still') {
    if (mb > 4.0) add('FAIL', 'web-video-file-overbudget', `Inline living-still video is ${mb.toFixed(2)} MB (> 4.0 MB limit); keep <= 2.5 MB`);
    else if (mb > 2.5) add('WARN', 'web-video-file-overbudget', `Inline living-still video is ${mb.toFixed(2)} MB (aim for <= 2.5 MB)`);
  } else {
    if (mb > 6.0) add('FAIL', 'web-video-file-overbudget', `Web hero video is ${mb.toFixed(2)} MB (> 6.0 MB limit); increase CRF or use 720p/1080p`);
    else if (mb > 4.0) add('WARN', 'web-video-file-overbudget', `Web hero video is ${mb.toFixed(2)} MB (aim for <= 4.0 MB)`);
  }

  const probe = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,pix_fmt,width,height:format=duration,format_name',
    '-of', 'json', abs,
  ], { encoding: 'utf8' }));
  const streams = probe.streams || [];
  const vStream = streams.find((s) => s.codec_type === 'video');
  const aStream = streams.find((s) => s.codec_type === 'audio');
  const duration = Number(probe.format?.duration || 0);

  // Rule 1: video-codec-not-web-safe
  if (!vStream || !['h264', 'vp9', 'av1'].includes(vStream.codec_name) || (vStream.codec_name === 'h264' && vStream.pix_fmt !== 'yuv420p')) {
    add('FAIL', 'video-codec-not-web-safe',
      `Video stream uses ${vStream?.codec_name || 'none'} / ${vStream?.pix_fmt || 'none'}; encode Web MP4 with libx264 -pix_fmt yuv420p -movflags +faststart`);
  }

  // Rule 2: web-video-unmuted-audio
  if (aStream) {
    add('FAIL', 'web-video-unmuted-audio', 'Web video carries an audio stream; strip audio with -an for reliable autoplay and smaller transfer');
  }

  // Rule 4: video-duration-out-of-range
  if (duration < 2.0 || duration > 16.0) {
    add('FAIL', 'video-duration-out-of-range', `Web video duration is ${duration.toFixed(2)}s; keep between 2.5s and 15.0s`);
  }

  // Rule 5: missing-poster-or-contact-sheet
  if (!skipSidecars) {
    const dir = dirname(abs);
    const poster = posterPath ? resolve(posterPath) : join(dir, 'poster.jpg');
    const sheet = contactSheetPath ? resolve(contactSheetPath) : join(dir, 'contact-sheet.png');
    if (!existsSync(poster)) {
      add('FAIL', 'missing-poster-or-contact-sheet', `Missing poster image (${poster}); every Web video requires poster.jpg for reduced-motion & instant paint`);
    }
    if (!existsSync(sheet)) {
      add('WARN', 'missing-poster-or-contact-sheet', `Missing 12-frame contact sheet (${sheet}); run build-contact-sheet.mjs and visually inspect it`);
    }
  }

  // Rule 6: loop-seam-mismatch
  if (loop) {
    const first = frameMeanY(abs, false);
    const last = frameMeanY(abs, true);
    if (first && last && first.pixels.length === last.pixels.length) {
      let mad = 0;
      for (let i = 0; i < first.pixels.length; i++) mad += Math.abs(first.pixels[i] - last.pixels[i]);
      mad /= first.pixels.length;
      if (mad > 38) {
        add('FAIL', 'loop-seam-mismatch', `Loop seam pixel delta is ${mad.toFixed(1)} (> 38); frame 0 and final frame diverge visibly — pass identical first and tail anchor frames`);
      } else if (mad > 22) {
        add('WARN', 'loop-seam-mismatch', `Loop seam pixel delta is ${mad.toFixed(1)}; check seam-check.png for a visible jump cut`);
      }
    }
  }

  return findings;
}

export function runCheck({ htmlPath = '', videoPath = '', kind = 'web-hero', loop = false, posterPath = '', contactSheetPath = '', skipSidecars = false, allow = [] } = {}) {
  let findings = [];
  if (htmlPath) findings.push(...checkEmbedHtml(readFileSync(resolve(htmlPath), 'utf8')));
  if (videoPath) findings.push(...checkVideoFile(videoPath, { kind, loop, posterPath, contactSheetPath, skipSidecars }));
  const allowSet = new Set(allow);
  findings = findings.map((f) => (allowSet.has(f.rule) ? { ...f, severity: 'WAIV' } : f));
  const fail = findings.filter((f) => f.severity === 'FAIL').length;
  const warn = findings.filter((f) => f.severity === 'WARN').length;
  const waived = findings.filter((f) => f.severity === 'WAIV').length;
  return { findings, summary: { status: fail ? 'FAIL' : 'PASS', fail, warn, waived } };
}

export function main(argv = process.argv.slice(2)) {
  const opts = { htmlPath: '', videoPath: '', kind: 'web-hero', loop: false, posterPath: '', contactSheetPath: '', skipSidecars: false, allow: [], json: false };
  try {
    for (let i = 0; i < argv.length; i++) {
      const a = argv[i];
      if (a === '--html') opts.htmlPath = argv[++i] || '';
      else if (a === '--kind') opts.kind = argv[++i] || 'web-hero';
      else if (a === '--loop') opts.loop = true;
      else if (a === '--poster') opts.posterPath = argv[++i] || '';
      else if (a === '--contact-sheet') opts.contactSheetPath = argv[++i] || '';
      else if (a === '--skip-sidecars') opts.skipSidecars = true;
      else if (a === '--json') opts.json = true;
      else if (a === '--allow') opts.allow.push(...(argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean));
      else if (!a.startsWith('-')) opts.videoPath = a;
      else throw new Error(`Unknown option: ${a}`);
    }
    if (!opts.htmlPath && !opts.videoPath) throw new Error('Pass --html <page.html> and/or <video.mp4>');
    const res = runCheck(opts);
    if (opts.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      for (const f of res.findings) console.log(`${f.severity.padEnd(4)} ${f.rule}: ${f.message}${f.excerpt ? ` (${f.excerpt})` : ''}`);
      console.log(`VIDEO_HUMANIZER_CHECK_SUMMARY\t${res.summary.status}\tfail=${res.summary.fail}\twarn=${res.summary.warn}`);
    }
    process.exitCode = res.summary.fail > 0 ? 1 : 0;
  } catch (err) {
    console.error(err.message);
    console.log('VIDEO_HUMANIZER_CHECK_SUMMARY\tFAIL\tfail=0\twarn=0');
    process.exitCode = 2;
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) main();
