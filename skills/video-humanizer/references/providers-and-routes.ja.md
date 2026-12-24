# 生成プロバイダと実行パイプライン（`Kling` 公式 MCP ＆ `Veo 3.1`）

## 1. 基本プロバイダ：Kling 公式リモート MCP（`https://kling.ai/mcp`）

契約中の Kling サブスクリプションへ OAuth 2.1 PKCE で直接接続するため、ブラウザへの手動アップロードも、別途デベロッパー API 残高の購入も不要です。

### 1.1 初回登録と OAuth 認可

- Claude（`~/.claude.json`）：`"klingai": { "type": "http", "url": "https://kling.ai/mcp" }`
- Antigravity（`~/.gemini/config/mcp_config.json`、権限 `0600`）：`"klingai": { "serverUrl": "https://kling.ai/mcp" }`
- Codex（`~/.codex/config.toml`）：`[mcp_servers.klingai]` に `url = "https://kling.ai/mcp"`
- サブエージェント／スクリプト用の OAuth トークン保存（リポジトリ外の `~/.config/video-humanizer/kling-oauth.json`、権限 `0600`）：

```bash
node <skill-dir>/references/scripts/kling-mcp-client.mjs auth
```

### 1.2 `generate-i2v-clip.mjs` による一気通貫の生成・Web 最適化

ローカルのキーフレーム画像を `file_upload` で 1 回だけアップロードし、`kling-video-v4_0` の `image_to_video`（`first_image` と `tail_image` 指定）を実行、`query_tasks` で透かしなし URL（`urlWithoutWatermark`）を取得して無音 `yuv420p +faststart` へ変換し、`poster.jpg` と 12 コマ `contact-sheet.png`・`seam-check.png` まで自動生成します。

```bash
# 1. ヒーローの飛翔・航跡・材質変容（S07 / S09-S14）：開始画（--anchor）と終了画（--tail）を対で固定
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp \
  --anchor ./01-slingshot-start.jpg \
  --tail ./02-contrail-wake-end.jpg \
  --idle-prompt "65mm IMAX anamorphic sci-fi space cinema shot..." \
  --duration 5 --resolution 720p --out-dir ./video-out

# 2. 下層インライン静中動ループ（S01 / S03-S05）：開始と終了に同一アンカー画像を指定
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp \
  --anchor ./02-idle-anchor.jpg \
  --idle-prompt "Locked-off tripod shot, zero camera movement..." \
  --duration 5 --resolution 720p --out-dir ./video-out

# 3. 終了画を指定せず最終フレームで静止定着させるワンショット（S06）
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp --oneshot \
  --anchor ./01-oneshot-start.jpg \
  --idle-prompt "Locked-off 85mm shot..." \
  --duration 5 --resolution 720p --out-dir ./video-out
```

## 2. 併用プロバイダ：Google `Veo 3.1`（Gemini API / Vertex AI）

GCP に統一したい案件や建築の自然光表現では、`image` と `parameters.lastFrame`（`--tail` 指定時も自動マッピング）を使った `Veo 3.1` を同じ CLI オプションで呼び出せます。

```bash
GEMINI_API_KEY=... node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider veo \
  --anchor ./01-start.jpg --tail ./02-tail.jpg \
  --idle-prompt "50mm architectural shot..." \
  --out-dir ./video-out
```

## 3. 生成済み生動画の Web 変換（`--finalize-only`）

ホスト側の Kling MCP ツール呼び出しで直接ダウンロードした MP4 がある場合も、1 コマンドで無音 Web 用 MP4 と 12 コマ検品シートへ変換できます。

```bash
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --finalize-only --raw-idle ./downloaded.mp4 --anchor ./01-start.jpg --out-dir ./video-out
```
