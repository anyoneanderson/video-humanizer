# S02 — 遠景ドリーインから定点待機ループへの 2 段ヒーロー（`entry-dolly-to-still-loop`）

## 1. 本質とアンチパターン
- **本質**: 異質な 2 世界の衝突（例：地球を見下ろす軌道上で鋼を打つ宇宙服の鍛冶職人）を主役にするメインヒーロー演出（`X09`）。最初の 4〜5 秒だけ印象的な寄りや主動作を見せ（`entry.mp4`）、着地後は同じ基準構図（`02-idle-anchor.jpg`）から始まる静かな無限ループ（`idle.mp4`）へ継ぎ目なく渡す。
- **避けること**: 激しいカット割りを永遠にループさせて見出しの邪魔をすること、動画内にキャッチコピーを焼き込むこと。

## 2. カメラ文法と運動面積比率
- **`entry.mp4`（`4〜5秒`・初回1回再生）**: `01-entry-start.jpg` から `02-idle-anchor.jpg` へ 35mm レンズでゆっくり減速しながら寄る。
- **`idle.mp4`（`5秒`・無限ループ）**: `02-idle-anchor.jpg` 同士でカメラ固定。構図の 75〜85% を保ちつつ、無重力の火花や大気光など `15〜25%` の余韻だけを循環させる。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
# 導入カット (01-entry-start.jpg -> 02-idle-anchor.jpg)
Wide cinematic 35mm shot slowly glides forward and settles onto [異質な2世界が交差する主役構図], smooth deceleration into steady framing, natural film grain, no text.

# 待機ループ (02-idle-anchor.jpg -> 02-idle-anchor.jpg)
Cinematic 35mm medium shot, steady tripod framing. [主役の抑制された所作] while [火花・水蒸気・地平の大気光など微細な環境要素] drift slowly, returning smoothly to the starting pose.
```

## 4. 同梱デモ映像
- `demo.mp4` / `poster.jpg` / `contact-sheet.png`: 地球軌道の金床で赤熱した鋼を打つ船外服の鍛冶職人と、無重力に漂う火花のシームレスループ。
