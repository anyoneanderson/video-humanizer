#!/usr/bin/env node
// build-pages.mjs
// Builds the static GitHub Pages catalog of video-humanizer into _site/.
//
//   _site/.nojekyll                  disables Jekyll processing on GitHub Pages
//   _site/index.html                 interactive Two-Tier (10 Hero + 4 Lower) video style catalog
//   _site/styles/<S01..S14>/         per-style cinema stage, 4-beat breakdown, prompt copy, and proof sheets
//   _site/storyboard/index.html      live Pass-1 zero-credit <canvas> moving storyboard demo (4 curated shots)
//
// Uses Node.js standard modules only (zero npm dependencies).
// Usage: node scripts/build-pages.mjs [--out <dir>]

import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  STYLE_CATALOG,
  STYLES_ROOT,
  buildVideoStoryboardHtml,
} from '../skills/video-humanizer/references/scripts/build-video-storyboard.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outArg = process.argv.indexOf('--out');
const OUT = resolve(REPO_ROOT, outArg > -1 ? process.argv[outArg + 1] : '_site');

export const TIER_A_ORDER = ['S07', 'S08', 'S02', 'S04', 'S09', 'S10', 'S11', 'S12', 'S13', 'S14'];
export const TIER_B_ORDER = ['S01', 'S03', 'S06', 'S05'];
export const CATALOG_ORDER = [...TIER_A_ORDER, ...TIER_B_ORDER];

const PURE_LOOP_IDS = new Set(['S01', 'S02', 'S03', 'S04', 'S05']);

const KEYFRAME_BADGES = {
  S07: { en: 'start -> contrail tail · loop: false', ja: '開始画 → 航跡終端画 · loop: false' },
  S08: { en: 'empty -> seated entry · idle loop', ja: '無人 → 着座導入 · 待機ループ' },
  S02: { en: 'anchor -> anchor · seamless loop', ja: '基準画 ＝ 終端画 · シームレスループ' },
  S04: { en: '0% camera · core still / world flows', ja: 'カメラ移動 0% · 主役静止 / 背景流動' },
  S09: { en: 'exploded -> assembled · loop: false', ja: '分解浮遊画 → 完成結合画 · loop: false' },
  S10: { en: 'aperture -> vista Z-dolly · loop: false', ja: '開口部 → 大空間 Z軸前進 · loop: false' },
  S11: { en: 'macro -> colossal pullback · loop: false', ja: '超接写 → 大全景プルバック · loop: false' },
  S12: { en: 'pitch-black -> 50% rim-lit · loop: false', ja: '漆黒 → 輪郭50%点灯 · loop: false' },
  S13: { en: 'maquette -> real steel · loop: false', ja: '白模型 → 実物金属変容 · loop: false' },
  S14: { en: '90° Z-axis gravity roll · loop: false', ja: '中心消失点 90° Z軸ロール · loop: false' },
  S01: { en: '0% tripod · 85% still / 15% ripple', ja: '三脚固定 0% · 85%静止 / 15%水面微動' },
  S03: { en: '0% dual-layer · wide + 85mm macro PiP', ja: '二層固定 0% · 広角空間 ＋ 85mm手元窓' },
  S06: { en: '0% tripod · 5s one-shot hold (loop: false)', ja: '三脚固定 0% · 5秒単発定着 (loop: false)' },
  S05: { en: '0% 85mm · foreground bokeh / slit plane', ja: '85mm固定 0% · 前ボケ呼吸 / スリット背面' },
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

function inlineMd(text) {
  let out = esc(text);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return out;
}

// Parses STYLE.md or STYLE.ja.md while respecting fenced code blocks so '#' comments
// inside ```text ... ``` prompts are preserved verbatim rather than treated as headings.
export function parseStyleMarkdown(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let title = '';
  let slug = '';
  const sections = [];
  let current = null;
  let inFence = false;
  let fenceBuf = [];

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      if (!inFence) {
        inFence = true;
        fenceBuf = [];
      } else {
        inFence = false;
        if (current) current.blocks.push({ type: 'code', text: fenceBuf.join('\n') });
        fenceBuf = [];
      }
      continue;
    }
    if (inFence) {
      fenceBuf.push(line);
      continue;
    }
    const h1 = /^#\s+(.+)$/.exec(line);
    if (h1 && !title) {
      const raw = h1[1].trim();
      const slugMatch = /\(`([^`]+)`\)\s*$|（`([^`]+)`）\s*$/.exec(raw);
      if (slugMatch) slug = slugMatch[1] || slugMatch[2] || '';
      title = raw
        .replace(/^S\d{2}\s*[—–-]\s*/, '')
        .replace(/\s*(?:\(`[^`]+`\)|（`[^`]+`）)\s*$/, '')
        .trim();
      continue;
    }
    const h2 = /^##\s+(.+)$/.exec(line);
    if (h2) {
      current = { heading: h2[1].replace(/^\d+\.\s*/, '').trim(), blocks: [] };
      sections.push(current);
      continue;
    }
    if (!current) continue;
    const trimmed = line.trim();
    if (!trimmed) continue;
    const li = /^[-*]\s+(.+)$/.exec(trimmed);
    if (li) {
      const last = current.blocks[current.blocks.length - 1];
      if (last && last.type === 'ul') last.items.push(li[1]);
      else current.blocks.push({ type: 'ul', items: [li[1]] });
    } else {
      current.blocks.push({ type: 'p', text: trimmed });
    }
  }
  if (inFence && current && fenceBuf.length) {
    current.blocks.push({ type: 'code', text: fenceBuf.join('\n') });
  }
  return { title, slug, sections };
}

function renderBlocks(blocks, lang) {
  return blocks.map((b) => {
    if (b.type === 'ul') {
      return `<ul class="spec-list">${b.items.map((it) => `<li>${inlineMd(it)}</li>`).join('')}</ul>`;
    }
    if (b.type === 'code') {
      const btnLabel = lang === 'ja' ? 'プロンプトをコピー' : 'Copy Prompt';
      return `<div class="code-box">
        <div class="code-box__bar">
          <span class="code-box__tag">PROMPT SKELETON</span>
          <button type="button" class="copy-btn" data-copy-code>${esc(btnLabel)}</button>
        </div>
        <pre><code>${esc(b.text)}</code></pre>
      </div>`;
    }
    return `<p class="spec-p">${inlineMd(b.text)}</p>`;
  }).join('\n');
}

function extractFirstCodeBlock(parsed) {
  for (const sec of parsed.sections) {
    for (const b of sec.blocks) {
      if (b.type === 'code' && b.text.trim()) return b.text.trim();
    }
  }
  return '';
}

function extractSummaryBullet(parsed) {
  const sec = parsed.sections[0];
  if (!sec) return '';
  for (const b of sec.blocks) {
    if (b.type === 'ul' && b.items.length) {
      return b.items[0]
        .replace(/^\*\*(?:本質|What it is)\*\*:\s*/i, '')
        .replace(/`[^`]+`/g, (m) => m.slice(1, -1))
        .replace(/\*\*([^*]+)\*\*/g, '$1');
    }
  }
  return '';
}

const SHARED_CSS = `
:root {
  --bg: #0B0D10;
  --surface: #12151A;
  --surface-2: #171B22;
  --surface-3: #1D222B;
  --line: #232832;
  --line-strong: #323946;
  --ink: #F2F4F8;
  --ink-2: #B6BECB;
  --muted: #7C8594;
  --cyan: #38BDF8;
  --cyan-dim: rgba(56, 189, 248, 0.12);
  --amber: #F59E0B;
  --amber-dim: rgba(245, 158, 11, 0.12);
  --emerald: #34D399;
  --emerald-dim: rgba(52, 211, 153, 0.12);
  --sans: "Inter", "Hiragino Sans", "Noto Sans JP", -apple-system, BlinkMacSystemFont, sans-serif;
  --mono: ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
}
*, *::before, *::after { box-sizing: border-box; }
html { background: var(--bg); color: var(--ink); color-scheme: dark; }
body { margin: 0; font: 400 14px/1.65 var(--sans); background: var(--bg); color: var(--ink); -webkit-font-smoothing: antialiased; }
a { color: inherit; text-decoration: none; }
h1, h2, h3, h4, p, ul, ol, figure, pre, dl, dd { margin: 0; padding: 0; }
ul, ol { list-style: none; }
button { font: inherit; color: inherit; cursor: pointer; }
code, pre { font-family: var(--mono); }

html[data-lang="ja"] [data-i18n-en] { display: none !important; }
html[data-lang="en"] [data-i18n-ja] { display: none !important; }

.wrap { width: min(1380px, calc(100% - 40px)); margin-inline: auto; }

.topbar {
  position: sticky; top: 0; z-index: 40;
  background: rgba(11, 13, 16, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}
.topbar__inner {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 12px; min-height: 56px; padding: 8px 0;
}
.brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 600; font-size: 14px; letter-spacing: 0.01em; }
.brand__mark {
  display: inline-grid; place-items: center; width: 24px; height: 24px;
  border: 1px solid var(--line-strong); border-radius: 5px; background: var(--surface-2);
  font: 600 11px/1 var(--mono); color: var(--cyan);
}
.brand__sub { color: var(--muted); font-weight: 400; font-size: 12.5px; padding-left: 10px; border-left: 1px solid var(--line); }
.nav-links { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.nav-link {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 6px 10px; border: 1px solid var(--line); border-radius: 6px;
  background: var(--surface); color: var(--ink-2); font-size: 12.5px;
}
.nav-link:hover { border-color: var(--line-strong); color: var(--ink); background: var(--surface-2); }
.lang-switch {
  display: inline-flex; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; background: var(--surface);
}
.lang-switch button {
  border: 0; background: transparent; color: var(--muted); padding: 6px 10px; font-size: 12px; font-weight: 600;
}
.lang-switch button[aria-pressed="true"] { background: var(--surface-3); color: var(--ink); }

.hero-head {
  padding: 36px 0 26px; border-bottom: 1px solid var(--line);
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 24px; align-items: end;
}
.eyebrow {
  display: inline-flex; align-items: center; gap: 8px;
  font: 600 11.5px/1.2 var(--mono); color: var(--cyan); letter-spacing: 0.04em; text-transform: uppercase;
  margin-bottom: 10px;
}
.hero-head h1 { font-size: clamp(22px, 2.4vw, 30px); font-weight: 600; line-height: 1.28; letter-spacing: -0.015em; }
.hero-head__lead { margin-top: 10px; color: var(--ink-2); font-size: 14px; line-height: 1.7; max-width: 82ch; }
.hero-cta { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.btn-gate {
  display: inline-flex; align-items: center; gap: 10px;
  padding: 11px 16px; border-radius: 7px;
  background: #E8EEF5; color: #0B0D10; border: 1px solid #FFFFFF;
  font-weight: 600; font-size: 13.5px; white-space: nowrap;
}
.btn-gate:hover { background: #FFFFFF; }
.btn-gate code {
  font: 600 11px/1 var(--mono); padding: 3px 6px; border-radius: 4px;
  background: #0B0D10; color: var(--emerald);
}
.gate-note { font-size: 12px; color: var(--muted); font-family: var(--mono); }

.filter-bar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 10px; padding: 16px 0; border-bottom: 1px solid var(--line);
}
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip {
  padding: 6px 12px; border-radius: 6px; border: 1px solid var(--line);
  background: var(--surface); color: var(--ink-2); font-size: 12.5px; font-weight: 500;
}
.chip:hover { border-color: var(--line-strong); color: var(--ink); }
.chip[aria-pressed="true"] {
  border-color: var(--cyan); background: var(--cyan-dim); color: var(--ink);
}
.motion-toggle {
  padding: 6px 11px; border-radius: 6px; border: 1px solid var(--line);
  background: var(--surface); color: var(--ink-2); font-size: 12px; font-family: var(--mono);
}
.motion-toggle[aria-pressed="true"] { border-color: var(--emerald); color: var(--emerald); background: var(--emerald-dim); }

.tier-section { padding: 28px 0 12px; }
.tier-section[hidden] { display: none !important; }
.tier-head {
  display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between;
  gap: 10px; margin-bottom: 16px; padding-bottom: 10px; border-bottom: 1px solid var(--line);
}
.tier-head h2 { font-size: 16px; font-weight: 600; display: inline-flex; align-items: center; gap: 10px; }
.tier-tag {
  font: 600 11px/1 var(--mono); padding: 4px 7px; border-radius: 4px;
  border: 1px solid var(--line-strong); background: var(--surface-2); color: var(--cyan);
}
.tier-tag--b { color: var(--amber); }
.tier-head p { color: var(--muted); font-size: 13px; }

.cards {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 16px;
}
.style-card {
  display: flex; flex-direction: column;
  background: var(--surface); border: 1px solid var(--line); border-radius: 8px;
  overflow: hidden; transition: border-color 140ms ease;
}
.style-card[hidden] { display: none !important; }
.style-card:hover, .style-card:focus-within { border-color: var(--line-strong); }
.card-stage {
  position: relative; aspect-ratio: 16 / 9; width: 100%; background: #060709;
  border-bottom: 1px solid var(--line); overflow: hidden;
}
.card-stage video, .card-stage img {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.card-badges {
  position: absolute; top: 10px; left: 10px; right: 10px;
  display: flex; align-items: center; justify-content: space-between; gap: 8px; pointer-events: none;
}
.id-pill {
  font: 700 12px/1 var(--mono); padding: 5px 8px; border-radius: 4px;
  background: rgba(11, 13, 16, 0.88); color: #FFFFFF; border: 1px solid rgba(255, 255, 255, 0.18);
}
.asset-pill {
  font: 600 10.5px/1 var(--mono); padding: 5px 8px; border-radius: 4px; letter-spacing: 0.03em;
  background: rgba(11, 13, 16, 0.88); border: 1px solid var(--line-strong);
}
.asset-pill--mp4 { color: var(--cyan); border-color: rgba(56, 189, 248, 0.45); }
.asset-pill--recipe { color: var(--amber); border-color: rgba(245, 158, 11, 0.4); }
.card-play {
  position: absolute; bottom: 10px; right: 10px;
  padding: 4px 9px; border-radius: 4px; border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(11, 13, 16, 0.84); color: var(--ink); font: 600 11px/1.2 var(--mono);
}
.card-play:hover { border-color: var(--cyan); color: var(--cyan); }
.card-body {
  padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px; flex: 1;
}
.card-slug { font: 500 11.5px/1.3 var(--mono); color: var(--muted); }
.card-title { font-size: 15px; font-weight: 600; line-height: 1.4; color: var(--ink); }
.card-desc {
  font-size: 13px; color: var(--ink-2); line-height: 1.58;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.card-meta {
  margin-top: auto; padding-top: 10px; border-top: 1px solid var(--line);
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
  font: 500 11.5px/1.3 var(--mono); color: var(--muted);
}
.card-meta__route { color: var(--ink-2); }
.card-open { color: var(--cyan); font-weight: 600; }

/* Detail page */
.subbar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--line); font-size: 13px;
}
.crumb { display: inline-flex; align-items: center; gap: 8px; color: var(--ink-2); }
.crumb a:hover { color: var(--ink); text-decoration: underline; }
.pager { display: inline-flex; align-items: center; gap: 8px; }

.detail-head { padding: 24px 0 18px; display: grid; gap: 8px; }
.detail-head__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font: 600 12px/1 var(--mono); }
.detail-head h1 { font-size: clamp(20px, 2.2vw, 28px); font-weight: 600; line-height: 1.3; }
.detail-guard {
  margin-top: 4px; padding: 10px 14px; border-left: 2px solid var(--cyan);
  background: var(--surface); border-top: 1px solid var(--line); border-right: 1px solid var(--line); border-bottom: 1px solid var(--line);
  border-radius: 0 6px 6px 0; color: var(--ink-2); font-size: 13px;
}

.stage-panel {
  background: var(--surface); border: 1px solid var(--line); border-radius: 8px; overflow: hidden;
}
.cinema-frame {
  position: relative; aspect-ratio: 16 / 9; width: 100%; background: #050608; overflow: hidden;
}
.cinema-frame video, .cinema-frame img {
  width: 100%; height: 100%; object-fit: cover; display: block;
}
.hud-overlay {
  position: absolute; inset: 0; pointer-events: none;
  display: flex; flex-direction: column; justify-content: space-between; padding: 18px;
  background: linear-gradient(180deg, rgba(11,13,16,0.52) 0%, rgba(11,13,16,0) 26%, rgba(11,13,16,0) 72%, rgba(11,13,16,0.68) 100%);
}
.hud-overlay[hidden] { display: none !important; }
.hud-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; font: 600 11.5px/1.3 var(--mono); }
.hud-chip {
  padding: 5px 9px; border-radius: 4px; background: rgba(11, 13, 16, 0.86);
  border: 1px solid var(--line-strong); color: var(--ink);
}
.hud-crosshair {
  position: absolute; top: 50%; left: 50%; width: 140px; height: 140px;
  transform: translate(-50%, -50%); border: 1px dashed rgba(56, 189, 248, 0.55); border-radius: 50%;
}
.s07-logo-layer {
  position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none;
  opacity: 0; transition: opacity 420ms ease, filter 420ms ease;
}
.s07-logo-layer.is-visible { opacity: 1; filter: blur(0px); }
.s07-logo-box {
  padding: 14px 26px; border: 1px solid rgba(226, 232, 240, 0.36);
  background: rgba(8, 12, 18, 0.52); backdrop-filter: blur(4px);
  font: 600 22px/1 var(--mono); letter-spacing: 0.28em; color: #F8FAFC;
}
.transport {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 10px; padding: 11px 14px; border-top: 1px solid var(--line); background: var(--surface-2);
}
.transport__left, .transport__right { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.t-btn {
  padding: 6px 11px; border-radius: 5px; border: 1px solid var(--line-strong);
  background: var(--surface); color: var(--ink); font: 600 12px/1.2 var(--mono);
}
.t-btn:hover { border-color: var(--cyan); }
.t-btn[aria-pressed="true"] { border-color: var(--cyan); background: var(--cyan-dim); color: var(--cyan); }
.t-time { font: 500 12px/1 var(--mono); color: var(--ink-2); min-width: 104px; }
.t-scrub { width: 200px; accent-color: var(--cyan); }

.detail-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; padding: 20px 0;
}
.spec-card {
  background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 18px;
  display: flex; flex-direction: column; gap: 12px;
}
.spec-card--wide { grid-column: 1 / -1; }
.spec-card h2 {
  font-size: 14.5px; font-weight: 600; color: var(--ink);
  padding-bottom: 8px; border-bottom: 1px solid var(--line);
}
.spec-list { display: grid; gap: 8px; color: var(--ink-2); font-size: 13.5px; }
.spec-list li { position: relative; padding-left: 14px; }
.spec-list li::before {
  content: ""; position: absolute; left: 0; top: 9px; width: 5px; height: 5px;
  border-radius: 50%; background: var(--cyan);
}
.spec-list strong { color: var(--ink); font-weight: 600; }
.spec-list code, .spec-p code {
  font-size: 12px; padding: 1px 5px; border-radius: 4px;
  background: var(--surface-3); border: 1px solid var(--line); color: #E2E8F0;
}
.spec-p { color: var(--ink-2); font-size: 13.5px; }

.code-box { border: 1px solid var(--line-strong); border-radius: 6px; overflow: hidden; background: #090B0E; }
.code-box__bar {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 7px 12px; background: var(--surface-2); border-bottom: 1px solid var(--line);
}
.code-box__tag { font: 600 11px/1 var(--mono); color: var(--muted); letter-spacing: 0.05em; }
.copy-btn {
  padding: 4px 10px; border-radius: 4px; border: 1px solid var(--line-strong);
  background: var(--surface); color: var(--ink); font: 600 11.5px/1.2 var(--mono);
}
.copy-btn:hover { border-color: var(--cyan); color: var(--cyan); }
.code-box pre {
  padding: 14px; overflow-x: auto; white-space: pre-wrap; word-break: break-word;
  font: 400 12.5px/1.65 var(--mono); color: #D8DEE9;
}

.proof-grid {
  display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 16px;
}
.proof-fig {
  background: #080A0D; border: 1px solid var(--line); border-radius: 6px; overflow: hidden;
  display: flex; flex-direction: column;
}
.proof-fig img { width: 100%; height: auto; display: block; }
.proof-fig figcaption {
  padding: 9px 12px; border-top: 1px solid var(--line); background: var(--surface-2);
  font: 500 12px/1.4 var(--mono); color: var(--ink-2);
}

.footer {
  margin-top: 36px; padding: 22px 0 36px; border-top: 1px solid var(--line);
  color: var(--muted); font-size: 12.5px;
  display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px;
}
.footer a { color: var(--ink-2); text-decoration: underline; text-underline-offset: 3px; }

@media (max-width: 900px) {
  .hero-head { grid-template-columns: 1fr; align-items: start; }
  .hero-cta { align-items: flex-start; }
  .cards { grid-template-columns: 1fr; }
  .detail-grid, .proof-grid { grid-template-columns: 1fr; }
}
`;

const LANG_BOOT_SCRIPT = `<script>
(function(){
  try {
    var q = new URLSearchParams(location.search).get('lang');
    var saved = localStorage.getItem('vh_lang');
    var lang = (q === 'en' || q === 'ja') ? q : ((saved === 'en' || saved === 'ja') ? saved : 'ja');
    document.documentElement.setAttribute('data-lang', lang);
  } catch (_) {
    document.documentElement.setAttribute('data-lang', 'ja');
  }
})();
</script>`;

const CLIENT_LANG_SCRIPT = `
function initLangSwitch() {
  const html = document.documentElement;
  const btns = document.querySelectorAll('[data-set-lang]');
  function apply(lang) {
    html.setAttribute('data-lang', lang);
    try { localStorage.setItem('vh_lang', lang); } catch (_) {}
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === lang)));
  }
  apply(html.getAttribute('data-lang') || 'ja');
  btns.forEach((b) => b.addEventListener('click', () => apply(b.dataset.setLang)));
}
initLangSwitch();
`;

function renderTopbar({ prefix = '.' }) {
  return `<header class="topbar">
  <div class="wrap topbar__inner">
    <a class="brand" href="${prefix}/index.html">
      <span class="brand__mark">VH</span>
      <span>video-humanizer</span>
      <span class="brand__sub" data-i18n-ja>2層14型のWeb映像カタログ</span>
      <span class="brand__sub" data-i18n-en>Two-Tier Web Cinema &amp; Living-Still Catalog</span>
    </a>
    <div class="nav-links">
      <a class="nav-link" href="${prefix}/storyboard/index.html">
        <span data-i18n-ja>動く絵コンテ（Pass 1）</span>
        <span data-i18n-en>Moving Storyboard (Pass 1)</span>
      </a>
      <a class="nav-link" href="https://anyoneanderson.github.io/landing-humanizer/" target="_blank" rel="noopener">landing-humanizer</a>
      <a class="nav-link" href="https://anyoneanderson.github.io/dashboard-humanizer/" target="_blank" rel="noopener">dashboard-humanizer</a>
      <a class="nav-link" href="https://github.com/anyoneanderson/video-humanizer" target="_blank" rel="noopener">GitHub</a>
      <div class="lang-switch" role="group" aria-label="Language">
        <button type="button" data-set-lang="ja" aria-pressed="true">日本語</button>
        <button type="button" data-set-lang="en" aria-pressed="false">English</button>
      </div>
    </div>
  </div>
</header>`;
}

function renderStyleCard(item) {
  const isTierA = item.tierGroup === 'tier-a';
  const isPureLoop = PURE_LOOP_IDS.has(item.id);
  const badgeText = item.hasMp4
    ? (item.hasPoolMp4 ? 'PLAYABLE MP4 x2' : 'PLAYABLE MP4')
    : 'STORYBOARD + PROMPT';
  const badgeClass = item.hasMp4 ? 'asset-pill--mp4' : 'asset-pill--recipe';

  const mediaHtml = item.hasMp4
    ? `<video muted loop playsinline preload="metadata" poster="./styles/${item.id}/poster.jpg" src="./styles/${item.id}/demo.mp4"></video>
       <button type="button" class="card-play" data-card-play aria-label="Play ${item.id}">PLAY</button>`
    : `<img src="./styles/${item.id}/poster.jpg" alt="${esc(item.id)} ${esc(item.en.title)}" loading="lazy">`;

  return `<article class="style-card"
    data-style-id="${item.id}"
    data-tier="${isTierA ? 'tier-a' : 'tier-b'}"
    data-mp4="${item.hasMp4 ? '1' : '0'}"
    data-loop="${isPureLoop ? '1' : '0'}"
    data-oneshot="${isPureLoop ? '0' : '1'}">
    <div class="card-stage">
      <a href="./styles/${item.id}/index.html" aria-label="${esc(item.id)} detail">
        ${mediaHtml}
      </a>
      <div class="card-badges">
        <span class="id-pill">${esc(item.id)}</span>
        <span class="asset-pill ${badgeClass}">${esc(badgeText)}</span>
      </div>
    </div>
    <a class="card-body" href="./styles/${item.id}/index.html">
      <div class="card-slug">${esc(item.slug)} · ${esc(isTierA ? 'Tier A Hero' : 'Tier B Lower')}</div>
      <h3 class="card-title" data-i18n-ja>${esc(item.ja.title)}</h3>
      <h3 class="card-title" data-i18n-en>${esc(item.en.title)}</h3>
      <p class="card-desc" data-i18n-ja>${esc(item.ja.summary)}</p>
      <p class="card-desc" data-i18n-en>${esc(item.en.summary)}</p>
      <div class="card-meta">
        <span class="card-meta__route" data-i18n-ja>${esc(item.badge.ja)}</span>
        <span class="card-meta__route" data-i18n-en>${esc(item.badge.en)}</span>
        <span class="card-open" data-i18n-ja>仕様を開く</span>
        <span class="card-open" data-i18n-en>Inspect</span>
      </div>
    </a>
  </article>`;
}

function buildIndexHtml(items) {
  const tierA = items.filter((x) => x.tierGroup === 'tier-a');
  const tierB = items.filter((x) => x.tierGroup === 'tier-b');

  return `<!doctype html>
<html lang="ja" data-lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>video-humanizer — Two-Tier Web Cinema &amp; Living-Still Catalog (S01–S14)</title>
  <link rel="icon" href="data:,">
  ${LANG_BOOT_SCRIPT}
  <style>${SHARED_CSS}</style>
</head>
<body>
  ${renderTopbar({ prefix: '.' })}
  <main class="wrap">
    <section class="hero-head">
      <div>
        <div class="eyebrow">S01–S14 · TWO-TIER MOTION ARCHITECTURE · FAIL 0 MEDIA CHECK</div>
        <h1 data-i18n-ja>ヒーロー主役映像 10 型と、下層「静中動」4 型を分離した Web 映像カタログ</h1>
        <h1 data-i18n-en>10 Hero Cinema Conceits &amp; 4 Lower-Section 80/20 Living Stills Without AI Motion Slop</h1>
        <p class="hero-head__lead" data-i18n-ja>第一印象を担うヒーロー（Tier A）には単一軸カメラと開始・終端キーフレーム固定の仕掛けを与え、下層セクション（Tier B）は三脚固定で画面の 80〜90% を静止させます。有料の Kling / Veo 生成を回す前に、Pass 1 の <code>&lt;canvas&gt;</code> 動く絵コンテで軌道・静止域・HTML ロゴ結晶化タイミングを 0 クレジットで合意します。</p>
        <p class="hero-head__lead" data-i18n-en>Separate bold single-axis Hero Cinema conceits (Tier A, bookended with <code>first_image</code> + <code>tail_image</code> and crisp HTML/SVG logo crystallization) from locked-tripod Lower-Section Living Stills (Tier B, 80–90% motionless). Approve motion vectors and frozen zones in Pass 1 at zero video credits before calling Kling or Veo.</p>
      </div>
      <div class="hero-cta">
        <a class="btn-gate" href="./storyboard/index.html">
          <span data-i18n-ja>動く絵コンテ（Pass 1・0 クレジット）を触る</span>
          <span data-i18n-en>Try Moving Storyboard (Pass 1 · 0 Credits)</span>
          <code>0 CREDITS</code>
        </a>
        <span class="gate-note" data-i18n-ja>S07 / S10 / S14 / S01 の 60fps &lt;canvas&gt; アニマティクス実演</span>
        <span class="gate-note" data-i18n-en>Interactive 60fps &lt;canvas&gt; animatic with S07, S10, S14 &amp; S01</span>
      </div>
    </section>

    <div class="filter-bar">
      <div class="chips" role="toolbar" aria-label="Filter styles">
        <button type="button" class="chip" data-filter="all" aria-pressed="true">
          <span data-i18n-ja>すべて (14)</span><span data-i18n-en>All (14)</span>
        </button>
        <button type="button" class="chip" data-filter="tier-a" aria-pressed="false">
          <span data-i18n-ja>Tier A: ヒーロー映像 (10)</span><span data-i18n-en>Tier A: Hero Cinema (10)</span>
        </button>
        <button type="button" class="chip" data-filter="tier-b" aria-pressed="false">
          <span data-i18n-ja>Tier B: 下層・静中動 (4)</span><span data-i18n-en>Tier B: Lower Living Stills (4)</span>
        </button>
        <button type="button" class="chip" data-filter="mp4" aria-pressed="false">
          <span data-i18n-ja>実動画 MP4 同梱 (7)</span><span data-i18n-en>Bundled MP4 (7)</span>
        </button>
        <button type="button" class="chip" data-filter="loop" aria-pressed="false">
          <span data-i18n-ja>ループ再生 (5)</span><span data-i18n-en>Seamless Loop (5)</span>
        </button>
        <button type="button" class="chip" data-filter="oneshot" aria-pressed="false">
          <span data-i18n-ja>ワンショット終端静止 (9)</span><span data-i18n-en>One-Shot / Transition (9)</span>
        </button>
      </div>
      <button type="button" class="motion-toggle" id="autoplay-all" aria-pressed="false">
        <span data-i18n-ja>同梱 MP4 を一括プレビュー</span>
        <span data-i18n-en>Preview All Bundled MP4s</span>
      </button>
    </div>

    <section class="tier-section" id="section-tier-a">
      <div class="tier-head">
        <h2>
          <span class="tier-tag">TIER A · 10 STYLES</span>
          <span data-i18n-ja>ヒーロー主役級シネマ演出（S07, S08, S02, S04, S09–S14）</span>
          <span data-i18n-en>Hero Cinema Conceits (S07, S08, S02, S04, S09–S14)</span>
        </h2>
        <p data-i18n-ja>単一軸カメラ移動、開始画と終端画のペア固定、文字焼き込みなしの HTML ロゴ・見出し同期</p>
        <p data-i18n-en>Controlled single-axis camera grammar, bookended start/tail keyframes, and unburned HTML typography</p>
      </div>
      <div class="cards">
        ${tierA.map(renderStyleCard).join('\n')}
      </div>
    </section>

    <section class="tier-section" id="section-tier-b">
      <div class="tier-head">
        <h2>
          <span class="tier-tag tier-tag--b">TIER B · 4 STYLES</span>
          <span data-i18n-ja>下層インライン「静中動」・スリット窓背面（S01, S03, S06, S05）</span>
          <span data-i18n-en>Lower-Section 80/20 Living Stills &amp; Slit Planes (S01, S03, S06, S05)</span>
        </h2>
        <p data-i18n-ja>三脚完全固定（カメラ移動 0%）、操作 UI や暗幕スクリムを排した静かな写真枠置換</p>
        <p data-i18n-en>0% camera movement, borderless photograph replacement with zero video controls or dark scrims</p>
      </div>
      <div class="cards">
        ${tierB.map(renderStyleCard).join('\n')}
      </div>
    </section>

    <footer class="footer">
      <div>
        <span data-i18n-ja>video-humanizer · MIT License · Node.js 標準モジュールのみで構築</span>
        <span data-i18n-en>video-humanizer · MIT License · Built with zero-dependency Node.js scripts</span>
      </div>
      <div>
        <a href="./storyboard/index.html">Pass-1 Moving Storyboard</a> ·
        <a href="https://github.com/anyoneanderson/video-humanizer" target="_blank" rel="noopener">anyoneanderson/video-humanizer</a>
      </div>
    </footer>
  </main>

  <script>
  (() => {
    'use strict';
    ${CLIENT_LANG_SCRIPT}

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = Array.from(document.querySelectorAll('.style-card'));
    const chips = Array.from(document.querySelectorAll('[data-filter]'));
    const secA = document.getElementById('section-tier-a');
    const secB = document.getElementById('section-tier-b');

    function applyFilter(key) {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === key)));
      let visA = 0, visB = 0;
      for (const card of cards) {
        let show = true;
        if (key === 'tier-a') show = card.dataset.tier === 'tier-a';
        else if (key === 'tier-b') show = card.dataset.tier === 'tier-b';
        else if (key === 'mp4') show = card.dataset.mp4 === '1';
        else if (key === 'loop') show = card.dataset.loop === '1';
        else if (key === 'oneshot') show = card.dataset.oneshot === '1';
        card.hidden = !show;
        if (!show) {
          const v = card.querySelector('video');
          if (v) v.pause();
        } else if (card.dataset.tier === 'tier-a') visA++;
        else visB++;
      }
      secA.hidden = visA === 0;
      secB.hidden = visB === 0;
    }
    chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter)));

    let allPlaying = false;
    const allBtn = document.getElementById('autoplay-all');

    for (const card of cards) {
      const video = card.querySelector('video');
      const btn = card.querySelector('[data-card-play]');
      if (!video || !btn) continue;
      const setPlay = (play) => {
        if (play) {
          video.play().catch(() => {});
          btn.textContent = 'PAUSE';
        } else {
          video.pause();
          btn.textContent = 'PLAY';
        }
      };
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        setPlay(video.paused);
      });
      card.addEventListener('mouseenter', () => { if (!reduceMotion && !allPlaying) setPlay(true); });
      card.addEventListener('mouseleave', () => { if (!reduceMotion && !allPlaying) setPlay(false); });
      card.addEventListener('focusin', () => { if (!reduceMotion && !allPlaying) setPlay(true); });
      card.addEventListener('focusout', () => { if (!reduceMotion && !allPlaying) setPlay(false); });
    }

    allBtn.addEventListener('click', () => {
      allPlaying = !allPlaying;
      allBtn.setAttribute('aria-pressed', String(allPlaying));
      for (const card of cards) {
        if (card.hidden) continue;
        const v = card.querySelector('video');
        const b = card.querySelector('[data-card-play]');
        if (!v || !b) continue;
        if (allPlaying) { v.play().catch(() => {}); b.textContent = 'PAUSE'; }
        else { v.pause(); b.textContent = 'PLAY'; }
      }
    });
  })();
  </script>
</body>
</html>
`;
}

function buildDetailHtml(item, prevItem, nextItem) {
  const isTierA = item.tierGroup === 'tier-a';
  const loopAttr = item.meta.loop ? ' loop' : '';
  const autoplayAttr = item.hasMp4 ? ' autoplay' : '';

  const stageInner = item.hasMp4
    ? `<video id="detail-video" muted${loopAttr}${autoplayAttr} playsinline preload="metadata" poster="./poster.jpg" src="./demo.mp4"></video>
       ${item.id === 'S07' ? `<div class="s07-logo-layer" id="s07-logo-layer"><div class="s07-logo-box">ORBITAL&nbsp;FORGE</div></div>` : ''}`
    : `<img src="./poster.jpg" alt="${esc(item.id)} ${esc(item.en.title)}">
       <div class="hud-overlay" id="hud-overlay">
         <div class="hud-row">
           <span class="hud-chip">${esc(item.id)} · ${esc(item.meta.mode.toUpperCase())}</span>
           <span class="hud-chip">${esc(item.badge.en)}</span>
         </div>
         <div class="hud-crosshair"></div>
         <div class="hud-row">
           <span class="hud-chip" data-i18n-ja>${esc(item.meta.splitJa)}</span>
           <span class="hud-chip" data-i18n-en>${esc(item.meta.splitEn)}</span>
           <span class="hud-chip">KEYFRAME PLATE · 16:9</span>
         </div>
       </div>`;

  const transportBar = item.hasMp4
    ? `<div class="transport">
        <div class="transport__left">
          <button type="button" class="t-btn" id="v-play">PAUSE</button>
          <button type="button" class="t-btn" id="v-replay">REPLAY 0.0s</button>
          <span class="t-time" id="v-time">0.00s / --</span>
          <input type="range" class="t-scrub" id="v-scrub" min="0" max="1000" value="0" aria-label="Scrub video">
        </div>
        <div class="transport__right">
          ${item.hasPoolMp4 ? `
            <button type="button" class="t-btn" data-src="./demo.mp4" aria-pressed="true">
              <span data-i18n-ja>標本 A: 開いた建築冊子の海面</span><span data-i18n-en>Specimen A: Sea in Book</span>
            </button>
            <button type="button" class="t-btn" data-src="./demo-pool.mp4" aria-pressed="false">
              <span data-i18n-ja>標本 B: 玄武岩パビリオンの水盤</span><span data-i18n-en>Specimen B: Basalt Pool</span>
            </button>` : ''}
          ${item.id === 'S07' ? `
            <button type="button" class="t-btn" id="toggle-s07-logo" aria-pressed="true">
              <span data-i18n-ja>HTML ロゴ結晶化同期 (2.95s)</span><span data-i18n-en>HTML Logo Crystallization (2.95s)</span>
            </button>` : ''}
        </div>
      </div>`
    : `<div class="transport">
        <div class="transport__left">
          <button type="button" class="t-btn" id="toggle-hud" aria-pressed="true">
            <span data-i18n-ja>カメラ光学軸・キーフレーム枠ガイド</span>
            <span data-i18n-en>Camera Axis &amp; Keyframe HUD</span>
          </button>
          <span class="t-time">${esc(item.badge.en)}</span>
        </div>
        <div class="transport__right">
          <a class="t-btn" href="../../storyboard/index.html">
            <span data-i18n-ja>Pass 1 動く絵コンテで動きを確認</span>
            <span data-i18n-en>Preview Motion in Pass-1 Storyboard</span>
          </a>
        </div>
      </div>`;

  const maxSecs = Math.max(item.ja.sections.length, item.en.sections.length);
  const sectionCards = [];
  for (let i = 0; i < maxSecs; i++) {
    const sJa = item.ja.sections[i];
    const sEn = item.en.sections[i];
    const hasCode = (sJa && sJa.blocks.some((b) => b.type === 'code')) || (sEn && sEn.blocks.some((b) => b.type === 'code'));
    sectionCards.push(`<section class="spec-card${hasCode ? ' spec-card--wide' : ''}">
      ${sJa ? `<div data-i18n-ja><h2>${esc(`${i + 1}. ${sJa.heading}`)}</h2><div style="margin-top:12px;display:grid;gap:10px">${renderBlocks(sJa.blocks, 'ja')}</div></div>` : ''}
      ${sEn ? `<div data-i18n-en><h2>${esc(`${i + 1}. ${sEn.heading}`)}</h2><div style="margin-top:12px;display:grid;gap:10px">${renderBlocks(sEn.blocks, 'en')}</div></div>` : ''}
    </section>`);
  }

  const proofHtml = (item.hasContactSheet || item.hasSeamCheck)
    ? `<section class="spec-card spec-card--wide">
        <h2 data-i18n-ja>フレーム検品シート（build-contact-sheet.mjs 実出力）</h2>
        <h2 data-i18n-en>12-Frame Progression &amp; Seam Verification (build-contact-sheet.mjs)</h2>
        <div class="proof-grid">
          ${item.hasContactSheet ? `<figure class="proof-fig">
            <img src="./contact-sheet.png" alt="${esc(item.id)} 12-frame contact sheet" loading="lazy">
            <figcaption data-i18n-ja>${esc(item.id)}/contact-sheet.png — 全尺を 4×3（12 コマ）に等間隔展開した軌道・破綻検品シート</figcaption>
            <figcaption data-i18n-en>${esc(item.id)}/contact-sheet.png — 4x3 12-frame progression extracted via ffmpeg for trajectory &amp; artifact inspection</figcaption>
          </figure>` : ''}
          ${item.hasSeamCheck ? `<figure class="proof-fig">
            <img src="./seam-check.png" alt="${esc(item.id)} seam check" loading="lazy">
            <figcaption data-i18n-ja>${esc(item.id)}/seam-check.png — 最終フレーム（左）と開始フレーム（右）の並列比較</figcaption>
            <figcaption data-i18n-en>${esc(item.id)}/seam-check.png — Side-by-side terminal frame (left) vs. opening frame (right) verification</figcaption>
          </figure>` : ''}
        </div>
      </section>`
    : '';

  return `<!doctype html>
<html lang="ja" data-lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(item.id)} — ${esc(item.en.title)} | video-humanizer</title>
  <link rel="icon" href="data:,">
  ${LANG_BOOT_SCRIPT}
  <style>${SHARED_CSS}</style>
</head>
<body>
  ${renderTopbar({ prefix: '../..' })}
  <main class="wrap">
    <nav class="subbar" aria-label="Breadcrumb">
      <div class="crumb">
        <a href="../../index.html" data-i18n-ja>← 全 14 スタイル一覧</a>
        <a href="../../index.html" data-i18n-en>← All 14 Styles</a>
        <span>/</span>
        <span>${esc(item.id)} · ${esc(item.slug)}</span>
      </div>
      <div class="pager">
        <a class="nav-link" href="../${prevItem.id}/index.html">← ${esc(prevItem.id)}</a>
        <a class="nav-link" href="../../storyboard/index.html">
          <span data-i18n-ja>動く絵コンテ（0 クレジット）</span>
          <span data-i18n-en>Pass-1 Storyboard</span>
        </a>
        <a class="nav-link" href="../${nextItem.id}/index.html">${esc(nextItem.id)} →</a>
      </div>
    </nav>

    <header class="detail-head">
      <div class="detail-head__meta">
        <span class="tier-tag${isTierA ? '' : ' tier-tag--b'}">${esc(isTierA ? 'TIER A · HERO CINEMA' : 'TIER B · LOWER LIVING STILL')}</span>
        <span class="asset-pill ${item.hasMp4 ? 'asset-pill--mp4' : 'asset-pill--recipe'}">${esc(item.hasMp4 ? (item.hasPoolMp4 ? 'BUNDLED MP4 x2' : 'BUNDLED DEMO.MP4') : '4-BEAT STORYBOARD + PROMPT')}</span>
        <span style="color:var(--ink-2)" data-i18n-ja>${esc(item.badge.ja)}</span>
        <span style="color:var(--ink-2)" data-i18n-en>${esc(item.badge.en)}</span>
      </div>
      <h1 data-i18n-ja>${esc(item.id)} — ${esc(item.ja.title)}</h1>
      <h1 data-i18n-en>${esc(item.id)} — ${esc(item.en.title)}</h1>
      <p class="detail-guard" data-i18n-ja>${esc(item.meta.guardJa)}</p>
      <p class="detail-guard" data-i18n-en>${esc(item.meta.guardEn)}</p>
    </header>

    <section class="stage-panel" aria-label="Cinema stage">
      <div class="cinema-frame">
        ${stageInner}
      </div>
      ${transportBar}
    </section>

    <div class="detail-grid">
      ${sectionCards.join('\n')}
      ${proofHtml}
    </div>

    <footer class="footer">
      <div>
        <a href="../../index.html" data-i18n-ja>← カタログ一覧へ戻る</a>
        <a href="../../index.html" data-i18n-en>← Back to Catalog Index</a>
      </div>
      <div>
        <span>${esc(item.id)} · ${esc(item.meta.folder)}</span>
      </div>
    </footer>
  </main>

  <script>
  (() => {
    'use strict';
    ${CLIENT_LANG_SCRIPT}

    for (const btn of document.querySelectorAll('[data-copy-code]')) {
      btn.addEventListener('click', async () => {
        const pre = btn.closest('.code-box')?.querySelector('code');
        if (!pre) return;
        const orig = btn.textContent;
        try { await navigator.clipboard.writeText(pre.textContent); } catch (_) {}
        btn.textContent = document.documentElement.getAttribute('data-lang') === 'ja' ? 'コピー完了' : 'Copied';
        setTimeout(() => { btn.textContent = orig; }, 1600);
      });
    }

    const hudBtn = document.getElementById('toggle-hud');
    const hud = document.getElementById('hud-overlay');
    if (hudBtn && hud) {
      hudBtn.addEventListener('click', () => {
        const on = hud.hidden;
        hud.hidden = !on;
        hudBtn.setAttribute('aria-pressed', String(on));
      });
    }

    const video = document.getElementById('detail-video');
    if (video) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const playBtn = document.getElementById('v-play');
      const replayBtn = document.getElementById('v-replay');
      const timeEl = document.getElementById('v-time');
      const scrub = document.getElementById('v-scrub');
      const logoLayer = document.getElementById('s07-logo-layer');
      const logoBtn = document.getElementById('toggle-s07-logo');
      let showLogo = true;

      if (reduceMotion) {
        video.pause();
        playBtn.textContent = 'PLAY';
      } else {
        video.play().then(() => { playBtn.textContent = 'PAUSE'; }).catch(() => { playBtn.textContent = 'PLAY'; });
      }

      function syncUi() {
        const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 5.0;
        const cur = video.currentTime || 0;
        timeEl.textContent = cur.toFixed(2) + 's / ' + dur.toFixed(2) + 's';
        scrub.value = String(Math.min(1000, Math.round((cur / dur) * 1000)));
        if (logoLayer) {
          const active = showLogo && cur >= 2.95;
          logoLayer.classList.toggle('is-visible', active);
        }
      }

      video.addEventListener('timeupdate', syncUi);
      video.addEventListener('loadedmetadata', syncUi);
      video.addEventListener('ended', () => { playBtn.textContent = 'PLAY'; syncUi(); });

      playBtn.addEventListener('click', () => {
        if (video.paused) {
          if (video.ended) video.currentTime = 0;
          video.play().catch(() => {});
          playBtn.textContent = 'PAUSE';
        } else {
          video.pause();
          playBtn.textContent = 'PLAY';
        }
      });
      replayBtn.addEventListener('click', () => {
        video.currentTime = 0;
        video.play().catch(() => {});
        playBtn.textContent = 'PAUSE';
      });
      scrub.addEventListener('input', () => {
        const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 5.0;
        video.currentTime = (Number(scrub.value) / 1000) * dur;
        syncUi();
      });

      if (logoBtn) {
        logoBtn.addEventListener('click', () => {
          showLogo = !showLogo;
          logoBtn.setAttribute('aria-pressed', String(showLogo));
          syncUi();
        });
      }

      const srcBtns = Array.from(document.querySelectorAll('[data-src]'));
      srcBtns.forEach((b) => b.addEventListener('click', () => {
        srcBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        video.src = b.dataset.src;
        video.currentTime = 0;
        video.play().then(() => { playBtn.textContent = 'PAUSE'; }).catch(() => { playBtn.textContent = 'PLAY'; });
      }));
    }
  })();
  </script>
</body>
</html>
`;
}

function buildCuratedStoryboard(outDir, byId) {
  const sbDir = join(outDir, 'storyboard');
  mkdirSync(sbDir, { recursive: true });

  // Write a crisp monochrome SVG brand mark so S07's Pass-1 HTML crystallization preview is razor-sharp.
  const brandSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 76" fill="none">
    <rect x="2" y="10" width="56" height="56" rx="6" stroke="#E2E8F0" stroke-width="2.5" fill="rgba(11,13,16,0.72)"/>
    <path d="M16 48 C26 24, 34 52, 44 28" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
    <circle cx="44" cy="28" r="3.5" fill="#F8FAFC"/>
    <text x="76" y="45" fill="#F8FAFC" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="23" font-weight="600" letter-spacing="7">ASTRAL FORGE</text>
  </svg>`;
  const logoPath = join(sbDir, 'brand-mark.svg');
  writeFileSync(logoPath, brandSvg);

  for (const id of ['S07', 'S10', 'S14', 'S01']) {
    const srcDir = join(STYLES_ROOT, STYLE_CATALOG[id].folder);
    copyFileSync(join(srcDir, 'poster.jpg'), join(sbDir, `${id.toLowerCase()}-keyframe.jpg`));
  }

  const plan = {
    lang: 'ja',
    title: 'Pass 1 動く絵コンテ合意ゲート（4カット実演・動画クレジット消費 0）',
    shots: [
      {
        id: 'hero-s07',
        slot: 'Hero Option A',
        styleId: 'S07',
        title: '双発旗艦の Z 字スイングバイ航跡と HTML 公式ロゴ結晶化',
        duration: 5.4,
        loop: false,
        startImage: './s07-keyframe.jpg',
        tailImage: './s07-keyframe.jpg',
        movingZone: { x: 0.14, y: 0.18, w: 0.72, h: 0.56, label: 'Z-ARC CONTRAIL & LOGO ZONE (22%)' },
        frozenLabel: 'LOCKED COSMIC HORIZON (78%)',
        overlay: {
          headline: 'ASTRAL FORGE',
          logoSrc: './brand-mark.svg',
          appearAt: 0.52,
        },
        beats: [
          { t: 0.0, label: '0.0s–1.4s バンク進入', note: '逆光の多層リング惑星を背に双発旗艦が Z 字旋回へ入る' },
          { t: 1.4, label: '1.4s–3.0s 航跡リボン描画', note: '深宇宙へ加速離脱し、中央の暗部に2条のプラズマ雲を残す' },
          { t: 3.0, label: '3.0s–5.4s HTML ロゴ凝結', note: '文字焼き込みゼロのまま SVG 公式ロゴが航跡交差点から結晶化' },
        ],
        prompt: byId.get('S07')?.en.prompt || '',
      },
      {
        id: 'hero-s10',
        slot: 'Hero Option B',
        styleId: 'S10',
        title: '前景スリット開口部を通り抜ける単一 Z 軸ポータルドリー',
        duration: 5.0,
        loop: false,
        startImage: './s10-keyframe.jpg',
        tailImage: './s07-keyframe.jpg',
        overlay: {
          headline: 'FROM BENCHMARK TO ORBIT',
          appearAt: 0.62,
        },
        beats: [
          { t: 0.0, label: '0.0s–1.7s 開口部へ直進', note: '中央配置した手前の開口枠へ 28mm レンズが一定速度で前進' },
          { t: 1.7, label: '1.7s–3.0s 境界通過', note: '前枠が浅い被写界深度で四隅へ抜け、奥の大空間が開ける' },
          { t: 3.1, label: '3.1s–5.0s 遠景定着・見出し', note: '減速して水平線を安定させ、HTML 見出しをフェード表示' },
        ],
        prompt: byId.get('S10')?.en.prompt || '',
      },
      {
        id: 'hero-s14',
        slot: 'Hero Option C',
        styleId: 'S14',
        title: '中心消失点（50%, 50%）を軸にした建築空間 90 度重力ロール',
        duration: 5.2,
        loop: false,
        startImage: './s14-keyframe.jpg',
        overlay: {
          headline: 'REFRAME THE AXIS',
          appearAt: 0.66,
        },
        beats: [
          { t: 0.0, label: '0.0s–1.2s 垂直回廊の確立', note: '消失点を画面正中央に固定した静謐な建築構図から開始' },
          { t: 1.2, label: '1.2s–4.0s 90度 Z軸ロール', note: '単一光軸で滑らかに回転し、垂直の壁面を新しい地平線へ転換' },
          { t: 4.0, label: '4.0s–5.2s 新地平ホールド', note: 'イーズアウトで完全停止し、余白に HTML 見出しを重ねる' },
        ],
        prompt: byId.get('S14')?.en.prompt || '',
      },
      {
        id: 'lower-s01',
        slot: 'Lower Section · V13',
        styleId: 'S01',
        title: '開いた建築冊子の海面写真だけが揺れる三脚固定「静中動」',
        duration: 5.0,
        loop: true,
        startImage: './s01-keyframe.jpg',
        movingZone: { x: 0.54, y: 0.50, w: 0.24, h: 0.34, label: 'MOVING ZONE: SEA IN PAGE (15%)' },
        frozenLabel: 'FROZEN TRIPOD ZONE: STONE & BOOK (85%)',
        beats: [
          { t: 0.0, label: '0.0s 三脚完全固定', note: '石台・装丁本・紙面の 85% を写真と同じく完全静止に保つ' },
          { t: 1.8, label: '1.8s 15% 水面微動', note: '左ページ写真内の海面リフレクションだけが自然光で揺らぐ' },
          { t: 3.6, label: '3.6s 位相一致ループ', note: '同一アンカー画（first = tail）へ減速回帰し継ぎ目を消す' },
        ],
        prompt: byId.get('S01')?.en.prompt || '',
      },
    ],
  };

  const outFile = join(sbDir, 'index.html');
  let html = buildVideoStoryboardHtml({
    plan,
    planPath: join(sbDir, 'video-plan.json'),
    outPath: outFile,
    copyRefs: true,
  });

  // Inject a compact studio breadcrumb bar linking back to ../index.html and optional URL query deep-linking (?shot=&scrub=&pause=1).
  const backNav = `<div id="catalog-back-bar" style="background:#0B0D10;border-bottom:1px solid #232832;padding:8px 0;font:500 12.5px/1.4 'Inter','Hiragino Sans','Noto Sans JP',sans-serif;color:#B6BECB">
    <div class="wrap" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
      <a href="../index.html" style="color:#38BDF8;text-decoration:none;font-weight:600">← video-humanizer 全 14 スタイル一覧へ戻る / Back to 14-Style Catalog</a>
      <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;color:#8A93A3">build-video-storyboard.mjs · Live GitHub Pages Demo</span>
    </div>
  </div>`;
  const deepLinkHook = `<script>
  (() => {
    const q = new URLSearchParams(location.search);
    if (q.get('pause') === '1') {
      const origRaf = window.requestAnimationFrame;
      let frames = 0;
      window.requestAnimationFrame = (cb) => (frames++ < 4 ? origRaf(cb) : 0);
    }
    window.addEventListener('load', () => {
      const shotIdx = q.has('shot') ? Number(q.get('shot')) : -1;
      if (shotIdx >= 0) {
        const tab = document.querySelector('[data-shot-tab="' + shotIdx + '"]');
        if (tab) tab.click();
      }
      if (q.get('pause') === '1') {
        const pb = document.getElementById('play-btn');
        if (pb && (pb.textContent === '一時停止' || pb.textContent === 'Pause')) pb.click();
        const rv = document.querySelector('#ref-media video');
        if (rv && rv.poster) {
          const im = document.createElement('img');
          im.src = rv.poster;
          im.alt = 'Reference frame';
          rv.replaceWith(im);
        }
      }
      if (q.has('scrub')) {
        const sc = document.getElementById('scrubber');
        if (sc) {
          sc.value = String(Math.max(0, Math.min(1000, Number(q.get('scrub')) || 0)));
          sc.dispatchEvent(new Event('input'));
        }
      }
    });
  })();
  </script>`;
  html = html.replace('<body>', `<body>\n${backNav}`).replace('</body>', `${deepLinkHook}\n</body>`);
  writeFileSync(outFile, html);
}

export function build() {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(join(OUT, 'styles'), { recursive: true });
  writeFileSync(join(OUT, '.nojekyll'), '');

  const byId = new Map();
  const items = [];

  for (const id of CATALOG_ORDER) {
    const meta = STYLE_CATALOG[id];
    if (!meta) throw new Error(`Missing ${id} in STYLE_CATALOG`);
    const srcDir = join(STYLES_ROOT, meta.folder);
    const dstDir = join(OUT, 'styles', id);
    mkdirSync(dstDir, { recursive: true });

    const jaMd = readFileSync(join(srcDir, 'STYLE.ja.md'), 'utf8');
    const enMd = readFileSync(join(srcDir, 'STYLE.md'), 'utf8');
    const ja = parseStyleMarkdown(jaMd);
    const en = parseStyleMarkdown(enMd);

    const assets = ['poster.jpg', 'demo.mp4', 'demo-pool.mp4', 'contact-sheet.png', 'seam-check.png'];
    const present = new Set();
    for (const file of assets) {
      const p = join(srcDir, file);
      if (existsSync(p)) {
        copyFileSync(p, join(dstDir, file));
        present.add(file);
      }
    }
    if (!present.has('poster.jpg')) throw new Error(`${id} (${meta.folder}) is missing poster.jpg`);

    const item = {
      id,
      slug: en.slug || ja.slug || meta.folder.replace(/^S\d{2}-/, ''),
      tierGroup: TIER_A_ORDER.includes(id) ? 'tier-a' : 'tier-b',
      meta,
      badge: KEYFRAME_BADGES[id],
      hasMp4: present.has('demo.mp4'),
      hasPoolMp4: present.has('demo-pool.mp4'),
      hasContactSheet: present.has('contact-sheet.png'),
      hasSeamCheck: present.has('seam-check.png'),
      ja: { ...ja, summary: extractSummaryBullet(ja), prompt: extractFirstCodeBlock(ja) },
      en: { ...en, summary: extractSummaryBullet(en), prompt: extractFirstCodeBlock(en) },
    };
    byId.set(id, item);
    items.push(item);
  }

  writeFileSync(join(OUT, 'index.html'), buildIndexHtml(items));

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const prevItem = items[(i - 1 + items.length) % items.length];
    const nextItem = items[(i + 1) % items.length];
    writeFileSync(join(OUT, 'styles', item.id, 'index.html'), buildDetailHtml(item, prevItem, nextItem));
  }

  buildCuratedStoryboard(OUT, byId);

  const mp4Count = items.filter((x) => x.hasMp4).length;
  console.log(`build-pages: wrote ${items.length + 2} HTML pages (index + ${items.length} style pages + storyboard, ${mp4Count} playable MP4 styles) -> ${OUT}`);
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) build();
