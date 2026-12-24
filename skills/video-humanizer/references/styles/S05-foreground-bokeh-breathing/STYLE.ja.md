# S05 — 前景ボケ越しの自然光ブリージング（`foreground-bokeh-breathing`）

## 1. 本質とアンチパターン
- **本質**: 下層の縦長（`3:4` / `4:5`）または横長カード枠（`V13` の施設紹介、`X06` 粘着ステージ、`goodpatch`・`theday` 型）に収める自然光クリップ。木組みや建築はそのままに、手前の葉や足元の渓流だけが微風で呼吸する。
- **避けること**: 彩度を盛りすぎた HDR 調や、慌ただしく揺れすぎる強風表現。

## 2. カメラ文法と運動面積比率
- **カメラ移動**: `0%`（50〜85mm 浅被写界深度）。
- **微動領域（`15〜30%`）**: 苔むす岩を流れる清流、手前のシダや枝葉のそよぎ、木漏れ日（`first_image == tail_image`）。

## 3. プロンプト骨格
```text
Locked-off natural daylight architectural shot, zero camera movement. The [静止させる建築・木デッキ] stays completely still while [清流や手前の枝葉] flows and sways softly in a light breeze.
```

## 4. 同梱デモ映像
- `demo.mp4` / `poster.jpg` / `contact-sheet.png`: 檜デッキの階段下で苔岩の渓流とシダが静かに揺れる縦長 `3:4` インライン映像。
