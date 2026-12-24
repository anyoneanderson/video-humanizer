#!/usr/bin/env node
// build-video-storyboard.mjs
// Standardized zero-credit Pass-1 moving storyboard (animatic) builder for video-humanizer.
// Prevents faint CSS-opacity overlays and ad-hoc per-model HTML formats by rendering an interactive
// <canvas> animatic stage with toggleable motion-vector & frozen-zone guides, bundled catalog
// demo.mp4 / poster.jpg references, HTML logo/headline timing preview, and sign-off export.
//
// Usage:
//   node build-video-storyboard.mjs --plan video-plan.json [--out storyboard.html] [--no-copy-refs]

import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const TEMPLATE_PATH = join(HERE, 'video-storyboard-template.html');
export const STYLES_ROOT = resolve(HERE, '../styles');

export const STYLE_CATALOG = {
  S01: {
    folder: 'S01-living-still-cinemagraph', tier: 'Lower · Living Still', mode: 'living-still', loop: true,
    nameEn: 'Locked-tripod Living-Still cinemagraph', nameJa: '三脚完全固定の静中動シネマグラフ',
    splitEn: '85% frozen / 15% water or page ripple', splitJa: '85% 静止 / 15% 水面・紙面内の微動',
    guardEn: 'Locked tripod required: keep 80–90% of the frame motionless and restrict motion to one natural element.',
    guardJa: '三脚完全固定: 画面の 80〜90% を静止させ、水面や湯気など1要素（10〜20%）だけを動かします。',
  },
  S02: {
    folder: 'S02-entry-dolly-to-still-loop', tier: 'Hero Cinema', mode: 'flowing-world', loop: true,
    nameEn: 'Two-world collision ambient hero loop', nameJa: '異質な2世界が同居する静謐ヒーローループ',
    splitEn: '75% subject core / 25% embers or mist', splitJa: '75% 主題固定 / 25% 火花・大気の流動',
    guardEn: 'Keep the protagonist/craft action cyclic and bookend frame 0 = frame N for seamless looping.',
    guardJa: '主題の所作を周期内に収め、開始画と終端画を一致させてループの継ぎ目を消します。',
  },
  S03: {
    folder: 'S03-wide-context-macro-pip', tier: 'Lower · Living Still', mode: 'living-still', loop: true,
    nameEn: 'Wide architectural context + macro PiP window', nameJa: '広角の空間背景＋手元マクロ窓の二層静中動',
    splitEn: '80% wide room / 20% macro craft inset', splitJa: '80% 空間静止 / 20% 手元マクロ窓',
    guardEn: 'Keep the outer architectural plate locked while only the inset hands-on macro window moves.',
    guardJa: '背面の広角空間は固定し、前面のマクロ窓内の手元作業だけに動きを集約します。',
  },
  S04: {
    folder: 'S04-still-subject-flowing-world', tier: 'Hero Cinema', mode: 'flowing-world', loop: true,
    nameEn: 'Motionless central subject + flowing world', nameJa: '不動の中心主題×流動する雲海・光跡',
    splitEn: '70% central monolith / 30% flowing sky & water', splitJa: '70% 中央主題固定 / 30% 雲海・水面の流動',
    guardEn: 'Zero camera pan/zoom: anchor the central subject rock-solid while clouds, mist or reflections drift past.',
    guardJa: 'カメラのパンやズームは禁止: 中央の主題を完全固定し、雲海・霧・水面反射だけを流します。',
  },
  S05: {
    folder: 'S05-foreground-bokeh-breathing', tier: 'Lower · Living Still', mode: 'living-still', loop: true,
    nameEn: 'Shallow-DOF foreground breathing card', nameJa: '浅い被写界深度の前景ボケ呼吸カード',
    splitEn: '82% sharp plane / 18% foreground breeze', splitJa: '82% 合焦面静止 / 18% 前景ボケの揺らぎ',
    guardEn: '85mm locked lens: keep the focal subject crisp and let only soft foreground foliage or light breathe.',
    guardJa: '85mm 固定レンズ: 合焦面を静止させ、前ボケの葉や光の揺らぎだけで空気感を出します。',
  },
  S06: {
    folder: 'S06-oneshot-resolve-hold', tier: 'Lower · One-Shot', mode: 'light-sweep-morph', loop: false,
    nameEn: '5-second one-shot physical resolve & hold', nameJa: '5秒ワンショット物理定着（ループなし）',
    splitEn: 'One-shot slit / lock settling at 4.2s', splitJa: '単発の光線・機構が 4.2 秒で終端静止',
    guardEn: 'Omit loop attribute: the clip plays once on scroll entry and holds permanently on its resolved final frame.',
    guardJa: 'loop 属性は付けません: 画面到達時に1回だけ再生し、整った最終フレームで静止保持します。',
  },
  S07: {
    folder: 'S07-contrail-wake-signature-reveal', tier: 'Hero Cinema', mode: 'slingshot-contrail', loop: false,
    nameEn: 'Flagship Z-slingshot contrail-to-logo reveal', nameJa: '宇宙船スイングバイ航跡から HTML ロゴ結晶化',
    splitEn: 'Single Z-arc flyby -> HTML logo at 3.9s', splitJa: 'Z字飛翔（0–3.8秒）から 3.9 秒で HTML ロゴ凝結',
    guardEn: 'Never burn letters into video: edit 01-start.jpg into pixel-registered 02-tail.jpg (--tail) and crystallize the real SVG/PNG logo in HTML.',
    guardJa: '動画内への文字焼き込み厳禁: 開始画から編集した背景一致の終端画（--tail）を使い、公式ロゴは HTML 側で凝結させます。',
  },
  S08: {
    folder: 'S08-stage-entry-to-seated-loop', tier: 'Hero Cinema', mode: 'stage-entry-loop', loop: true,
    nameEn: 'Empty-stage protagonist arrival -> seated loop', nameJa: '無人舞台への登場（entry）から着座待機ループ（idle）',
    splitEn: 'entry.mp4 once -> seamless idle.mp4 loop', splitJa: '導入 entry.mp4 1回再生から待機 idle.mp4 無限ループ',
    guardEn: 'Match entry.mp4 final frame to idle.mp4 frame 0 (X09 dual-video stage) so the handoff is invisible.',
    guardJa: 'entry.mp4 の最終コマと idle.mp4 の開始コマを一致させ、X09 の2層ビデオ舞台で継ぎ目なく切り替えます。',
  },
  S09: {
    folder: 'S09-suspended-teardown-to-snaplock', tier: 'Hero Cinema', mode: 'snaplock', loop: false,
    nameEn: 'Suspended exploded teardown -> axial snap-lock', nameJa: '空中分解モジュールの回転・一撃軸結合',
    splitEn: '18-deg orbital convergence -> snap hold', splitJa: '18度回転収束から最終結合フレームで静止',
    guardEn: 'Generate the assembled hero object first, then derive the exploded start frame on the exact same lighting axis.',
    guardJa: '完成状態の静止画を先に作り、同じ照明軸のまま分解状態の開始フレームを起こして --tail で結合させます。',
  },
  S10: {
    folder: 'S10-aperture-passthrough-portal', tier: 'Hero Cinema', mode: 'portal-dolly', loop: false,
    nameEn: 'Centered aperture pass-through Z-dolly', nameJa: '前景スリット・開口部を通り抜ける単一Z軸ドリー',
    splitEn: '100% Z-axis forward portal dolly', splitJa: '単一Z軸の前進通り抜け（パン・回転なし）',
    guardEn: 'Pass-1 still geometry rule: place the foreground aperture dead-center in 01-start.jpg so the camera passes through without clipping.',
    guardJa: '第1パス静止画の作画条件: 通り抜ける前景の開口枠を最初から画面中央に配置し、承認後の構図作り直しを防ぎます。',
  },
  S11: {
    folder: 'S11-macro-to-cosmos-pullback-reveal', tier: 'Hero Cinema', mode: 'pullback', loop: false,
    nameEn: 'Abstract macro texture -> colossal pullback reveal', nameJa: '抽象マクロ質感から全景が現れる直線プルバック',
    splitEn: 'Single Z-axis pullback 1.8x -> 1.0x', splitJa: '接写 1.8 倍から全景 1.0 倍への単一軸プルバック',
    guardEn: 'Keep optical center aligned between macro 01-start.jpg and wide 02-tail.jpg with zero lateral camera drift.',
    guardJa: '接写の開始画と引きの終端画の光学中心を一致させ、横揺れのない直線プルバックにします。',
  },
  S12: {
    folder: 'S12-silhouette-rimlight-ignition', tier: 'Hero Cinema', mode: 'light-sweep-morph', loop: false,
    nameEn: 'Pitch-black void awakened by grazing rim-light', nameJa: '漆黒の静寂から輪郭の50%だけを撫でるリムライト点灯',
    splitEn: '50% rim-lit contour / 50% dark copy space', splitJa: '50% 輪郭点灯 / 50% コピー用の暗部余白',
    guardEn: 'Move only the key light source while camera and subject remain 100% locked, preserving clean dark negative space.',
    guardJa: 'カメラと被写体は完全固定し、光源だけを移動させて見出し用の暗い余白を50%残します。',
  },
  S13: {
    folder: 'S13-blueprint-to-material-morph', tier: 'Hero Cinema', mode: 'light-sweep-morph', loop: false,
    nameEn: 'White maquette -> real titanium & glass light-sweep', nameJa: '白模型・線画から実物素材へ変わる光線スイープ変容',
    splitEn: 'Locked perspective maquette -> material', splitJa: '同一パースのまま光線通過で白模型から実物素材へ変容',
    guardEn: '01-start.jpg (maquette) and 02-tail.jpg (real material) must share pixel-identical perspective geometry.',
    guardJa: '白模型の開始画と実物素材の終端画は、輪郭とパースが1ピクセルもずれない同一構図で作ります。',
  },
  S14: {
    folder: 'S14-architectural-gravity-shift', tier: 'Hero Cinema', mode: 'roll-90', loop: false,
    nameEn: '90-degree Z-axis architectural gravity barrel roll', nameJa: '垂直の建築空間が新しい水平線へ変わる90度Z軸ロール',
    splitEn: '90-deg Z-axis optical roll around center', splitJa: '画面中央の消失点を軸にした90度Z軸ロール',
    guardEn: 'Pass-1 still geometry rule: generate a square or wide frame with the vanishing point dead-center (50%, 50%) so a 90-deg roll needs no redraw.',
    guardJa: '第1パス静止画の作画条件: 消失点を画面の正中央（50%, 50%）に置いた構図（余白込み）で第1パス静止画を作り、承認後の構図変更を防ぎます。',
  },
};

const str = (v) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const real = (p) => { try { return realpathSync(p); } catch { return p; } };

function relAsset(src, baseDir, outDir) {
  const s = str(src);
  if (!s) return '';
  if (/^(?:https?:|data:)/i.test(s)) return s;
  const abs = real(resolve(baseDir, s));
  if (!existsSync(abs)) return s;
  return relative(outDir, abs).split(sep).join('/') || basename(abs);
}

function defaultBeats(duration, lang, meta) {
  const d = duration;
  if (lang === 'ja') {
    return [
      { t: 0, label: '0.0s 開幕フレーム', note: meta.loop ? '三脚固定の基準フレームから静かに開始' : '開始キーフレーム（01-start）から運動開始' },
      { t: +(d * 0.36).toFixed(1), label: `${(d * 0.36).toFixed(1)}s 主運動ピーク`, note: meta.splitJa },
      { t: +(d * 0.72).toFixed(1), label: `${(d * 0.72).toFixed(1)}s HTML重ね・収束`, note: meta.loop ? '開始フレームの位相へ滑らかに減速回帰' : '終端キーフレームへ定着し HTML 要素が凝結' },
    ];
  }
  return [
    { t: 0, label: '0.0s Opening anchor', note: meta.loop ? 'Starts cleanly from locked tripod anchor' : 'Motion initiates from 01-start keyframe' },
    { t: +(d * 0.36).toFixed(1), label: `${(d * 0.36).toFixed(1)}s Primary motion arc`, note: meta.splitEn },
    { t: +(d * 0.72).toFixed(1), label: `${(d * 0.72).toFixed(1)}s HTML overlay & settle`, note: meta.loop ? 'Returns smoothly to frame-0 phase' : 'Settles onto tail frame as HTML overlay crystallizes' },
  ];
}

export function buildVideoStoryboardData({ plan, planPath = '', outPath = 'storyboard.html', copyRefs = true } = {}) {
  if (!plan || typeof plan !== 'object' || !Array.isArray(plan.shots) || !plan.shots.length) {
    throw new Error('plan must be a JSON object with a non-empty "shots" array');
  }
  const outAbs = resolve(outPath);
  const outDir = existsSync(dirname(outAbs)) ? real(dirname(outAbs)) : dirname(outAbs);
  const baseDir = planPath ? dirname(resolve(planPath)) : process.cwd();
  const sampleText = `${str(plan.title)} ${plan.shots.map((s) => `${str(s.title)} ${str(s.slot)}`).join(' ')}`;
  const lang = plan.lang === 'en' || plan.lang === 'ja' ? plan.lang : (/[ぁ-んァ-ヶ一-龠]/.test(sampleText) ? 'ja' : 'en');
  const refsOutDir = join(outDir, '_storyboard-refs');

  const shots = plan.shots.map((raw, idx) => {
    const styleId = str(raw.styleId || 'S04').toUpperCase();
    const meta = STYLE_CATALOG[styleId];
    if (!meta) throw new Error(`Unknown styleId "${styleId}" in shot ${idx + 1}; expected S01..S14`);
    const styleDir = join(STYLES_ROOT, meta.folder);
    const srcPoster = join(styleDir, 'poster.jpg');
    const srcDemo = join(styleDir, 'demo.mp4');
    let refPoster = '';
    let refVideo = '';
    if (copyRefs) {
      mkdirSync(refsOutDir, { recursive: true });
      if (existsSync(srcPoster)) {
        const dst = join(refsOutDir, `${styleId.toLowerCase()}-poster.jpg`);
        copyFileSync(srcPoster, dst);
        refPoster = `_storyboard-refs/${styleId.toLowerCase()}-poster.jpg`;
      }
      if (existsSync(srcDemo)) {
        const dst = join(refsOutDir, `${styleId.toLowerCase()}-demo.mp4`);
        copyFileSync(srcDemo, dst);
        refVideo = `_storyboard-refs/${styleId.toLowerCase()}-demo.mp4`;
      }
    } else {
      if (existsSync(srcPoster)) refPoster = relAsset(srcPoster, styleDir, outDir);
      if (existsSync(srcDemo)) refVideo = relAsset(srcDemo, styleDir, outDir);
    }

    const duration = Number(raw.duration) > 0 ? Number(raw.duration) : 6;
    const loop = typeof raw.loop === 'boolean' ? raw.loop : meta.loop;
    const beats = Array.isArray(raw.beats) && raw.beats.length
      ? raw.beats.map((b) => ({ t: Number(b.t) || 0, label: str(b.label), note: str(b.note || b.text) }))
      : defaultBeats(duration, lang, { ...meta, loop });
    const ov = raw.overlay && typeof raw.overlay === 'object' ? {
      headline: str(raw.overlay.headline),
      logoSrc: relAsset(raw.overlay.logoSrc, baseDir, outDir),
      appearAt: typeof raw.overlay.appearAt === 'number' ? raw.overlay.appearAt : 0.45,
    } : { headline: '', logoSrc: '', appearAt: 0.45 };

    return {
      id: str(raw.id) || `shot-${idx + 1}`,
      slot: str(raw.slot),
      title: str(raw.title) || (lang === 'ja' ? meta.nameJa : meta.nameEn),
      styleId,
      styleName: lang === 'ja' ? meta.nameJa : meta.nameEn,
      tier: meta.tier,
      motionMode: str(raw.motionMode) || meta.mode,
      duration,
      loop,
      startImage: relAsset(raw.startImage, baseDir, outDir),
      tailImage: relAsset(raw.tailImage, baseDir, outDir),
      refPoster,
      refVideo,
      movingZone: raw.movingZone && typeof raw.movingZone === 'object' ? raw.movingZone : null,
      frozenLabel: str(raw.frozenLabel),
      frozenSplit: str(raw.frozenSplit) || (lang === 'ja' ? meta.splitJa : meta.splitEn),
      geometryNote: str(raw.geometryNote) || (lang === 'ja' ? meta.guardJa : meta.guardEn),
      overlay: ov,
      beats,
      prompt: str(raw.prompt),
    };
  });

  const title = str(plan.title) || (lang === 'ja' ? 'Pass 1 動く絵コンテ（クレジット消費ゼロ）' : 'Pass 1 Moving Storyboard (0 Video Credits)');
  return { lang, title, shots };
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jsonForScript = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

export function buildVideoStoryboardHtml(options = {}) {
  const data = buildVideoStoryboardData(options);
  const tpl = readFileSync(TEMPLATE_PATH, 'utf8');
  return tpl
    .replace('__LANG__', () => escapeHtml(data.lang))
    .replace('__TITLE__', () => escapeHtml(data.title))
    .replace('__VIDEO_STORYBOARD_DATA__', () => jsonForScript(data));
}

const USAGE = `Usage: node build-video-storyboard.mjs --plan <video-plan.json> [--out <storyboard.html>] [--no-copy-refs]`;

function main(argv) {
  let planPath = '';
  let outPath = '';
  let copyRefs = true;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') { process.stdout.write(`${USAGE}\n`); return 0; }
    if (a === '--no-copy-refs') { copyRefs = false; continue; }
    if (a === '--plan') { planPath = argv[++i] || ''; continue; }
    if (a === '--out') { outPath = argv[++i] || ''; continue; }
    throw new Error(`Unknown argument: ${a}`);
  }
  if (!planPath) {
    process.stderr.write(`--plan is required\n${USAGE}\n`);
    return 2;
  }
  const plan = JSON.parse(readFileSync(planPath, 'utf8'));
  const out = outPath || join(dirname(resolve(planPath)), 'storyboard.html');
  mkdirSync(dirname(resolve(out)), { recursive: true });
  const html = buildVideoStoryboardHtml({ plan, planPath, outPath: out, copyRefs });
  writeFileSync(out, html);
  process.stdout.write(`video-storyboard: wrote ${out} (${plan.shots.length} shot(s), 0 credits)\n`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(real(resolve(process.argv[1]))).href) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (err) {
    process.stderr.write(`${err.message}\n`);
    process.exitCode = 2;
  }
}
