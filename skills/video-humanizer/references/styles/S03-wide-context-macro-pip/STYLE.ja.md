# S03 — 空間ワイド俯瞰 ＋ 手仕事マクロ窓の 2 層クラフト PiP（`wide-context-macro-pip`）

## 1. 本質とアンチパターン
- **本質**: 工房・製造・クラフト系サイト（`nishizaki` 型）にならい、背面に **引きの空間定点映像**（研究棟、工房、建築）を敷き、手前下部または非対称位置に **白フチまたは 1px 枠の手仕事マクロ映像小窓**（ろくろを挽く手元、精密機器の調整、実装手元）を重ねる 2 層構成。「場のスケール感」と「代表・職人の手仕事の精度」を一画面で同時に伝える。
- **避けること**: 2 つの映像の両方でカメラを動かして視線を散らすこと。背面・小窓とも三脚固定とする。

## 2. カメラ文法と運動面積比率
- **背面ワイド層**: 24〜35mm 三脚固定の空間引き画（水盤や光など `10〜15%` の環境微動）。
- **手前マクロ小窓**: 85mm 浅被写界深度の三脚固定クローズアップ（中央の手元・工具の `25〜40%` のみ周期動作、`first_image == tail_image`）。

## 3. マクロ小窓用プロンプト骨格
```text
Locked-off 85mm macro craft shot, zero camera movement. Steady [職人・設計者の手元] gently [精密な手仕事動作: 例 shape wet clay on a spinning wheel / calibrate a brushed metal optical mount] under soft natural side light while the dark studio background remains motionless.
```

## 4. 同梱デモ映像
- `demo.mp4` / `poster.jpg` / `contact-sheet.png`: 暗室の自然光のもと、回転するろくろの上で粘土を挽く職人の手元マクロループ（背面に `S01/demo-pool.mp4` を敷いて 2 層表示できる）。
