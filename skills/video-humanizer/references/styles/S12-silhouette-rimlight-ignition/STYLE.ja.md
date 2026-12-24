# S12 — 漆黒シルエットのリムライト覚醒ティザー（`silhouette-rimlight-ignition`）

## 1. 本質とアンチパターン
- **本質**: 引き算と陰影だけで圧倒的な品格を作るティザー点火ヒーロー（`loop: false`）。最初は輪郭すら見えない漆黒の画面（`01-pitch-black-start.jpg`）から始まり、一筋の鋭い縁光（リムライト）またはスラスター点火光だけが機体・建築・プロダクトの稜線をなぞるように走り、全貌の半分だけを浮かび上がらせて停止する（`02-rimlit-silhouette-end.jpg`）。
- **避けること**: 最後にスタジオ全体を明るく照らして種明かししすぎること（半分を闇に残す余白こそが主役）。

## 2. 絵コンテ秒数設計とカメラ文法
- **Beat 1（`0.0s〜1.0s`）**: 85mm 三脚完全固定。ほぼ純黒（`#040508`）の中に微かな光の起点が一つ灯る。
- **Beat 2（`1.0s〜3.8s`、稜線をなぞるリムライト走査）**: 背後の単一光源が滑らかに角度を変え、ブラッシュドチタンや玄武岩のエッジに白銀・琥珀の細い輪郭光を描き出す。
- **Beat 3（`3.8s〜5.0s`、陰影ホールド）**: `02-rimlit-silhouette-end.jpg` で光源が止まり、残りの暗い余白に英語1行見出しを立たせる。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
# 漆黒からのリムライト覚醒 (first_image: 01-pitch-black-start.jpg -> tail_image: 02-rimlit-silhouette-end.jpg)
Locked-off 85mm anamorphic dark-studio cinema shot, zero camera movement. 0-1.0s: pitch-black void with only a faint pinpoint glint in darkness. 1.0-3.9s: a single narrow grazing key light sweeps smoothly across the rear edge of [機体・建築ファサード・精密造形物], tracing its [チタン・黒曜石・カーボンなどの質感] contours in crisp platinum rim light while keeping the front face in deep sculptural shadow. 3.9-5.0s: motionless chiaroscuro hold with 50% pure black negative space, zero fill light, no burned-in text.
```

## 4. 受け渡しと HTML 連携仕様
- 絵コンテ・プロンプト収録型（`--anchor 01-pitch-black-start.jpg --tail 02-rimlit-silhouette-end.jpg`、`loop: false`）。輪郭光が描き切られる `3.4s` に合わせて HTML の英語1行コピーを表示する。
