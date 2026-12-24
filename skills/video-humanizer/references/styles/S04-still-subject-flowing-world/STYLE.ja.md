# S04 — 不動の主役と周囲の時間流速コントラスト（`still-subject-flowing-world`）

## 1. 本質とアンチパターン
- **本質**: Samurai のヒーローや都市定点俯瞰にならう Zen（禅）の時間対比構成。手前の主役（畳の上の茶碗、窓辺に佇む代表のシルエット、象徴オブジェクト）は **微動だにせず静止** し、奥や周囲の世界（海面、霧、雲、都市のヘッドライトの粒）だけが静かに流れていく。
- **避けること**: 人物の顔や口元を中途半端に動かして不気味の谷を起こすこと。主役をあえて完全静止させることで、AI 臭さを消しつつ「揺るがない精神性」を表現する。

## 2. カメラ文法と運動面積比率
- **カメラ移動**: `0%`（35〜50mm 三脚完全固定）。
- **手前の主役**: `0%` 静止（ピント固定）。
- **背後の環境（`25〜45%`）**: 海のうねり、朝霧、雲、光跡の緩やかな流れ（`first_image == tail_image`）。

## 3. プロンプト骨格
```text
Locked-off tripod Zen composition, zero camera movement. The [手前で静止する主役: 例 ceramic tea bowl on the foreground tatami mat / silhouette by the concrete window] stays completely motionless and grounded while outside [背後で流れる環境: 例 the calm ocean surface and coastal mist drift quietly].
```

## 4. 同梱デモ映像
- `demo.mp4` / `poster.jpg` / `contact-sheet.png`: 畳の席で静止する茶碗の奥で、窓外の海面と霧だけがゆったり流れるループ映像。
