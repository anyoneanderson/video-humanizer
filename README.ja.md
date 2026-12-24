# video-humanizer

[English](README.md) | 日本語 | [ライブカタログ（GitHub Pages）](https://anyoneanderson.github.io/video-humanizer/)

Web サイトのヒーロー映像と下層セクションの静中動（`静中動`）映像を設計から事前合意、生成、検品まで一貫して扱い、`ffprobe` と HTML 埋め込み検査の 8 規則が違反 0 件（`FAIL 0`）を返すまで納品を止めるエージェントスキルであり、単体でも `landing-humanizer` から呼び出す映像担当としても、Claude Code、Codex CLI、Google Antigravity（`agy`）、Cursor など `SKILL.md` を読むエージェントであれば追加設定なしで動きます。

コーディングエージェントや動画生成モデルに Web 用の映像をそのまま任せると、どのセクションでも落ち着きなくカメラが浮遊し、煙や金属で描かせた社名の綴りが動画ピクセル内で崩れ、終端フレームから先頭フレームへ戻る境目で画面が跳ね、音声トラックを残した 25 MB 超のファイルがモバイルの自動再生を止め、構図や軌道の合意がないまま Kling や Veo の有料クレジットを消費してしまいがちです。かといって「三脚固定で水面だけ揺らす」といった控えめな規則をページ全体へ一律に当てれば、今度は第一印象を決めるヒーローまで環境映像のように小さくなってしまいます。

`video-humanizer` は役割の異なる映像を 2 階層に分けており、単一軸のカメラ移動と開始画から終端画への状態変化に HTML と SVG のロゴ結晶化を組み合わせたヒーロー映像 10 種（`S02`、`S04`、`S07`〜`S14`）と、三脚固定で画面の 8 割から 9 割を静止させる下層用の静中動 4 種（`S01`、`S03`、`S05`、`S06`）を別々の規則で扱う設計です。動画生成クレジットを 1 クレジットも使う前に `build-video-storyboard.mjs` で 60fps の `<canvas>` 動く絵コンテを出して人間の合意を取り、合意後の第 2 パスでは Kling 公式リモート MCP（`https://kling.ai/mcp`）または Google Veo 3.1 に開始フレーム（`first_image`）と終端フレーム（`tail_image`）を渡して無音 MP4 を書き出し、12 コマ検品シートと `video-humanizer-check.mjs` の検査を通過したものだけを納品対象とします。

![ヒーロー映像 4 種の比較：S07 航跡からの HTML ロゴ結晶化、S02 軌道上の鍛冶職人ループ、S10 中央開口部の通り抜け、S14 建築空間の 90 度重力ロール](docs/images/hero-cinema-showcase.png)

## 導入方法

`skills` CLI を使っている環境であれば、次の 1 コマンドでグローバルに導入できます。

```bash
npx skills add anyoneanderson/video-humanizer -g -y
```

Claude Code のプラグインとして使う場合は、マーケットプレイスを指定すれば単体で登録が完了します。

```bash
claude plugin install video-humanizer --marketplace anyoneanderson/video-humanizer
```

Codex CLI で使う場合は、同梱のスキルインストーラにこのリポジトリのパスを渡すだけで使える状態になります。

```text
$skill-installer install https://github.com/anyoneanderson/video-humanizer/tree/main/skills/video-humanizer
```

## 2 パス運用と 0 クレジット動く絵コンテ合意ゲート

### 第 1 パス：クレジット消費ゼロの `<canvas>` 動く絵コンテ（`design` 段階）

コンセプト案を比較する第 1 パス（`landing-humanizer` の `design` 比較ボードを含む）では有料の動画生成 API 呼び出しを禁じており、`build-video-storyboard.mjs` がカット設計 JSON から単体で動く 60fps の `<canvas>` 絵コンテ（`storyboard.html`）を組み立てます。ブラウザ上で再生や秒数スクラブを行いながら、動きのベクトル矢印と静止領域マスク（75〜90% の固定領域と 10〜25% の運動領域）の表示を切り替え、HTML 見出しや公式ロゴが凝結する秒数とカタログ同梱の `demo.mp4` を並べて確認したうえで合意記録を Markdown や JSON へ保存する仕組みです。`S10` の前景開口枠や `S14` の消失点を画面正中央の `(50%, 50%)` に置くといった光学条件も第 1 パスの静止画に織り込んでおくため、合意した後に構図を描き直す手戻りが起きず、実物の 4 カット絵コンテは [GitHub Pages のライブデモ](https://anyoneanderson.github.io/video-humanizer/storyboard/) でそのまま触れます。

```bash
node skills/video-humanizer/references/scripts/build-video-storyboard.mjs \
  --plan ./video-plan.json \
  --out ./storyboard.html
```

![build-video-storyboard.mjs が出力する第 1 パスの 0 クレジット動く絵コンテ画面](docs/images/moving-storyboard-gate.png)

### 第 2 パス：開始画と終端画を固定した Kling MCP と Veo 3.1 生成および 12 コマ検品

動く絵コンテで造形と軌道の合意が取れたら、ループ映像には先頭と末尾を一致させる `--anchor` を、飛翔や変容の単発映像（`S07`、`S09`〜`S14`）には開始画から編集した背景一致の `--tail` を添えて第 2 パスの本生成へ進みます。外部パッケージを使わない `kling-mcp-client.mjs` が OAuth 2.1 PKCE で `https://kling.ai/mcp` と直接通信し、`generate-i2v-clip.mjs` が `ffmpeg` で音声なしの H.264 `yuv420p +faststart` に正規化するので、あとは `build-contact-sheet.mjs` が出す `4×3` の 12 コマ一覧（`contact-sheet.png`）と終端および先頭フレームの並列比較画像（`seam-check.png`）を目視検品する流れになります。

```bash
# Kling 公式リモート MCP（https://kling.ai/mcp）への初回 OAuth 2.1 PKCE 認証
node skills/video-humanizer/references/scripts/kling-mcp-client.mjs auth

# 開始画と終端画を固定したヒーロー映像生成（Google Veo 3.1 は --provider veo）
node skills/video-humanizer/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp \
  --anchor ./01-slingshot-start.jpg \
  --tail ./02-contrail-wake-end.jpg \
  --idle-prompt "65mm IMAX anamorphic sci-fi space cinema shot..." \
  --out-dir ./video-out

# 4x3 の 12 コマ検品シートと終端・先頭フレーム比較画像を抽出
node skills/video-humanizer/references/scripts/build-contact-sheet.mjs \
  --video ./video-out/idle.mp4 \
  --out-dir ./video-out
```

## 2 階層 14 種の映像スタイル（ヒーロー 10 種と下層静中動 4 種）

圧縮予算やループ継ぎ目、航跡からの HTML ロゴ結晶化を実ファイルで検証する基幹の 7 種（`S01`〜`S07`）には再生可能な `demo.mp4` を同梱する一方、`S08`〜`S14` はリポジトリ容量を膨らませずに演出の選択肢を広げるため 4 ビート秒数設計とプロンプト骨格および HTML 重ね合わせ仕様として収録しており、全 14 種の映像プレビューとプロンプトは [GitHub Pages のライブカタログ](https://anyoneanderson.github.io/video-humanizer/) で一覧できます。

### 第 1 階層：ヒーロー主役映像 10 種（`S02`、`S04`、`S07`〜`S14`）

| ID | 型名 | 演出の仕掛けとカメラ文法 | キーフレーム構成 | 同梱素材 |
| --- | --- | --- | --- | --- |
| `S07` | `contrail-wake-signature-reveal` | 逆光の環惑星を背に双発旗艦が Z 字旋回で深宇宙へ離脱し、残った 2 条の航跡雲から HTML と SVG の公式ロゴが単独で結晶化する | 開始画から航跡終端画（`loop: false`） | 実動画 `demo.mp4` |
| `S08` | `stage-entry-to-seated-loop` | 無人の椅子や舞台へ主役が歩いて入って座る導入（`entry.mp4`）を 1 回流した直後、座ったまま呼吸する待機ループ（`idle.mp4`）へ切り替える | 無人から着座、以後は着座ループ | 絵コンテとプロンプト |
| `S02` | `entry-dolly-to-still-loop` | 地球軌道上で赤熱した鋼を打つ宇宙服の鍛冶職人と無重力の火花のように、異質な 2 世界を同じ画面に同居させる定点ループ | 基準画と終端画を一致（`loop: true`） | 実動画 `demo.mp4` |
| `S04` | `still-subject-flowing-world` | 中央の人物、建築、モノリス、器を静止させたまま、背後の雲海、霧、星、都市の光跡だけを流して時間の対比を作る | カメラ移動 0%、主役静止と背景 25〜45% 流動 | 実動画 `demo.mp4` |
| `S09` | `suspended-teardown-to-snaplock` | 無重力に浮遊していた 4〜7 個の精密部品やレンズが 18 度回り込みながら一軸へ集まり、一つの完成体へ結合して輪郭光が走る | 分解浮遊画から完成結合画（`loop: false`） | 絵コンテとプロンプト |
| `S10` | `aperture-passthrough-portal` | 中央に置いた手元の製図器具、歯車、建築スリットの開口部を 28mm カメラが前進して通り抜け、奥の成層圏や巨大施設へワンカットで抜ける | 前景開口部から大空間（`loop: false`） | 絵コンテとプロンプト |
| `S11` | `macro-to-cosmos-pullback-reveal` | 正体不明の金属継ぎ目や結晶の超接写から Z 軸に沿って真っ直ぐ引くと、巨大宇宙船の装甲や電波望遠鏡の一部だと判明する | 超接写から大全景（`loop: false`） | 絵コンテとプロンプト |
| `S12` | `silhouette-rimlight-ignition` | 漆黒の暗闇から一筋の輪郭光や点火光だけが被写体の稜線を半分だけなぞり、見出し文字を置くための暗い余白を画面の 50% に残す | 漆黒画から輪郭 50% 点灯（`loop: false`） | 絵コンテとプロンプト |
| `S13` | `blueprint-to-material-morph` | 机上の白い建築紙模型に左から右へ光線が走ると、輪郭と遠近法を 1 ピクセルもずらさずに実物のチタン装甲やガラス躯体へ材質が変わる | 白模型から実物金属躯体（`loop: false`） | 絵コンテとプロンプト |
| `S14` | `architectural-gravity-shift` | 画面中央 `(50%, 50%)` の消失点を軸に建築回廊が 90 度ロールし、垂直だった石壁と水面が新しい水平線へ入れ替わる | 垂直壁面から新地平線（`loop: false`） | 絵コンテとプロンプト |

### 第 2 階層：下層セクションの静中動と窓背面 4 種（`S01`、`S03`、`S06`、`S05`）

| ID | 型名 | 配置場所と静止・運動の面積比 | カメラと再生規則 | 同梱素材 |
| --- | --- | --- | --- | --- |
| `S01` | `living-still-cinemagraph` | 下層の `<img>` 枠置換（`V13`、`C07`、`X07`）：石台や開いた装丁本の 80〜90% を静止させ、左ページ写真内の海面や水盤の 10〜20% だけを揺らす | 三脚固定 0%（`loop: true`、操作 UI と暗幕なし） | `demo.mp4` と `demo-pool.mp4` |
| `S03` | `wide-context-macro-pip` | 工房や技術の紹介章：背面の広い建築空間を固定したまま、白フチの縦長 85mm 手元接写窓を前面に重ねる二層構成 | 背景と小窓とも移動 0%（`loop: true`） | 実動画 `demo.mp4` |
| `S06` | `oneshot-resolve-hold` | 左右分割の粘着ステージ（`X06`）：3〜5 秒の機構ロック、光線スリット、注ぎ動作を画面到達時に 1 回だけ再生し、最終フレームで静止保持する | 三脚固定 0%（`loop: false`、1 回再生で定着） | 実動画 `demo.mp4` |
| `S05` | `foreground-bokeh-breathing` | 85mm 浅被写界深度で前ボケの葉や光だけが揺れる縦長カード（`V13`）、または多角形の紙スリット窓（`X08`）の背面で共有再生する光跡面 | カメラ移動 0%（`loop: true`） | 実動画 `demo.mp4` |

![下層セクションの静中動（S01、S03）と 12 コマ展開シートおよびループ継ぎ目検品](docs/images/living-still-proof.png)

## 8 規則の映像と HTML 埋め込みチェッカー（`video-humanizer-check.mjs`）

生成した MP4 と埋め込み先の HTML には外部依存なしの検査スクリプトを掛け、終了コード `0`（`FAIL 0`）が返るまで修正してから納品する運用を `SKILL.md` で強制しているため、Node.js と `ffmpeg` があれば手元でも CI でも同じ基準で検査できます。

```bash
node skills/video-humanizer/references/scripts/video-humanizer-check.mjs \
  --kind web-hero \
  ./video-out/idle.mp4 \
  --html ./index.html

# 下層の静中動ループ映像（2.5 MB 目標、先頭と終端フレームの輝度差検査つき）を検証する場合
node skills/video-humanizer/references/scripts/video-humanizer-check.mjs \
  --kind living-still --loop \
  ./video-out/living-still.mp4 \
  --html ./index.html
```

| 規則 ID | 機械検出する違反内容と基準 |
| --- | --- |
| `video-codec-not-web-safe` | ブラウザ非互換のコーデックや 10bit ピクセル形式を拒否し、`h264`（`yuv420p` かつ `+faststart`）、`vp9`、`av1` を要求する |
| `web-video-unmuted-audio` | 音声ストリームが残った動画を拒否し、自動再生の失敗と容量増加を防ぐため無音化（`-an`）を強制する |
| `web-video-file-overbudget` | ヒーロー映像は 4.0 MB 以下（上限 6.0 MB）、下層の静中動は 2.5 MB 以下（上限 4.0 MB）の容量予算を検査する |
| `video-duration-out-of-range` | 2 秒未満のちらつき動画や 16 秒を超える長尺動画を拒否し、Web 用の 2.5〜15.0 秒（推奨 4〜6 秒）に収める |
| `missing-poster-or-contact-sheet` | 初期描画と視差効果軽減（`prefers-reduced-motion`）用の `poster.jpg`、およびフレーム検品用の `contact-sheet.png` の欠落を検出する |
| `loop-seam-mismatch` | `--loop` 指定時に先頭フレームと最終フレームの輝度差を比較し、目視で跳ねが分かる継ぎ目ずれ（差分 38 超）を失敗にする |
| `inline-living-still-chrome-slop` | `[data-living-still]` や `.living-still` 枠内に置かれた標準 `<video controls>`、暗幕スクリム、見出し、ボタンの重ね合わせを拒否する |
| `excessive-simultaneous-autoplay` | `IntersectionObserver`（`[data-inview-video]`）による画面外停止なしに 4 本以上の `<video autoplay>` を同時再生するページを拒否する |

## リポジトリ自身のテスト

14 スタイルの日英仕様書（`STYLE.md` と `STYLE.ja.md`）の見出し整合や同梱 MP4（`S01`〜`S07`）の `ffprobe` 品質とループ継ぎ目、第 1 パスの動く絵コンテ生成、チェッカーの異常系フィクスチャを編集したときは、次のスクリプトで一括検証できます。

```bash
bash skills/video-humanizer/references/scripts/tests/run_tests.sh
```

## 関連スキルとライセンス

`video-humanizer` は用途ごとに役割を分けた humanizer シリーズの一つであり、他の画面種別や日本語文章の品質検査スキルも公開しています。

- [anyoneanderson/landing-humanizer](https://github.com/anyoneanderson/landing-humanizer)（101 種の空間、視覚、演出パーツと採寸済み 10 トークン系統で日本語のランディングページやコーポレートサイトを組むスキル）
- [anyoneanderson/dashboard-humanizer](https://github.com/anyoneanderson/dashboard-humanizer)（12 種の画面骨格、21 種の部分ブロック、採寸済み 11 トークン系統で日本語の業務管理画面とダッシュボードを組むスキル）
- [anyoneanderson/agent-skills](https://github.com/anyoneanderson/agent-skills) 収録の `copywriting-humanizer` と `ja-humanizer`（日本語の Web コピーライティングと、PR、Issue、設計書、解説記事から生成 AI 特有の語彙と文体癖を取り除く文章編集スキル）

ライセンスはすべて [MIT License](LICENSE) です。
