# S01 — 下層インライン「静中動」シネマグラフ（`living-still-cinemagraph`）

## 1. 本質とアンチパターン
- **本質**: 下層セクションで本来 `<img>` を置く枠（`V13`、`C07`、`X07` など）をさりげなく置き換える映像。**画面の 80〜90% は写真と同じく完全に静止**させ、**10〜20% の自然要素（開いた冊子の写真内の海面、水盤の反射、木漏れ日）だけを微細に動かす**。
- **避けること**: カメラのパンやズーム、再生ボタン UI の表示、暗幕スクリムや見出し文字の重ね合わせは一切行わない。

## 2. カメラ文法と運動面積比率
- **カメラ移動**: `0%`（三脚・俯瞰スタンド完全固定、ズーム・パン禁止）。
- **静止領域（`80〜90%`）**: 建築躯体、机、開いた装丁本と紙面、器、室内家具。
- **微動領域（`10〜20%`）**: 印刷ページ内の海面、インフィニティプールの水紋、水面反射、葉先。
- **ループ固定**: 同一の `02-idle-anchor.jpg` を `first_image` と `tail_image` の両方に指定（`5秒`、`720p`）。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
Locked-off tripod [overhead still-life / architectural] photograph, zero camera movement, no zoom, no pan. The [静止させる主構造: 例 open architectural hardcover book, paper pages, and sunlit stone table] stay completely motionless and still; ONLY the [動かす10〜20%の要素: 例 blue ocean water surface inside the printed left-page photograph] ripples and glints gently under natural light in a subtle cinemagraph loop.
```

## 4. 同梱デモ映像
- `demo.mp4` / `poster.jpg` / `contact-sheet.png`: 白い石台に開いた建築冊子の左ページにある海面だけが静かに揺れるシネマグラフ。
- `demo-pool.mp4`: 夕暮れの玄武岩パビリオンは静止し、手前の水盤の反射だけが揺れるシネマグラフ（Luxury Card `TRAVEL` 型）。
