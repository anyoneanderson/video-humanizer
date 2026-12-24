#!/usr/bin/env node
// build-readme-images.mjs
// Builds _site/ via build-pages.mjs, serves _site/ + composite showcase pages over a temporary
// local HTTP server (127.0.0.1, port 0), and captures 3 Retina (2x) PNGs into docs/images/:
//
//   docs/images/hero-cinema-showcase.png    1440x840  2x2 Tier A Hero Cinema conceits (S07, S02, S10, S14)
//   docs/images/moving-storyboard-gate.png  1440x800  Live Pass-1 <canvas> Moving Storyboard Gate (_site/storyboard/)
//   docs/images/living-still-proof.png      1440x820  Tier B Living Stills (S01, S03) + 12-frame & seam proof
//
// Uses Node.js standard modules only + local Google Chrome (--headless=new).
// Usage: node scripts/build-readme-images.mjs [--chrome <path>]

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as buildPages } from './build-pages.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_DIR = join(REPO_ROOT, '_site');
const OUT_DIR = join(REPO_ROOT, 'docs/images');

const chromeArg = process.argv.indexOf('--chrome');
const CHROME = chromeArg > -1
  ? process.argv[chromeArg + 1]
  : process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp4': 'video/mp4',
};

const STUDIO_FRAME_CSS = `
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #0B0D10; color: #F2F4F8; overflow: hidden; }
  body {
    width: var(--w); height: var(--h); padding: 22px 24px;
    font: 500 13.5px/1.45 "Inter", "Hiragino Sans", "Noto Sans JP", -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-font-smoothing: antialiased;
    display: flex; flex-direction: column; gap: 14px;
  }
  .top-strip {
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    padding-bottom: 10px; border-bottom: 1px solid #232832;
  }
  .top-strip__title { display: flex; align-items: center; gap: 10px; font-size: 14.5px; font-weight: 600; color: #F8FAFC; }
  .top-strip__eyebrow {
    font: 700 11px/1 ui-monospace, "SFMono-Regular", Menlo, monospace;
    padding: 4px 8px; border-radius: 4px; background: #161B23; border: 1px solid #2E3644; color: #38BDF8;
    letter-spacing: 0.04em;
  }
  .top-strip__meta { font: 500 12px/1 ui-monospace, "SFMono-Regular", Menlo, monospace; color: #8A93A3; }
  .grid-2x2 {
    flex: 1; min-height: 0;
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
  .panel {
    background: #12151A; border: 1px solid #232832; border-radius: 8px;
    padding: 11px 12px 12px; display: flex; flex-direction: column; gap: 9px; min-height: 0;
  }
  .panel__head {
    display: flex; align-items: center; justify-content: space-between; gap: 8px; white-space: nowrap;
  }
  .panel__left { display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; }
  .id-tag {
    font: 700 12px/1 ui-monospace, "SFMono-Regular", Menlo, monospace;
    padding: 4px 7px; border-radius: 4px; background: #1B212B; border: 1px solid #323A48; color: #FFFFFF;
    flex-shrink: 0;
  }
  .panel__title { font-weight: 600; font-size: 13.5px; color: #F2F4F8; overflow: hidden; text-overflow: ellipsis; }
  .route-tag {
    font: 600 11px/1 ui-monospace, "SFMono-Regular", Menlo, monospace;
    padding: 4px 7px; border-radius: 4px; background: #0E1217; border: 1px solid #28303D; color: #93C5FD;
    flex-shrink: 0;
  }
  .route-tag--amber { color: #FCD34D; border-color: rgba(245, 158, 11, 0.36); }
  .route-tag--emerald { color: #6EE7B7; border-color: rgba(52, 211, 153, 0.36); }
  .stage {
    position: relative; flex: 1; min-height: 0; border-radius: 6px; overflow: hidden;
    border: 1px solid #252B36; background: #06080B;
  }
  .stage img.plate { width: 100%; height: 100%; object-fit: cover; display: block; }
  .stage-chip {
    position: absolute; bottom: 10px; left: 10px;
    font: 600 10.5px/1.2 ui-monospace, "SFMono-Regular", Menlo, monospace;
    padding: 4px 8px; border-radius: 4px;
    background: rgba(11, 13, 16, 0.86); border: 1px solid rgba(255, 255, 255, 0.16); color: #CBD5E1;
  }
  .stage-mode {
    position: absolute; top: 10px; right: 10px;
    font: 700 10px/1 ui-monospace, "SFMono-Regular", Menlo, monospace;
    padding: 4px 7px; border-radius: 4px; letter-spacing: 0.04em;
    background: rgba(11, 13, 16, 0.86); border: 1px solid rgba(56, 189, 248, 0.45); color: #38BDF8;
  }
  .stage-mode--recipe { border-color: rgba(245, 158, 11, 0.45); color: #F59E0B; }
`;

function heroShowcaseHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  :root { --w: 1440px; --h: 840px; }
  ${STUDIO_FRAME_CSS}
  .s07-overlay {
    position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none;
    background: radial-gradient(circle at 52% 50%, rgba(11,13,16,0.18) 0%, rgba(11,13,16,0) 62%);
  }
  .s07-lockup {
    display: inline-flex; align-items: center; gap: 12px;
    padding: 10px 20px; border-radius: 6px;
    background: rgba(9, 13, 19, 0.64); border: 1px solid rgba(226, 232, 240, 0.34);
    backdrop-filter: blur(4px);
  }
  .s07-mark {
    width: 26px; height: 26px; border: 1.5px solid #E2E8F0; border-radius: 4px;
    display: grid; place-items: center; color: #38BDF8; font: 700 12px/1 ui-monospace, monospace;
  }
  .s07-word {
    font: 600 17px/1 ui-monospace, "SFMono-Regular", Menlo, monospace;
    letter-spacing: 0.28em; color: #F8FAFC;
  }
  .reticle {
    position: absolute; top: 50%; left: 47.6%; transform: translate(-50%, -50%);
    width: 104px; height: 104px; border: 1.5px dashed rgba(56, 189, 248, 0.78); border-radius: 50%;
    pointer-events: none;
  }
  .reticle::before, .reticle::after {
    content: ""; position: absolute; background: rgba(56, 189, 248, 0.72);
  }
  .reticle::before { top: 50%; left: -14px; right: -14px; height: 1px; }
  .reticle::after { left: 50%; top: -14px; bottom: -14px; width: 1px; }
  .roll-arc {
    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
    width: 112px; height: 112px; border-radius: 50%;
    border: 1.5px dashed rgba(56, 189, 248, 0.35);
    border-top: 2px solid #38BDF8; border-right: 2px solid #38BDF8;
    display: grid; place-items: center; pointer-events: none;
  }
  .roll-arc span {
    padding: 3px 7px; border-radius: 4px; background: rgba(11, 13, 16, 0.84);
    border: 1px solid rgba(56, 189, 248, 0.45); color: #38BDF8;
    font: 700 10px/1 ui-monospace, Menlo, monospace;
  }
</style>
</head>
<body>
  <div class="top-strip">
    <div class="top-strip__title">
      <span class="top-strip__eyebrow">TIER A · HERO CINEMA (10 CONCEITS)</span>
      <span>Single-Axis Camera Reveals, Bookended Start/Tail Keyframes &amp; Unburned HTML Logo Crystallization</span>
    </div>
    <span class="top-strip__meta">video-humanizer · S02, S04, S07–S14</span>
  </div>

  <div class="grid-2x2">
    <article class="panel">
      <div class="panel__head">
        <div class="panel__left">
          <span class="id-tag">S07</span>
          <span class="panel__title">Flagship Z-Slingshot Contrail to HTML Logo Reveal</span>
        </div>
        <span class="route-tag">start -> tail · loop: false</span>
      </div>
      <div class="stage">
        <img class="plate" src="/styles/S07/poster.jpg" alt="S07">
        <span class="stage-mode">BUNDLED DEMO.MP4</span>
        <div class="s07-overlay">
          <div class="s07-lockup">
            <span class="s07-mark">AF</span>
            <span class="s07-word">ASTRAL FORGE</span>
          </div>
        </div>
        <span class="stage-chip">HTML/SVG vector logo crystallizes at 2.95s (zero burned-in smoke letters)</span>
      </div>
    </article>

    <article class="panel">
      <div class="panel__head">
        <div class="panel__left">
          <span class="id-tag">S02</span>
          <span class="panel__title">Two-World Collision Craft Loop (Orbital Artisan)</span>
        </div>
        <span class="route-tag route-tag--emerald">anchor -> anchor · loop</span>
      </div>
      <div class="stage">
        <img class="plate" src="/styles/S02/poster.jpg" alt="S02">
        <span class="stage-mode">BUNDLED DEMO.MP4</span>
        <span class="stage-chip">75% subject core / 25% zero-gravity embers · frame 0 == frame N</span>
      </div>
    </article>

    <article class="panel">
      <div class="panel__head">
        <div class="panel__left">
          <span class="id-tag">S10</span>
          <span class="panel__title">Centered Aperture Pass-Through Portal Dolly</span>
        </div>
        <span class="route-tag route-tag--amber">aperture -> vista · loop: false</span>
      </div>
      <div class="stage">
        <img class="plate" src="/styles/S10/poster.jpg" alt="S10">
        <span class="stage-mode stage-mode--recipe">STORYBOARD + PROMPT</span>
        <div class="reticle"></div>
        <span class="stage-chip">Single Z-axis forward pass-through · centered (50%, 50%) Pass-1 aperture</span>
      </div>
    </article>

    <article class="panel">
      <div class="panel__head">
        <div class="panel__left">
          <span class="id-tag">S14</span>
          <span class="panel__title">90° Architectural Gravity-Axis Barrel Roll</span>
        </div>
        <span class="route-tag route-tag--amber">90° Z-roll · loop: false</span>
      </div>
      <div class="stage">
        <img class="plate" src="/styles/S14/poster.jpg" alt="S14">
        <span class="stage-mode stage-mode--recipe">STORYBOARD + PROMPT</span>
        <div class="roll-arc"><span>90° Z-ROLL</span></div>
        <span class="stage-chip">Single Z-axis 90° optical barrel roll · vertical wall becomes new horizon</span>
      </div>
    </article>
  </div>
</body>
</html>`;
}

function livingStillProofHtml() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  :root { --w: 1440px; --h: 820px; }
  ${STUDIO_FRAME_CSS}
  .cols {
    flex: 1; min-height: 0;
    display: grid; grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.04fr); gap: 18px;
  }
  .stack { display: flex; flex-direction: column; gap: 14px; min-height: 0; }
  .col-head {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    font-size: 12.5px; color: #94A3B8; font-family: ui-monospace, "SFMono-Regular", Menlo, monospace;
  }
  .col-head strong { color: #E2E8F0; font-family: "Inter", "Noto Sans JP", sans-serif; font-size: 13.5px; }
  .still-zone {
    position: absolute; top: 50%; left: 54%; width: 25%; height: 36%;
    border: 1.5px dashed #34D399; border-radius: 4px; background: rgba(52, 211, 153, 0.10);
    pointer-events: none;
  }
  .still-zone span {
    position: absolute; top: 6px; left: 6px;
    padding: 3px 6px; border-radius: 3px; background: rgba(6, 19, 28, 0.88);
    color: #34D399; font: 700 10px/1 ui-monospace, Menlo, monospace;
  }
  .proof-panel {
    background: #12151A; border: 1px solid #232832; border-radius: 8px;
    padding: 11px 12px 12px; display: flex; flex-direction: column; gap: 8px; min-height: 0;
  }
  .proof-panel--contact { flex: 1.32; }
  .proof-panel--seam { flex: 0.88; }
  .proof-img-wrap {
    flex: 1; min-height: 0; background: #07090C; border: 1px solid #252B36; border-radius: 6px;
    overflow: hidden; display: grid; place-items: center;
  }
  .proof-img-wrap img { width: 100%; height: 100%; object-fit: contain; display: block; }
  .check-bar {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    padding: 8px 11px; border-radius: 6px; background: #0D1318; border: 1px solid rgba(52, 211, 153, 0.35);
    font: 600 11.5px/1.3 ui-monospace, "SFMono-Regular", Menlo, monospace; color: #D1FAE5;
  }
  .check-bar code { color: #34D399; }
</style>
</head>
<body>
  <div class="top-strip">
    <div class="top-strip__title">
      <span class="top-strip__eyebrow">TIER B · 80/20 LIVING STILLS &amp; 8-RULE VERIFICATION</span>
      <span>Quiet Lower-Section Photograph Replacements Paired with 12-Frame &amp; Loop-Seam Proof</span>
    </div>
    <span class="top-strip__meta">build-contact-sheet.mjs · video-humanizer-check.mjs</span>
  </div>

  <div class="cols">
    <div class="stack">
      <div class="col-head">
        <strong>Tier B: Lower-Section Living Stills (静中動)</strong>
        <span>0% camera move · &lt;= 2.5 MB</span>
      </div>

      <article class="panel" style="flex:1">
        <div class="panel__head">
          <div class="panel__left">
            <span class="id-tag">S01</span>
            <span class="panel__title">85% Static Book &amp; Room / 15% Sea-in-Page Ripple</span>
          </div>
          <span class="route-tag route-tag--emerald">0% tripod · loop</span>
        </div>
        <div class="stage">
          <img class="plate" src="/styles/S01/poster.jpg" alt="S01">
          <div class="still-zone"><span>15% RIPPLE</span></div>
          <span class="stage-mode">DEMO.MP4 x2</span>
          <span class="stage-chip">Replaces lower-section &lt;img&gt; · no &lt;video controls&gt;, no dark scrim</span>
        </div>
      </article>

      <article class="panel" style="flex:1">
        <div class="panel__head">
          <div class="panel__left">
            <span class="id-tag">S03</span>
            <span class="panel__title">Locked Wide Studio + 85mm Hands-On Macro PiP</span>
          </div>
          <span class="route-tag route-tag--emerald">dual-layer 0% · loop</span>
        </div>
        <div class="stage">
          <img class="plate" src="/styles/S03/poster.jpg" alt="S03">
          <span class="stage-mode">BUNDLED DEMO.MP4</span>
          <span class="stage-chip">80% architectural context still / 20% white-framed craft macro inset</span>
        </div>
      </article>
    </div>

    <div class="stack">
      <div class="col-head">
        <strong>Frame Progression &amp; Loop-Seam Verification</strong>
        <span>ffmpeg + ffprobe gate</span>
      </div>

      <article class="proof-panel proof-panel--contact">
        <div class="panel__head">
          <div class="panel__left">
            <span class="id-tag">4x3</span>
            <span class="panel__title">S07/contact-sheet.png — 12-Frame Trajectory Inspection</span>
          </div>
          <span class="route-tag">frames 01..12</span>
        </div>
        <div class="proof-img-wrap">
          <img src="/styles/S07/contact-sheet.png" alt="S07 12-frame contact sheet">
        </div>
      </article>

      <article class="proof-panel proof-panel--seam">
        <div class="panel__head">
          <div class="panel__left">
            <span class="id-tag">SEAM</span>
            <span class="panel__title">S01/seam-check.png — Terminal Frame N | Opening Frame 0</span>
          </div>
          <span class="route-tag route-tag--emerald">loop delta &lt;= 22</span>
        </div>
        <div class="proof-img-wrap">
          <img src="/styles/S01/seam-check.png" alt="S01 loop seam check">
        </div>
      </article>

      <div class="check-bar">
        <span><code>PASS</code> VIDEO_HUMANIZER_CHECK_SUMMARY · fail=0 warn=0</span>
        <span>h264 yuv420p · -an muted · +faststart</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function captureUrl(workDir, url, outName, width, height) {
  const out = join(OUT_DIR, `${outName}.png`);
  return new Promise((resolveCapture, rejectCapture) => {
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--force-device-scale-factor=2',
      `--user-data-dir=${join(workDir, `profile-${outName}`)}`,
      `--window-size=${width},${height}`,
      '--virtual-time-budget=1200',
      `--screenshot=${out}`,
      url,
    ];
    const child = spawn(CHROME, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    child.on('error', rejectCapture);
    child.on('close', (code) => {
      if (code !== 0) {
        rejectCapture(new Error(`Chrome exited ${code} capturing ${outName}:\n${stderr}`));
        return;
      }
      if (!existsSync(out)) {
        rejectCapture(new Error(`Chrome did not write ${out}`));
        return;
      }
      const size = statSync(out).size;
      console.log(`wrote docs/images/${outName}.png (${width}x${height} @2x, ${Math.round(size / 1024)} KB)`);
      resolveCapture(size);
    });
  });
}

async function main() {
  if (!existsSync(CHROME)) {
    console.error(`Chrome not found: ${CHROME}\nPass --chrome <path> or set CHROME_BIN.`);
    process.exit(2);
  }

  // 1. Ensure _site/ is freshly built.
  buildPages();
  mkdirSync(OUT_DIR, { recursive: true });

  const storyboardFrameHtml = () => `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><style>
  html, body { margin: 0; width: 1440px; height: 800px; overflow: hidden; background: #101216; }
  iframe {
    width: 1980px; height: 1100px; border: 0;
    transform: scale(0.72727273); transform-origin: 0 0; display: block;
  }
</style></head>
<body><iframe src="/storyboard/index.html?shot=0&scrub=740&pause=1" scrolling="no"></iframe></body></html>`;

  const virtualPages = new Map([
    ['/__capture/hero-cinema-showcase.html', heroShowcaseHtml()],
    ['/__capture/moving-storyboard-gate.html', storyboardFrameHtml()],
    ['/__capture/living-still-proof.html', livingStillProofHtml()],
  ]);

  const server = createServer((req, res) => {
    const u = new URL(req.url || '/', 'http://127.0.0.1');
    if (virtualPages.has(u.pathname)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(virtualPages.get(u.pathname));
      return;
    }
    let relPath = decodeURIComponent(u.pathname);
    if (relPath.endsWith('/')) relPath += 'index.html';
    const safePath = resolve(SITE_DIR, '.' + normalize(relPath));
    if (!safePath.startsWith(SITE_DIR) || !existsSync(safePath)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const mime = MIME[extname(safePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    res.end(readFileSync(safePath));
  });

  await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
  const addr = server.address();
  const base = `http://127.0.0.1:${addr.port}`;
  const work = mkdtempSync(join(tmpdir(), 'vh-readme-images-'));

  let totalBytes = 0;
  try {
    totalBytes += await captureUrl(work, `${base}/__capture/hero-cinema-showcase.html`, 'hero-cinema-showcase', 1440, 840);
    totalBytes += await captureUrl(work, `${base}/__capture/moving-storyboard-gate.html`, 'moving-storyboard-gate', 1440, 800);
    totalBytes += await captureUrl(work, `${base}/__capture/living-still-proof.html`, 'living-still-proof', 1440, 820);
  } finally {
    server.close();
    rmSync(work, { recursive: true, force: true });
  }
  console.log(`total ${Math.round(totalBytes / 1024)} KB across 3 Retina PNGs`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
