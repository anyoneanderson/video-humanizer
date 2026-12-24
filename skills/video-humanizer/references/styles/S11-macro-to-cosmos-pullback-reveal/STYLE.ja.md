# S11 — ミクロ接写からの引きスケール逆転リビール（`macro-to-cosmos-pullback-reveal`）

## 1. 本質とアンチパターン
- **本質**: 視覚の「見立て逆転（スケール転換）」で引き込むワンショットヒーロー（`loop: false`）。最初は正体不明の美しい超接写（`01-abstract-macro.jpg`：赤熱する微細な金属結晶、精密なチタン継ぎ目、黒い波紋など）を見せ、カメラが真っ直ぐ後方へ引くと、それが惑星軌道を飛ぶ巨大船体の装甲や電波望遠鏡の主鏡のほんの一部だったと判明する（`02-colossal-wide.jpg`）。
- **避けること**: 引きながら螺旋回転や横パンを混ぜて目を回すこと（後退一軸だけに絞る）。

## 2. 絵コンテ秒数設計とカメラ文法
- **Beat 1（`0.0s〜1.4s`）**: `01-abstract-macro.jpg` の超接写で斜光と質感の微細な煌めきを見せ、「これは何か」と視線を集める。
- **Beat 2（`1.4s〜3.9s`、スケール逆転の後退ドリー）**: Z 軸後方へ滑らかに引き、巨大構造物の全体シルエットと周囲の宇宙・山岳空間を明かす。
- **Beat 3（`3.9s〜5.0s`、ワイド構図定着）**: `02-colossal-wide.jpg` に減速停止し、広い余白を確保する。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
# 超接写からのスケール逆転プルバック (first_image: 01-abstract-macro.jpg -> tail_image: 02-colossal-wide.jpg)
Single continuous Z-axis camera pullback from extreme macro to monumental wide shot, smooth ease-in and ease-out deceleration, zero camera roll. 0-1.4s: extreme close-up on [金属の微細加工エッジ・赤熱フィラメントなどの超接写] catching sharp grazing light. 1.4-4.0s: camera pulls smoothly straight backward, revealing that the surface is part of [軌道上の巨大船体・天文台主鏡・建築モノリス] set against [深宇宙・夜明けの稜線などの大空間]. 4.0-5.0s: composed wide cinema hold with vast negative space, 65mm film realism, no text.
```

## 4. 受け渡しと HTML 連携仕様
- 絵コンテ・プロンプト収録型（`--anchor 01-abstract-macro.jpg --tail 02-colossal-wide.jpg`、`loop: false`）。種明かし前の `0.0s〜2.8s` は文字を隠しておき、全貌が現れる `3.8s` で HTML 見出しを立ち上げる。
