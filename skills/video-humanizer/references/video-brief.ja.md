# 映像台本・生成前の動く絵コンテ合意ゲート・`landing-humanizer` 分業手順

## 1. ディレクターと映像クリエイターの 2 パス分業

被写体の造形・配色・軌道に人間が納得する前に、いきなり有料の動画生成クレジットを消費しません。

1. **企画台本（`BRIEF.md`、Web ディレクター）**:
   - 第一印象を決めるヒーローには **Tier A ヒーロー主役級レシピ（`S02`、`S04`、`S07`〜`S14` の 10 型）** から見立てと仕掛けを選び、下層の写真枠には **Tier B 下層インライン静中動（`S01`、`S03`、`S05`、`S06` の 4 型）** を 1〜2 箇所だけ選ぶ。
   - 光学カメラ移動を使う型は、第 1 パスの静止画を作る時点で作画条件を織り込む（`S14` の 90 度ロールは消失点を画面正中央 `50%, 50%` に置いて回転余白を確保する、`S10` の通り抜けは前景の開口枠を中央に置く、`S11` の引きは接写と全景の光学中心を揃える）。
2. **第 1 パス（`design` 比較段階での標準の動く絵コンテ生成、`build-video-storyboard.mjs`、動画クレジット消費ゼロ）**:
   - `landing-humanizer` と連携して動画ヒーローや下層の主要な動きを含む第 1 パスのコンセプト案を並べる場合は、案の選定後へ先送りせず、第 1 パスの `design` 比較段階のうちに `build-video-storyboard.mjs` で動画クレジット消費ゼロの動く絵コンテを作る。静止画だけでは動きの軌道や速度が伝わらず、比較判断ができないためである。
   - 選んだ `references/styles/<id>/STYLE.ja.md` を読み、`video-plan.json` を書いて `node <skill-dir>/references/scripts/build-video-storyboard.mjs --plan ./video-plan.json --out ./storyboard.html` を実行する。
   - 再生しても動いて見えない薄い CSS グラデーション重ねや、セッションごとに形式が違う独自 HTML を手書きしない。標準ビルダーは `<canvas>` 上で雲海ドリフト、水面波紋、90 度ロール、プルバック、航跡描画を明瞭に再生し、動きベクトル矢印と静止域マスクの切替、同梱 `demo.mp4` と `poster.jpg` の並置比較、合意書き出しを 1 画面に揃える。
3. **`03 デザイン` ボードでの生成前合意（承認前の有料 API 呼び出し厳禁）**:
   - `landing-humanizer` と組むときは `BRIEF.board.json` の `videoPlan.storyboardSrc` に `storyboard.html` を紐づけ、`03 デザイン` 比較ボード上で動く絵コンテを見比べられる状態にする。
   - 利用者が採用案と動く絵コンテの造形、配色、軌道を承認するまでは、クレジットを消費する Kling / Veo の動画生成 API（`generate-i2v-clip.mjs`）を一切呼び出さない。
4. **第 2 パス（確定キーフレーム作成、Kling / Veo 本生成、HTML 連携納品）**:
   - 合意された仕様で本番の開始フレーム（`01-start.jpg`）を起こし、飛翔・変容型（`S07`、`S09`〜`S14`）では開始画をベースに画像編集して背景位置を完全一致させた終了フレーム（`02-tail.jpg`）を作る。
   - `generate-i2v-clip.mjs`（既定 `--provider kling-mcp` または `--provider veo`）で本動画を生成し、12 コマ `contact-sheet.png` の目視確認と `video-humanizer-check.mjs`（`FAIL 0`）を通してから、MP4・`poster.jpg`・HTML ロゴ同期コードを納品する。

## 2. `VIDEO_BRIEF.md` のテンプレート

```markdown
# VIDEO_BRIEF: <案件名と対象章>

- スタイル ID: <S01..S14（ヒーロー: S02, S04, S07-S14 | 下層: S01, S03, S05, S06）>
- 種別と配置先: <web-hero (X02 / X09 / 独自ステージ) | living-still (V13 / C07 / X07) | oneshot (X06 / 終端定着ヒーロー)>
- 生成プロバイダ: <kling-mcp (https://kling.ai/mcp) | veo (Veo 3.1)>
- 生成前の確認物: <HTML 動く絵コンテ URL、または参照 demo.mp4 ＋ キーフレーム画>
- キーフレーム静止画: <ループは 02-idle-anchor.jpg | 飛翔・変容は 01-start.jpg ＋ 02-tail.jpg (--tail)>
- カメラと運動設計: <単一軸の飛翔・カメラ軌道と秒数割り、または 80〜90% 静止＋10〜20% 微動>
- HTML 側で重ねる要素（動画に焼き込まないもの）: <t=3.9s での公式 SVG/PNG ロゴ結晶化、h1 見出し、下層なら「なし」>
```

## 3. HTML 組み込み契約（ヒーローのロゴ結晶化 ＆ 下層インライン「静中動」）

`S07`〜`S14` の終端定着ヒーローでは `loop` を外し、航跡や光線が整う秒数（`timeupdate`）で高解像度の公式ロゴや見出しを結晶化させます。下層の静中動（`S01`・`S05`）では本来 `<img>` を置く `<figure>` 枠へ装飾なしで `<video>` を収めます。

```html
<!-- 下層インライン静中動（S01 / S05） -->
<figure class="living-still" data-living-still>
  <video src="assets/monograph-sea.mp4" poster="assets/monograph.jpg"
    autoplay muted loop playsinline preload="metadata" data-inview-video
    width="1248" height="832"></video>
</figure>
```
