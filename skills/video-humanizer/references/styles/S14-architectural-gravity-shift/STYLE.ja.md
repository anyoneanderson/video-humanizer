# S14 — 建築空間の重力・座標軸 90 度ロール反転（`architectural-gravity-shift`）

## 1. 本質とアンチパターン
- **本質**: ラグジュアリーブランド映像（『Paris Vertigo』型）の「座標軸の転換」を 1 カットで体現するワンショットヒーロー（`loop: false`）。最初は静謐なミニマル建築の回廊や石壁（`01-vertical-wall-start.jpg`）を端正に映し、レンズの光軸を中心にゆっくり滑らかに 90 度だけカメラがロール回転することで、垂直だった巨大な壁面が新しい大地（水平線）へと入れ替わって定着する（`02-rolled-horizon-end.jpg`）。
- **避けること**: ミュージックビデオのような高速回転やズームを混ぜて建築の直線を歪ませること（光軸まわりの 90 度ロール一軸だけに固定する）。

## 2. 絵コンテ秒数設計とカメラ文法
- **Beat 1（`0.0s〜1.1s`）**: 35mm レンズで強い垂直柱・石壁と斜光を持つ建築空間（`01-vertical-wall-start.jpg`）を静止提示し、元の重力方向を認識させる。
- **Beat 2（`1.1s〜4.1s`、単一軸 90 度バレルロール）**: ゆったりとした減速イージングで時計回りに 90 度ロールし、水面の反射や布・微粒子だけが元の重力方向へ揺れることで詩的な違和感を生む。
- **Beat 3（`4.1s〜5.0s`、新地平での静止定着）**: 壁面が大地になった新構図（`02-rolled-horizon-end.jpg`）でピタッと止まり、上部の余白に見出しを置く。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
# 光軸中心の90度ロール空間反転 (first_image: 01-vertical-wall-start.jpg -> tail_image: 02-rolled-horizon-end.jpg)
35mm architectural fashion-film shot executing one slow, silky-smooth 90-degree clockwise camera barrel roll around the optical center axis, zero zoom jump. 0-1.1s: serene minimalist [トラバーチン石壁・打ち放し回廊・水盤のある建築空間] cut by a sharp diagonal shaft of golden afternoon sunlight. 1.1-4.1s: the camera rolls smoothly 90 degrees clockwise at an unhurried luxury pace while subtle light reflections shimmer quietly, turning the tall vertical monolithic wall into a vast horizontal ground plane. 4.1-5.0s: rock-steady settled composition on the new horizon with generous calm negative space, 35mm Kodak film look, no text.
```

## 4. 受け渡しと HTML 連携仕様
- 絵コンテ・プロンプト収録型（`--anchor 01-vertical-wall-start.jpg --tail 02-rolled-horizon-end.jpg`、`loop: false`）。大判の元静止画から 90 度回転クロップで終了フレームを作ると建築の直線が一切歪まず、新地平が定まる `4.0s` で HTML 見出しを表示できる。
