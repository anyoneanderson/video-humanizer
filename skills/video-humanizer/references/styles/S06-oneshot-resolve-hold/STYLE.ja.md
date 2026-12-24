# S06 — ループせず最終フレームで静止定着する 5 秒ワンショット（`oneshot-resolve-hold`）

## 1. 本質とアンチパターン
- **本質**: エディトリアル特設サイト（`nbgcp` 型）にならい、**あえてループさせない（`loop: false`）** 5 秒のマイクロフィルム。画面に入った瞬間に 1 つの象徴的な動作（器に茶が注がれる、暗室に一筋の光が差す）を 1 回だけ描き切り、**そのまま最終フレームが美しい静止画としてページ上に定着**する。
- **避けること**: 不可逆な動作を無理にループさせて 5 秒ごとに不自然な巻き戻しを見せること。

## 2. カメラ文法と運動面積比率
- **カメラ移動**: `0%`（85mm 三脚固定）。
- **生成指定**: `--oneshot`（`first_image` のみ指定、`tail_image` なし）を使い、前半 3 秒で動作を終えて後半 2 秒で静かに静止へ収まるプロンプトにする。
- **HTML 指定**: `<video>` から `loop` 属性を外す（再生終了後、ブラウザ標準挙動で最終フレームのまま静止保持される）。

## 3. プロンプト骨格
```text
Locked-off 85mm shot, zero camera movement. [前半3秒の単一アクション], then the action finishes cleanly and the scene settles into calm stillness for the final two seconds.
```

## 4. 同梱デモ映像
- `demo.mp4` / `poster.jpg` / `contact-sheet.png`: 琥珀色の茶が器に注がれ、湯気を残して静かな水面へ落ち着く 5 秒ワンショット映像。
