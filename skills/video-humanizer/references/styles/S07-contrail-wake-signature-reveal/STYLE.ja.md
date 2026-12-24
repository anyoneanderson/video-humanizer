# S07 — 航跡シグネチャーから公式ロゴ結晶化ヒーロー（`contrail-wake-signature-reveal`）

## 1. 本質とアンチパターン
- **本質**: 象徴的な背景と飛翔体の「航跡（宇宙船雲・光跡）」からブランドロゴ単独を立ち上げる看板ヒーロー演出（`loop: false` 終端定着）。多層リングを持つ蝕の惑星などを背に、旗艦宇宙船や発光体が重厚なバンク角で Z 字スイングバイ旋回し（`01-slingshot-start.jpg`）、深宇宙の彼方へ超高速離脱したあとに残る 2 条の発光プラズマ雲（`02-contrail-wake-end.jpg`）へ秒数同期させて、**公式ロゴ単独**を高解像度で結晶化させる。
- **避けること**: 動画 AI に煙で文字を描かせること、**実写映像の上に安っぽい細い手書き風 SVG 筆記文字を重ねること**、そして**結晶化した公式ロゴの下にポエム調の英語サブキャッチ（`Harmony in ..., forged for ...` のような AI スロップ）を足すこと**。映像の Z 字宇宙船雲と公式ロゴ単独だけで黙って見せる。

## 2. 絵コンテ秒数設計とカメラ文法
- **Beat 1（`0.0s〜1.4s`、惑星リングからのバンク進入）**: 35mm アナモルフィック撮影（`01-slingshot-start.jpg`）。左上の黄金に逆光発光する環の惑星を背に、双発ナセルの旗艦が青白いプラズマ噴射を焚いて右方向へバンク旋回に入る。
- **Beat 2（`1.4s〜4.2s`、Z 字宇宙船雲の描画と遠方離脱）**: 背景の惑星を安定させたまま、機体が滑らかな Z 字／S 字スイングバイ弧を描いて画面右上の深宇宙の彼方へ加速離脱し、中空に発光するシアンティールの宇宙船雲リボンを残す。
- **Beat 3（`3.0s〜5.4s`、航跡ホールドと液体金属ロゴの凝縮定着）**: 機体が中央の Z 字旋回を抜けた直後（`2.95s` 付近）から、航跡とロゴが交差する中心点を起点に楕円マスクを広げつつ、SVG 流体フィルター（`feTurbulence` による揺らぎ変位と `feGaussianBlur` および `feColorMatrix` のアルファ閾値による液体金属の粒状結合）を `2.45s` の緩やかな S 字曲線（`smootherstep`）で減衰させ、動画終端（`02-contrail-wake-end.jpg`、`loop: false`）の余韻の中で公式ロゴ単独へ滑らかに結晶化させる。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
# 開始・終了フレーム固定のスイングバイ航跡 (first_image: 01-slingshot-start.jpg -> tail_image: 02-contrail-wake-end.jpg)
65mm IMAX anamorphic sci-fi space cinema shot, locked cosmic horizon keeping [左上の逆光リング惑星などの象徴背景] steady in the upper-left. 0-1.5s: [双発ナセル旗艦などの主役機体] banks gracefully rightward from the lower-left foreground with twin glowing cyan-teal plasma engines ignited. 1.5-4.3s: the craft sweeps through a smooth Z-curved banking slingshot arc across center space and accelerates far away into a tiny distant pinpoint in the upper-right deep cosmos, leaving behind a luminous gossamer cyan-teal twin plasma-vapor contrail ribbon suspended across the dark central void. 4.3-5.0s: calm cosmic hold as the shimmering contrail mist hangs gently across the dark frame, high-contrast eclipse gold and deep teal lighting, no burned-in text, clean frame.
```

## 4. 同梱デモ映像と HTML 連携仕様
- `demo.mp4` / `poster.jpg` / `contact-sheet.png`: 黄金に縁取られた蝕の多層リング惑星を背に、ガンメタルチタンの円盤・双発ナセル旗艦が Z 字スイングバイで深宇宙へ離脱し、漆黒の中空に 2 条の蒼白い宇宙船雲を残す Kling 4.0 実動画。
- `<video muted playsinline>`（`loop` なし）に対し、粗い `timeupdate` の二値切替や急激な `ease-out` フェードは使わない。`requestAnimationFrame` で航跡交差点を起点とする楕円マスクと SVG 流体凝縮フィルター（`feTurbulence` ＋ `feDisplacementMap` ＋ `feGaussianBlur` ＋ `feColorMatrix` を終端で恒等行列 `slope=1, intercept=0` に一致させて解除）を連続補間し、航跡の光から液体金属が滲み出して固まるように定着させる。
