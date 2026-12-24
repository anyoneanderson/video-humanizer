#!/usr/bin/env node
// kling-mcp-client.mjs
// Zero-dependency OAuth 2.1 PKCE + Streamable HTTP MCP client for Kling's official remote MCP server (https://kling.ai/mcp).
// Stores OAuth tokens outside any repository at ~/.config/video-humanizer/kling-oauth.json (mode 0600).
// Usage:
//   node kling-mcp-client.mjs auth
//   node kling-mcp-client.mjs list-tools
//   node kling-mcp-client.mjs upload <localFilePath>
//   node kling-mcp-client.mjs call <toolName> '<jsonArguments>'

import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const MCP_ENDPOINT = 'https://kling.ai/mcp';
const AUTH_REGISTER = 'https://kling.ai/auth/register';
const AUTH_AUTHORIZE = 'https://kling.ai/auth/authorize';
const AUTH_TOKEN = 'https://kling.ai/auth/token';
const CALLBACK_PORT = 53682;
const REDIRECT_URI = `http://127.0.0.1:${CALLBACK_PORT}/callback`;
const SCOPES = 'generation.create generation.read account.credit.read';

export function uuidv7() {
  const bytes = randomBytes(16);
  const now = BigInt(Date.now());
  bytes[0] = Number((now >> 40n) & 0xffn);
  bytes[1] = Number((now >> 32n) & 0xffn);
  bytes[2] = Number((now >> 24n) & 0xffn);
  bytes[3] = Number((now >> 16n) & 0xffn);
  bytes[4] = Number((now >> 8n) & 0xffn);
  bytes[5] = Number(now & 0xffn);
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function getTokenStorePath() {
  return process.env.KLING_MCP_TOKEN_PATH
    || join(homedir(), '.config', 'video-humanizer', 'kling-oauth.json');
}

function b64url(buf) {
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function saveStore(data) {
  const p = getTokenStorePath();
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
  chmodSync(p, 0o600);
}

export function loadStore() {
  const p = getTokenStorePath();
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

export async function authorizeKlingMcp({ openBrowser = true, timeoutMs = 180000 } = {}) {
  const existing = loadStore() || {};
  let clientId = existing.client_id;

  if (!clientId) {
    const regRes = await fetch(AUTH_REGISTER, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_name: 'video-humanizer-mcp',
        redirect_uris: [REDIRECT_URI],
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        token_endpoint_auth_method: 'none',
        scope: SCOPES,
      }),
    });
    if (!regRes.ok) {
      throw new Error(`Kling OAuth client registration failed (${regRes.status}): ${await regRes.text()}`);
    }
    const regJson = await regRes.json();
    clientId = regJson.client_id;
  }

  const verifier = b64url(randomBytes(32));
  const challenge = b64url(createHash('sha256').update(verifier).digest());
  const state = b64url(randomBytes(16));

  const authUrl = new URL(AUTH_AUTHORIZE);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  authUrl.searchParams.set('scope', SCOPES);
  authUrl.searchParams.set('code_challenge', challenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('resource', MCP_ENDPOINT);

  const codePromise = new Promise((resolveCode, rejectCode) => {
    const server = createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${CALLBACK_PORT}`);
        if (reqUrl.pathname !== '/callback') {
          res.writeHead(404).end('Not found');
          return;
        }
        const err = reqUrl.searchParams.get('error');
        const code = reqUrl.searchParams.get('code');
        const gotState = reqUrl.searchParams.get('state');
        if (err) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(`<h2>Kling MCP Authorization Error: ${err}</h2>`);
          clearTimeout(timer);
          server.close();
          rejectCode(new Error(`Kling OAuth error: ${err}`));
          return;
        }
        if (!code || gotState !== state) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('<h2>Invalid OAuth callback state or missing code.</h2>');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<!doctype html><meta charset="utf-8"><title>Kling MCP 連携完了</title><body style="font-family:sans-serif;padding:48px;background:#0b0d10;color:#f3f4f6"><h2>Kling 公式 MCP の認証が完了しました</h2><p>このタブを閉じてチャット画面へ戻ってください。</p></body>');
        clearTimeout(timer);
        server.close();
        resolveCode(code);
      } catch (e) {
        clearTimeout(timer);
        server.close();
        rejectCode(e);
      }
    });
    const timer = setTimeout(() => {
      server.close();
      rejectCode(new Error('Timed out waiting for Kling OAuth browser approval.'));
    }, timeoutMs);
    server.listen(CALLBACK_PORT, '127.0.0.1');
  });

  console.error(`Authorize Kling MCP at:\n${authUrl.toString()}`);
  if (openBrowser && process.platform === 'darwin') {
    try { execFileSync('open', [authUrl.toString()]); } catch { /* ignore */ }
  }

  const code = await codePromise;
  const form = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: clientId,
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
    resource: MCP_ENDPOINT,
  });

  const tokRes = await fetch(AUTH_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });
  if (!tokRes.ok) {
    throw new Error(`Kling OAuth token exchange failed (${tokRes.status}): ${await tokRes.text()}`);
  }
  const tokJson = await tokRes.json();
  const saved = {
    client_id: clientId,
    access_token: tokJson.access_token,
    refresh_token: tokJson.refresh_token || existing.refresh_token || null,
    token_type: tokJson.token_type || 'Bearer',
    scope: tokJson.scope || SCOPES,
    expires_at: Date.now() + (Number(tokJson.expires_in || 3600) * 1000),
  };
  saveStore(saved);
  return { authorized: true, scope: saved.scope, expires_at: saved.expires_at, store: getTokenStorePath() };
}

export async function getKlingAccessToken() {
  const store = loadStore();
  if (!store || !store.access_token) {
    throw new Error('Kling MCP is not authorized yet. Run: node kling-mcp-client.mjs auth');
  }
  if (store.expires_at && Date.now() < store.expires_at - 120000) {
    return store.access_token;
  }
  if (!store.refresh_token) return store.access_token;

  const form = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: store.client_id,
    refresh_token: store.refresh_token,
    resource: MCP_ENDPOINT,
  });
  const tokRes = await fetch(AUTH_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });
  if (!tokRes.ok) {
    throw new Error(`Kling OAuth token refresh failed (${tokRes.status}); re-run: node kling-mcp-client.mjs auth`);
  }
  const tokJson = await tokRes.json();
  const updated = {
    ...store,
    access_token: tokJson.access_token,
    refresh_token: tokJson.refresh_token || store.refresh_token,
    expires_at: Date.now() + (Number(tokJson.expires_in || 3600) * 1000),
  };
  saveStore(updated);
  return updated.access_token;
}

function parseMcpBody(text, contentType = '') {
  if (contentType.includes('text/event-stream') || /^event:|^data:/m.test(text)) {
    const messages = [];
    for (const line of text.split(/\r?\n/)) {
      if (line.startsWith('data:')) {
        const raw = line.slice(5).trim();
        if (!raw) continue;
        try { messages.push(JSON.parse(raw)); } catch { /* ignore non-JSON keepalive */ }
      }
    }
    return messages.find((m) => m.result !== undefined || m.error !== undefined) || messages[messages.length - 1] || null;
  }
  return JSON.parse(text);
}

function unwrapToolJson(toolResult) {
  if (toolResult?.isError) {
    const errText = toolResult?.content?.map((c) => c.text || '').join('\n') || JSON.stringify(toolResult);
    throw new Error(`Kling MCP tool error: ${errText}`);
  }
  const textPart = toolResult?.content?.find((c) => c.type === 'text')?.text;
  if (!textPart) return toolResult;
  try {
    return JSON.parse(textPart);
  } catch {
    return { rawText: textPart };
  }
}

export class KlingMcpSession {
  constructor(accessToken) {
    this.accessToken = accessToken;
    this.sessionId = '';
    this.nextId = 1;
    this.uploadCache = new Map();
  }

  async rpc(method, params = {}, isNotification = false) {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      Authorization: `Bearer ${this.accessToken}`,
    };
    if (this.sessionId) headers['Mcp-Session-Id'] = this.sessionId;
    const body = isNotification
      ? { jsonrpc: '2.0', method, params }
      : { jsonrpc: '2.0', id: this.nextId++, method, params };
    const res = await fetch(MCP_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    const sid = res.headers.get('mcp-session-id');
    if (sid) this.sessionId = sid;
    if (isNotification && (res.status === 202 || res.status === 204)) return null;
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`Kling MCP ${method} HTTP ${res.status}: ${text.slice(0, 500)}`);
    }
    if (!text.trim()) return null;
    const msg = parseMcpBody(text, res.headers.get('content-type') || '');
    if (msg?.error) {
      throw new Error(`Kling MCP ${method} RPC error: ${JSON.stringify(msg.error)}`);
    }
    return msg?.result ?? msg;
  }

  async connect() {
    await this.rpc('initialize', {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'video-humanizer', version: '2.0.0' },
    });
    await this.rpc('notifications/initialized', {}, true).catch(() => {});
    return this;
  }

  async listTools() {
    const res = await this.rpc('tools/list', {});
    return res?.tools || [];
  }

  async callTool(name, args = {}) {
    return await this.rpc('tools/call', { name, arguments: args });
  }

  async uploadFile(localPath, taskTraceId = uuidv7()) {
    if (/^https?:\/\//i.test(localPath)) return localPath;
    const abs = resolve(localPath);
    if (this.uploadCache.has(abs)) return this.uploadCache.get(abs);
    const st = statSync(abs);
    const ext = extname(abs).toLowerCase();
    const contentType = ext === '.png' ? 'image/png' : (ext === '.mp4' ? 'video/mp4' : 'image/jpeg');
    const ticketRes = unwrapToolJson(await this.callTool('file_upload', {
      filename: basename(abs),
      contentType,
      size: st.size,
      taskTraceId,
    }));
    const ticket = ticketRes.ticket;
    const uploadUrl = ticketRes.uploadUrl || ticketRes.upload_url;
    if (!ticket || !uploadUrl) {
      throw new Error(`Unexpected file_upload response: ${JSON.stringify(ticketRes)}`);
    }
    const buf = readFileSync(abs);
    const fd = new FormData();
    fd.append('ticket', ticket);
    fd.append('file', new Blob([buf], { type: contentType }), basename(abs));
    const upRes = await fetch(uploadUrl, { method: 'POST', body: fd });
    const upJson = await upRes.json();
    const remoteUrl = upJson?.data?.url || upJson?.url;
    if (!upRes.ok || !remoteUrl) {
      throw new Error(`Kling file upload POST failed (${upRes.status}): ${JSON.stringify(upJson)}`);
    }
    this.uploadCache.set(abs, remoteUrl);
    return remoteUrl;
  }

  async submitImageToVideo({
    startImage,
    endImage = '',
    prompt,
    duration = 5,
    resolution = '720p',
    model = 'kling-video-v4_0',
    rationale = 'Generate a silent web editorial loop anchored to art-directed keyframe stills',
    taskTraceId = uuidv7(),
  }) {
    const firstUrl = await this.uploadFile(startImage, taskTraceId);
    const inputs = [{ name: 'first_image', inputType: 'URL', url: firstUrl }];
    if (endImage) {
      const tailUrl = await this.uploadFile(endImage, taskTraceId);
      inputs.push({ name: 'tail_image', inputType: 'URL', url: tailUrl });
    }
    const args = [
      { name: 'prompt', value: String(prompt) },
      { name: 'duration', value: String(duration) },
      { name: 'resolution', value: String(resolution) },
      { name: 'imageCount', value: '1' },
    ];
    if (model === 'kling-video-v3_0') {
      args.push({ name: 'enable_audio', value: 'false' });
      args.push({ name: 'prefer_multi_shots', value: 'false' });
    }
    const subRes = unwrapToolJson(await this.callTool('image_to_video', {
      model,
      arguments: args,
      inputs,
      rationale,
      taskTraceId,
    }));
    const generationId = subRes?.generationId || subRes?.generation_id || subRes?.data?.generationId || subRes?.taskId;
    if (!generationId) {
      throw new Error(`Kling image_to_video did not return generationId: ${JSON.stringify(subRes)}`);
    }
    return { generationId: String(generationId), taskTraceId, raw: subRes };
  }

  async pollGeneration(generationId, { taskTraceId = uuidv7(), intervalMs = 6000, maxAttempts = 80 } = {}) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      if (attempt > 0) await new Promise((r) => setTimeout(r, intervalMs));
      const q = unwrapToolJson(await this.callTool('query_tasks', {
        generationId: String(generationId),
        taskTraceId,
      }));
      const status = String(q?.status || q?.taskStatus || q?.state || '').toLowerCase();
      // Extract clean video URL from any nested result array/object when finished
      const candidates = [
        ...(Array.isArray(q?.works) ? q.works : []),
        ...(Array.isArray(q?.results) ? q.results : []),
        ...(Array.isArray(q?.resources) ? q.resources : []),
        ...(Array.isArray(q?.videos) ? q.videos : []),
        q?.result,
        q?.work,
        q,
      ].filter(Boolean);

      for (const item of candidates) {
        const vidUrl = item?.urlWithoutWatermark
          || item?.video?.urlWithoutWatermark
          || item?.resource?.urlWithoutWatermark
          || item?.videoUrl
          || item?.video?.url
          || item?.resource?.url
          || (typeof item?.url === 'string' && /\.mp4|video|kling/i.test(item.url) ? item.url : '');
        if (vidUrl && /succeed|success|finish|complete|done/i.test(status || 'done')) {
          return { status, videoUrl: vidUrl, raw: q };
        }
      }
      if (/fail|error|block|cancel|reject/i.test(status)) {
        throw new Error(`Kling generation ${generationId} failed (${status}): ${JSON.stringify(q)}`);
      }
    }
    throw new Error(`Timed out polling Kling generation ${generationId}`);
  }
}

export async function withKlingMcp(fn) {
  const token = await getKlingAccessToken();
  const session = new KlingMcpSession(token);
  await session.connect();
  return await fn(session);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [cmd, arg1, arg2] = process.argv.slice(2);
  (async () => {
    if (cmd === 'auth') {
      const res = await authorizeKlingMcp({ openBrowser: true });
      console.log(JSON.stringify(res, null, 2));
    } else if (cmd === 'list-tools') {
      const tools = await withKlingMcp((s) => s.listTools());
      console.log(JSON.stringify(tools, null, 2));
    } else if (cmd === 'upload') {
      if (!arg1) throw new Error('Usage: node kling-mcp-client.mjs upload <localFilePath>');
      const url = await withKlingMcp((s) => s.uploadFile(arg1));
      console.log(JSON.stringify({ url }, null, 2));
    } else if (cmd === 'call') {
      if (!arg1) throw new Error('Usage: node kling-mcp-client.mjs call <toolName> [jsonArgs]');
      const parsed = arg2 ? JSON.parse(arg2) : {};
      const out = await withKlingMcp((s) => s.callTool(arg1, parsed));
      console.log(JSON.stringify(out, null, 2));
    } else {
      throw new Error('Usage: node kling-mcp-client.mjs <auth|list-tools|upload|call>');
    }
  })().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
