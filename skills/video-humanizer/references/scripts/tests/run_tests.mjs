#!/usr/bin/env node
// run_tests.mjs
// Contract, 14-style catalog (core bundled demo.mp4 + lightweight storyboard/prompt recipes),
// 8-rule checker, and Kling MCP/JWT unit tests for video-humanizer.

import { execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir, userInfo } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { RULES, checkEmbedHtml, checkVideoFile, runCheck } from '../video-humanizer-check.mjs';
import { buildContactSheet } from '../build-contact-sheet.mjs';
import { buildVideoStoryboardHtml, STYLE_CATALOG } from '../build-video-storyboard.mjs';
import { finalizeWebHero, signKlingJwt } from '../generate-i2v-clip.mjs';
import { uuidv7 } from '../kling-mcp-client.mjs';

const TEST_DIR = dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = resolve(TEST_DIR, '../../..');
const REPO_ROOT = resolve(SKILL_DIR, '../..');

let passed = 0;
let failed = 0;

function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`PASS  ${label}`);
  } else {
    failed++;
    console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

function headingLevels(md) {
  const lines = md.split('\n');
  let inCode = false;
  const out = [];
  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = /^(#{1,6})\s+/.exec(line);
    if (m) out.push(m[1]);
  }
  return out;
}

const STYLES = [
  { id: 'S01', folder: 'S01-living-still-cinemagraph', kind: 'living-still', loop: true, bundledDemo: true },
  { id: 'S02', folder: 'S02-entry-dolly-to-still-loop', kind: 'web-hero', loop: true, bundledDemo: true },
  { id: 'S03', folder: 'S03-wide-context-macro-pip', kind: 'living-still', loop: true, bundledDemo: true },
  { id: 'S04', folder: 'S04-still-subject-flowing-world', kind: 'web-hero', loop: true, bundledDemo: true },
  { id: 'S05', folder: 'S05-foreground-bokeh-breathing', kind: 'living-still', loop: true, bundledDemo: true },
  { id: 'S06', folder: 'S06-oneshot-resolve-hold', kind: 'oneshot', loop: false, bundledDemo: true },
  { id: 'S07', folder: 'S07-contrail-wake-signature-reveal', kind: 'oneshot', loop: false, bundledDemo: true },
  { id: 'S08', folder: 'S08-stage-entry-to-seated-loop', kind: 'web-hero', loop: true, bundledDemo: false },
  { id: 'S09', folder: 'S09-suspended-teardown-to-snaplock', kind: 'oneshot', loop: false, bundledDemo: false },
  { id: 'S10', folder: 'S10-aperture-passthrough-portal', kind: 'oneshot', loop: false, bundledDemo: false },
  { id: 'S11', folder: 'S11-macro-to-cosmos-pullback-reveal', kind: 'oneshot', loop: false, bundledDemo: false },
  { id: 'S12', folder: 'S12-silhouette-rimlight-ignition', kind: 'oneshot', loop: false, bundledDemo: false },
  { id: 'S13', folder: 'S13-blueprint-to-material-morph', kind: 'oneshot', loop: false, bundledDemo: false },
  { id: 'S14', folder: 'S14-architectural-gravity-shift', kind: 'oneshot', loop: false, bundledDemo: false },
];

const work = mkdtempSync(join(tmpdir(), 'vh-tests-'));

try {
  console.log('# 1. Skill layout, zero code-slop templates, and bilingual heading parity');
  const skillMd = readFileSync(join(SKILL_DIR, 'SKILL.md'), 'utf8');
  const lineCount = skillMd.split('\n').length;
  assert(lineCount < 500, `SKILL.md stays under 500 lines (${lineCount})`);
  assert(skillMd.includes('## Language Rules'), 'SKILL.md includes ## Language Rules');

  for (const rule of RULES) {
    assert(skillMd.includes(`\`${rule}\``), `SKILL.md documents rule ${rule}`);
  }

  for (const removed of [
    'references/templates/render-at-stage.html',
    'references/templates/seamless-orbit-loop.py',
    'references/scripts/render-html-video.mjs',
    'references/scripts/render-blender-loop.mjs',
  ]) {
    assert(!existsSync(join(SKILL_DIR, removed)), `Removed slop artifact stays absent: ${removed}`);
  }

  const requiredFiles = [
    'references/styles-index.md',
    'references/styles-index.ja.md',
    'references/video-brief.md',
    'references/video-brief.ja.md',
    'references/motion-rules.md',
    'references/motion-rules.ja.md',
    'references/providers-and-routes.md',
    'references/providers-and-routes.ja.md',
    'references/scripts/kling-mcp-client.mjs',
    'references/scripts/generate-i2v-clip.mjs',
    'references/scripts/build-contact-sheet.mjs',
    'references/scripts/build-video-storyboard.mjs',
    'references/scripts/video-storyboard-template.html',
    'references/scripts/video-humanizer-check.mjs',
  ];
  for (const rel of requiredFiles) {
    assert(existsSync(join(SKILL_DIR, rel)), `Required file exists: ${rel}`);
  }

  for (const base of ['styles-index', 'video-brief', 'motion-rules', 'providers-and-routes']) {
    const enH = headingLevels(readFileSync(join(SKILL_DIR, `references/${base}.md`), 'utf8'));
    const jaH = headingLevels(readFileSync(join(SKILL_DIR, `references/${base}.ja.md`), 'utf8'));
    assert(
      enH.length === jaH.length && enH.join(',') === jaH.join(','),
      `Bilingual heading parity holds for ${base} (${enH.length}/${jaH.length})`,
      `en=${enH.join(' ')} vs ja=${jaH.join(' ')}`,
    );
  }

  const hostUser = (() => { try { return userInfo().username; } catch { return ''; } })();
  const CI_GENERIC_USERS = new Set(['runner', 'root', 'node', 'ubuntu', 'admin', 'user', 'codespace']);
  const leakTokens = [
    '/Users/',
    '/home/',
    ...(hostUser && hostUser.length >= 4 && !CI_GENERIC_USERS.has(hostUser.toLowerCase()) ? [hostUser] : []),
  ];
  const leakRe = new RegExp(leakTokens.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i');
  for (const rel of ['SKILL.md', ...requiredFiles]) {
    const txt = readFileSync(join(SKILL_DIR, rel), 'utf8');
    assert(!leakRe.test(txt), `No local home path or host username leaked in ${rel}`);
  }

  const videoBriefEn = readFileSync(join(SKILL_DIR, 'references/video-brief.md'), 'utf8');
  const videoBriefJa = readFileSync(join(SKILL_DIR, 'references/video-brief.ja.md'), 'utf8');
  for (const [label, doc] of [
    ['SKILL.md', skillMd],
    ['references/video-brief.md', videoBriefEn],
    ['references/video-brief.ja.md', videoBriefJa],
  ]) {
    assert(
      doc.includes('build-video-storyboard.mjs')
        && doc.includes('`design`')
        && doc.includes('videoPlan.storyboardSrc')
        && doc.includes('03 デザイン')
        && /(?:Strictly forbid|strictly forbid|一切呼び出さない)/.test(doc),
      `${label} documents Pass-1 design-stage zero-credit moving storyboard on 03 デザイン before any Kling/Veo credit spend`,
    );
  }

  const stylesIndexEn = readFileSync(join(SKILL_DIR, 'references/styles-index.md'), 'utf8');
  const stylesIndexJa = readFileSync(join(SKILL_DIR, 'references/styles-index.ja.md'), 'utf8');

  console.log('\n# 2. Curated 14-Style Catalog (S01-S14) STYLE.md parity, prompts & bundled demo.mp4 verification');
  for (const st of STYLES) {
    const dir = join(SKILL_DIR, 'references/styles', st.folder);
    const enPath = join(dir, 'STYLE.md');
    const jaPath = join(dir, 'STYLE.ja.md');
    assert(existsSync(enPath) && existsSync(jaPath), `${st.id} has both STYLE.md and STYLE.ja.md`);
    assert(skillMd.includes(`\`${st.id}\``) && stylesIndexEn.includes(`\`${st.id}\``) && stylesIndexJa.includes(`\`${st.id}\``), `${st.id} is indexed in SKILL.md and styles-index.{md,ja.md}`);

    const enTxt = readFileSync(enPath, 'utf8');
    const jaTxt = readFileSync(jaPath, 'utf8');
    const enH = headingLevels(enTxt);
    const jaH = headingLevels(jaTxt);
    assert(
      enH.length === jaH.length && enH.join(',') === jaH.join(','),
      `${st.id} bilingual STYLE heading parity (${enH.length}/${jaH.length})`,
    );
    assert(enTxt.includes('```text') && jaTxt.includes('```text'), `${st.id} includes copy-ready prompt skeleton blocks`);
    assert(!leakRe.test(enTxt) && !leakRe.test(jaTxt), `${st.id} STYLE docs contain zero private leaks`);

    const posterJpg = join(dir, 'poster.jpg');
    assert(existsSync(posterJpg), `${st.id} ships thumbnail poster.jpg`);

    if (st.bundledDemo) {
      const demoMp4 = join(dir, 'demo.mp4');
      const sheetPng = join(dir, 'contact-sheet.png');
      assert(existsSync(demoMp4) && existsSync(sheetPng), `${st.id} bundles demo.mp4 and contact-sheet.png`);
      if (existsSync(demoMp4)) {
        const check = runCheck({ videoPath: demoMp4, kind: st.kind, loop: st.loop });
        assert(check.summary.fail === 0, `${st.id} bundled demo.mp4 passes video-humanizer-check.mjs with FAIL 0`, JSON.stringify(check));
      }
    }
  }

  console.log('\n# 3. HTML integration rules (7-8) and media ffprobe rules (1-6)');
  assert(
    checkEmbedHtml('<figure class="living-still" data-living-still><video src="a.mp4" poster="a.jpg" autoplay muted loop playsinline data-inview-video></video></figure>').length === 0,
    'Clean [data-living-still] drop-in <video> passes checkEmbedHtml with 0 findings',
  );
  assert(
    checkEmbedHtml('<figure class="living-still"><video src="a.mp4" controls></video></figure>').some((f) => f.rule === 'inline-living-still-chrome-slop'),
    'Rule inline-living-still-chrome-slop catches <video controls> inside living-still frame',
  );
  assert(
    checkEmbedHtml('<figure data-living-still><video src="a.mp4"></video><div class="scrim"></div><h2>Noisy</h2></figure>').some((f) => f.rule === 'inline-living-still-chrome-slop'),
    'Rule inline-living-still-chrome-slop catches scrim/heading overlay inside living-still frame',
  );
  assert(
    checkEmbedHtml('<video autoplay></video><video autoplay></video><video autoplay></video><video autoplay></video>').some((f) => f.rule === 'excessive-simultaneous-autoplay'),
    'Rule excessive-simultaneous-autoplay catches > 3 ungated autoplay videos',
  );

  const cleanDir = join(work, 'clean-media');
  execFileSync('mkdir', ['-p', cleanDir]);
  const cleanMp4 = join(cleanDir, 'idle.mp4');
  const cleanPoster = join(cleanDir, 'poster.jpg');
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-f', 'lavfi', '-i', 'color=c=0x10131a:s=640x360:r=24:d=3.0',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
    cleanMp4,
  ]);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', cleanMp4, '-frames:v', '1', cleanPoster]);
  const csRes = buildContactSheet({ video: cleanMp4, outDir: cleanDir });
  assert(existsSync(csRes.contactSheet) && existsSync(csRes.seamCheck), 'buildContactSheet produces contact-sheet.png and seam-check.png');

  const noSidecarMp4 = join(work, 'alone.mp4');
  execFileSync('cp', [cleanMp4, noSidecarMp4]);
  assert(
    checkVideoFile(noSidecarMp4, { kind: 'living-still' }).some((f) => f.rule === 'missing-poster-or-contact-sheet' && f.severity === 'FAIL'),
    'Rule missing-poster-or-contact-sheet fails when poster.jpg is absent',
  );

  const badPixMp4 = join(work, 'yuv444.mp4');
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-f', 'lavfi', '-i', 'color=c=0x10131a:s=320x180:r=24:d=3.0',
    '-c:v', 'libx264', '-pix_fmt', 'yuv444p', '-an', badPixMp4,
  ]);
  assert(
    checkVideoFile(badPixMp4, { kind: 'web-hero', skipSidecars: true }).some((f) => f.rule === 'video-codec-not-web-safe'),
    'Rule video-codec-not-web-safe catches non-yuv420p H.264',
  );

  const audioMp4 = join(work, 'with-audio.mp4');
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-f', 'lavfi', '-i', 'color=c=0x10131a:s=320x180:r=24:d=3.0',
    '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono',
    '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', audioMp4,
  ]);
  assert(
    checkVideoFile(audioMp4, { kind: 'living-still', skipSidecars: true }).some((f) => f.rule === 'web-video-unmuted-audio'),
    'Rule web-video-unmuted-audio catches audio track on Web video',
  );

  const shortMp4 = join(work, 'short.mp4');
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-f', 'lavfi', '-i', 'color=c=0x10131a:s=320x180:r=24:d=0.8',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-an', shortMp4,
  ]);
  assert(
    checkVideoFile(shortMp4, { kind: 'web-hero', skipSidecars: true }).some((f) => f.rule === 'video-duration-out-of-range'),
    'Rule video-duration-out-of-range catches < 2.0s clip',
  );

  const jumpMp4 = join(work, 'jump-loop.mp4');
  execFileSync('ffmpeg', [
    '-y', '-v', 'error',
    '-f', 'lavfi', '-i', 'color=c=0x050505:s=320x180:r=24:d=1.5',
    '-f', 'lavfi', '-i', 'color=c=0xf5f5f5:s=320x180:r=24:d=1.5',
    '-filter_complex', '[0:v][1:v]concat=n=2:v=1:a=0',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-an', jumpMp4,
  ]);
  assert(
    checkVideoFile(jumpMp4, { kind: 'living-still', loop: true, skipSidecars: true }).some((f) => f.rule === 'loop-seam-mismatch' && f.severity === 'FAIL'),
    'Rule loop-seam-mismatch fails when frame 0 and final frame diverge sharply',
  );

  console.log('\n# 4. Kling MCP UUIDv7, HS256 JWT, and Raw-Clip Finalizer');
  const id7 = uuidv7();
  assert(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id7), `uuidv7 generates valid RFC 9562 UUIDv7 (${id7})`);

  const jwt = signKlingJwt('ak_test_123', 'sk_secret_456', 1800000000);
  const parts = jwt.split('.');
  const expectedSig = createHmac('sha256', 'sk_secret_456')
    .update(`${parts[0]}.${parts[1]}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  assert(parts[2] === expectedSig, 'signKlingJwt produces verifiable HS256 signature');

  const finalOut = join(work, 'finalized');
  const finalRes = finalizeWebHero({
    rawIdle: audioMp4,
    anchor: cleanPoster,
    outDir: finalOut,
    crf: 23,
  });
  const finalCheck = runCheck({ videoPath: finalRes.idleVideo, kind: 'living-still', loop: true });
  assert(finalCheck.summary.fail === 0 && finalCheck.summary.warn === 0, 'finalizeWebHero strips audio and passes 8-rule checker with FAIL 0 / WARN 0');

  console.log('\n# 5. Standardized Pass-1 Moving Storyboard Builder (build-video-storyboard.mjs)');
  assert(Object.keys(STYLE_CATALOG).length === 14, 'STYLE_CATALOG covers all 14 shot styles (S01-S14)');
  const sbDir = join(work, 'storyboard-out');
  execFileSync('mkdir', ['-p', sbDir]);
  const planFile = join(sbDir, 'video-plan.json');
  const sbOut = join(sbDir, 'storyboard.html');
  const samplePlan = {
    title: 'Observatory Brand Top — Pass 1 Storyboard',
    shots: [
      { id: 'H-A', slot: 'Hero A', title: '雲海流動の定点ヒーロー', styleId: 'S04', duration: 6, startImage: cleanPoster, overlay: { headline: 'Still Architecture.', appearAt: 0.4 } },
      { id: 'H-B', slot: 'Hero B', title: '90度ロール重力転換', styleId: 'S14', duration: 5, startImage: cleanPoster },
      { id: 'L-1', slot: 'Lower 1', title: '水盤の静中動', styleId: 'S01', duration: 6, startImage: cleanPoster },
    ],
  };
  execFileSync('node', [
    join(SKILL_DIR, 'references/scripts/build-video-storyboard.mjs'),
    '--plan', (() => { execFileSync('node', ['-e', `require('fs').writeFileSync(${JSON.stringify(planFile)}, JSON.stringify(${JSON.stringify(samplePlan)}))`]); return planFile; })(),
    '--out', sbOut,
  ]);
  const sbHtml = readFileSync(sbOut, 'utf8');
  const sbData = JSON.parse(/<script type="application\/json" id="video-storyboard-data">([\s\S]*?)<\/script>/.exec(sbHtml)[1]);
  const sbInlineJs = /<script>\s*\(\(\) => \{[\s\S]*?\}\)\(\);\s*<\/script>/.exec(sbHtml)?.[0]?.replace(/^<script>|<\/script>$/g, '') || '';
  let sbSyntaxErr = '';
  try { new Function(sbInlineJs); } catch (e) { sbSyntaxErr = String(e); }
  assert(!sbSyntaxErr && sbInlineJs.length > 500, 'build-video-storyboard.mjs emits valid self-contained inline JS', sbSyntaxErr);
  assert(
    sbData.shots.length === 3
      && sbData.shots[0].refVideo === '_storyboard-refs/s04-demo.mp4'
      && existsSync(join(sbDir, '_storyboard-refs/s04-demo.mp4'))
      && existsSync(join(sbDir, '_storyboard-refs/s14-poster.jpg'))
      && /50%, 50%/.test(sbData.shots[1].geometryNote)
      && sbHtml.includes('data-toggle-guides'),
    'build-video-storyboard.mjs copies bundled demo.mp4/poster.jpg refs, enforces S14 center-vanishing-point guard, and includes canvas guide toggle',
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}

console.log(`\nRESULT  passed=${passed} failed=${failed} (repo=${REPO_ROOT})`);
if (failed > 0) process.exitCode = 1;
