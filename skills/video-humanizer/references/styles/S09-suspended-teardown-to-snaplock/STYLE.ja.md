# S09 — 空中分解から一撃結合の精密エンジニアリング（`suspended-teardown-to-snaplock`）

## 1. 本質とアンチパターン
- **本質**: 設計力やハードウェア・基盤構造の緻密さを一発で見せるワンショット結合ヒーロー（`loop: false`）。無重力空間に整然と浮遊する 4〜7 個の精密モジュール・光学レンズ・チタン外装（`01-exploded-start.jpg`）の周囲をカメラが滑らかに 20 度回り込むと同時に、全パーツが一軸に沿って中心へ吸い寄せられ、一つの完成体（`02-assembled-end.jpg`）へカチッと組み上がって縁に一筋の光が走り静止する。
- **避けること**: 意味のないホログラム円環や実在しない偽の歯車を足すこと、分解と結合を往復ループさせて落ち着きを壊すこと。

## 2. 絵コンテ秒数設計とカメラ文法
- **Beat 1（`0.0s〜1.6s`）**: 漆黒のスタジオ空間に層をなして浮遊する分解パーツ群を、50mm レンズの鋭い斜光で捉えながら緩やかに回り込む。
- **Beat 2（`1.6s〜3.8s`）**: 全モジュールが単一の軸線に沿って滑らかに集まり、質量感のある精度で一つの筐体・構造体へ噛み合う。
- **Beat 3（`3.8s〜5.0s`、最終フレーム静止定着）**: カメラが `02-assembled-end.jpg` で完全停止し、面取りされた金属エッジに一筋のリムライトが走って余白を残す。

## 3. プロンプト骨格（`[...]` を自社モチーフに置換）
```text
# 開始・終了フレーム固定のワンショット結合 (first_image: 01-exploded-start.jpg -> tail_image: 02-assembled-end.jpg)
50mm anamorphic dark-studio product cinema shot, single smooth 18-degree orbital push-in that decelerates to a complete stop. 0-1.5s: [4〜6個の具体的な構成モジュール・レンズ・金属外装] float in a clean axial exploded arrangement under grazing platinum side light. 1.5-3.8s: the suspended components glide smoothly inward along a single precision axis and interlock firmly into [組み上がった完成体・モノリス・装置] with crisp mechanical precision. 3.8-5s: stable hero hold as a subtle white rim light sweeps across the brushed metal bevel against pure dark negative space, no burned-in text, clean frame.
```

## 4. 受け渡しと HTML 連携仕様
- 絵コンテ・プロンプト収録型（`generate-i2v-clip.mjs --anchor 01-exploded-start.jpg --tail 02-assembled-end.jpg`、`loop: false`）。結合が完了する `3.6s` に合わせて HTML の大見出しと導線を表示する。
