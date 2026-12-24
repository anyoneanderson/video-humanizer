# S10 — 隙間通り抜けポータル遷移ドリー（`aperture-passthrough-portal`）

## 1. 本質とアンチパターン
- **本質**: 「手元の構想・設計」と「巨大な実稼働スケール」を一本の連続前進カメラで直結させるポータル遷移ヒーロー（`loop: false`）。机上の製図コンパス・光学レンズの絞り羽根・建築スリットなどの手前の開口部（`01-foreground-aperture.jpg`）へカメラが滑らかに前進して隙間を通り抜け、奥に広がる成層圏・巨大施設・都市俯瞰のワイド構図（`02-world-vista.jpg`）へワンカットで抜けて定着する。
- **避けること**: 何枚もの穴を次々に潜り続ける万華鏡ズームにすること（5秒で潜る境界は1回だけに絞る）。

## 2. 絵コンテ秒数設計とカメラ文法
- **Beat 1（`0.0s〜1.7s`）**: 28mm 広角寄りのレンズが手前の道具・開口部（`01-foreground-aperture.jpg`）の中心へ向かって一定速度で直進する。
- **Beat 2（`1.7s〜3.0s`、境界通過）**: 手前の縁が浅い被写界深度の自然なボケを伴って画面四隅の外へ抜け、奥の大空間が一気に開ける。
- **Beat 3（`3.0s〜5.0s`、遠景定着）**: カメラが緩やかに減速して `02-world-vista.jpg` の引き構図で止まり、HTML 見出しを置く余白を確保する。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
# 開始・終了フレーム固定の通り抜けドリー (first_image: 01-foreground-aperture.jpg -> tail_image: 02-world-vista.jpg)
One continuous unbroken 28mm Steadicam forward push-in, single forward Z-axis motion, no cuts. 0-1.7s: camera glides smoothly toward the central opening of [手元の製図器具・時計機構・建築スリットなどの開口部] on a quiet workbench. 1.7-3.0s: the lens passes cleanly through the narrow aperture as the foreground frame slips past the edges in soft out-of-focus silhouette, revealing [成層圏・巨大研究施設・海原などの大空間] beyond. 3.0-5.0s: camera decelerates gently into a majestic wide hero composition with steady horizon and open negative space, natural cinema lighting, no burned-in text.
```

## 4. 受け渡しと HTML 連携仕様
- 絵コンテ・プロンプト収録型（`--anchor 01-foreground-aperture.jpg --tail 02-world-vista.jpg`、`loop: false`）。手前の枠が画面外へ抜け切る `3.1s` で HTML 側の英語1行見出しまたは公式ロゴをフェードインさせる。
