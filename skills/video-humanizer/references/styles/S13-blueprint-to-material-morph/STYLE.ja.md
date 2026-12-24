# S13 — 白模型・設計図から実物鋼鉄への材質モーフ（`blueprint-to-material-morph`）

## 1. 本質とアンチパターン
- **本質**: 「構想・図面を引いた人間がそのまま実物を組み上げる」ことを一目で体感させる材質変容（マッチモーフ）ヒーロー（`loop: false`）。最初は机上の白い建築模型や立体折り紙・製図（`01-paper-maquette.jpg`）が映り、左から右へ光の境界線が走ると同時に、同じパース形状を保ったまま白い紙肌が実物のブラッシュドチタン・打ち放しコンクリート・灯りのともるガラス躯体（`02-real-structure.jpg`）へとシームレスに材質変化する。
- **避けること**: 開始画と終了画で建物の角度や輪郭がズレて途中が粘土のように歪むこと（必ず開始画をベースに材質と照明だけを画像編集して終了画を作り、パースを 1 対 1 で一致させる）。

## 2. 絵コンテ秒数設計とカメラ文法
- **Beat 1（`0.0s〜1.4s`）**: 自然光の下に置かれた真っ白な構造模型（`01-paper-maquette.jpg`）を 50mm レンズで映す。
- **Beat 2（`1.4s〜3.8s`、光線ワイプによる材質変化）**: カメラが 8% だけごく緩やかに前進しながら夕暮れの光と影の境界が左から右へ横切り、紙の折り目がそのまま実物の金属・石・ガラスへ変わる。
- **Beat 3（`3.8s〜5.0s`、実物定着）**: 実物の構造体（`02-real-structure.jpg`）で静かに定着する。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
# 同一パース固定の材質マッチモーフ (first_image: 01-paper-maquette.jpg -> tail_image: 02-real-structure.jpg)
50mm architectural cinema shot with a slow, steady 8% forward push-in, keeping the exact geometric perspective locked throughout. 0-1.3s: crisp matte-white architectural paper maquette of [建築・機体・構造物の白い立体模型] under soft drafting-table daylight. 1.3-3.9s: a dramatic twilight shadow-and-light boundary sweeps smoothly from left to right across the model, seamlessly transforming the white paper surfaces into real [ブラッシュドチタン・打ち放しコンクリート・ガラスなどの実物材質] without shifting the underlying geometry. 3.9-5.0s: steady hold on the real physical structure at dusk, clean negative space, no burned-in text.
```

## 4. 受け渡しと HTML 連携仕様
- 絵コンテ・プロンプト収録型（`--anchor 01-paper-maquette.jpg --tail 02-real-structure.jpg`、`loop: false`）。終了キーフレームは必ず開始キーフレームからの画像編集（材質変換）で作成して輪郭線を完全一致させる。
