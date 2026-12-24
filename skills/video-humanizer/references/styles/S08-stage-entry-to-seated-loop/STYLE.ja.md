# S08 — 無人舞台への登場から着座待機ループへの二段ヒーロー（`stage-entry-to-seated-loop`）

## 1. 本質とアンチパターン
- **本質**: 人物や象徴キャラクターの「佇まい」を主役にする二段構成ヒーロー（`X09`）。最初は誰もいない象徴的な舞台（写真館の空の椅子・無人の作戦室・静かな工房）を映し、主役が横から歩いて入って腰を下ろしレンズを見据える導入（`entry.mp4`、初回1回再生）から、同じ着座コマ（`02-idle-anchor.jpg`）を始終端にした静かな肖像ループ（`idle.mp4`、無限ループ）へ継ぎ目なく渡す。
- **避けること**: 歩いて座る導入カットを何度もループさせること、喋る解説動画調にすること、動画内に文字を焼き込むこと。

## 2. 絵コンテ秒数設計とカメラ文法
- **Beat 1（`entry.mp4`、`0.0s〜5.0s` または `8.0s`、`loop: false`）**: 50mm 三脚完全固定の無人の舞台（`01-empty-stage.jpg`）から開始。`0.4s` で右から主役がフレームインして落ち着いて座り、`02-idle-anchor.jpg` の姿勢に収まる。
- **Beat 2（`idle.mp4`、`5.0s` 以降、`loop: true`）**: `02-idle-anchor.jpg` を開始・終了フレームに指定した三脚固定ループ。呼吸や斜光に舞う微粒子（運動面積 `10〜15%`）だけを循環させる。
- **Beat 3（HTML 側の秒数同期コピー）**: `entryVideo.currentTime`（例：`0.3s`、`2.5s`、`4.4s`）に合わせて HTML 見出しを切り替え、着座完了の `0.5s` 前に最終見出しを着地させる。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
# 導入カット：無人舞台への登場と着座 (01-empty-stage.jpg -> 02-idle-anchor.jpg)
Locked-off 50mm medium-wide cinema shot on a heavy tripod, zero camera movement. Starting from an empty [無人の椅子・工房・作戦卓などの舞台], [主役の装いと佇まい] walks calmly into frame from the right, sits down with composed posture, rests hands naturally, and looks steadily toward the lens, matching the final anchor pose, chiaroscuro studio key light, natural 35mm film grain, no text.

# 待機ループ：着座後の静かな呼吸 (02-idle-anchor.jpg -> 02-idle-anchor.jpg)
Locked-off 50mm portrait shot, zero camera pan or zoom. [主役の装いと佇まい] remains seated in calm stillness with subtle natural breathing while fine dust motes drift gently across the warm side key light, returning seamlessly to the exact starting frame, no text.
```

## 4. 受け渡しと HTML 連携仕様
- 絵コンテ・プロンプト収録型（リポジトリへの `.mp4` 同梱不要。案件生成時は `entry.mp4`・`idle.mp4`・`poster.jpg` を書き出し、`landing-humanizer` の `X09` 二層映像ステージに組み込む）。
