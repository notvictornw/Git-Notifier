/**
 * Cloudflare Workers entrypoint for the GitHub -> Discord/Telegram notification gateway.
 *
 * Hosted, stateless, real-time mode: one deployment receives webhooks for the
 * mapped repositories and routes each event to Discord and/or Telegram. It
 * reuses the same event formatters (src/handlers) as the Node server, so
 * embeds/messages stay consistent across modes.
 *
 * Configuration comes from the CONFIG_YML_CONTENT secret (the same YAML shape
 * as config.yml) so secrets/webhook URLs are never baked into the bundle.
 *
 * Optional environment:
 *   NOTIFY_BRANCHES  Comma-separated branches that may notify (default: main).
 */

import YAML from 'yaml';
import handlers from '../src/handlers/index.js';

const MAX_ATTEMPTS = 5;
const MAX_EMBEDS_PER_MESSAGE = 10;
const TELEGRAM_MAX = 3900;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let cachedRawConfig;
let cachedConfig;

class ConfigError extends Error {}

function asString(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

export function loadConfig(env) {
  const raw = env.CONFIG_YML_CONTENT;
  if (!raw || !raw.trim()) {
    throw new ConfigError('CONFIG_YML_CONTENT is not set on this deployment.');
  }

  if (cachedRawConfig === raw) {
    return cachedConfig;
  }

  const parsed = YAML.parse(raw);
  const secret = asString(parsed?.github?.secret);
  if (!secret) {
    throw new ConfigError('github.secret is missing in the configuration.');
  }

  const telegram = {
    botToken: asString(parsed?.telegram?.botToken || env.TELEGRAM_BOT_TOKEN),
    chatId: asString(parsed?.telegram?.chatId || env.TELEGRAM_CHAT_ID),
    threadId: asString(parsed?.telegram?.threadId || parsed?.telegram?.message_thread_id || env.TELEGRAM_THREAD_ID || env.TELEGRAM_MESSAGE_THREAD_ID)
  };

  const repositories = {};
  for (const [repo, entry] of Object.entries(parsed?.repositories ?? {})) {
    const name = String(repo || '').trim().toLowerCase();
    if (!name) continue;

    // Backward compat: "owner/repo": "https://discord-webhook"
    if (typeof entry === 'string') {
      const discord = asString(entry);
      if (discord.startsWith('https://')) repositories[name] = { discord, telegram: '', telegramThreadId: '' };
      continue;
    }

    if (!entry || typeof entry !== 'object') continue;
    const discord = asString(entry.discord || entry.webhook || entry.discordWebhook || entry.url);
    const telegramObj = entry.telegram && typeof entry.telegram === 'object' ? entry.telegram : null;
    const telegramChatId = asString(
      (telegramObj ? (telegramObj.chatId || telegramObj.chat_id) : entry.telegram) ||
      entry.telegramChatId || entry.chatId
    );
    const telegramThreadId = asString(
      (telegramObj ? (telegramObj.threadId || telegramObj.message_thread_id || telegramObj.thread_id) : '') ||
      entry.telegramThreadId || entry.threadId || entry.message_thread_id
    );
    if ((discord && discord.startsWith('https://')) || telegramChatId) {
      repositories[name] = {
        discord: discord.startsWith('https://') ? discord : '',
        telegram: telegramChatId,
        telegramThreadId
      };
    }
  }

  cachedRawConfig = raw;
  cachedConfig = {
    github: { secret },
    telegram,
    repositories,
    allowedBranches: (env.NOTIFY_BRANCHES || 'main')
      .split(',')
      .map((branch) => branch.trim())
      .filter(Boolean)
  };

  return cachedConfig;
}

const BRANCH_SCOPED_EVENTS = new Set([
  'push',
  'pull_request',
  'create',
  'delete',
  'deployment',
  'deployment_status',
  'workflow_run',
  'workflow_job'
]);

function branchOf(event, payload) {
  switch (event) {
    case 'push':
      return (payload.ref || '').startsWith('refs/heads/')
        ? payload.ref.slice('refs/heads/'.length)
        : null;
    case 'pull_request':
      return payload.pull_request?.base?.ref ?? null;
    case 'create':
    case 'delete':
      return payload.ref_type === 'branch' ? payload.ref : null;
    case 'deployment':
    case 'deployment_status':
      return payload.deployment?.ref ?? null;
    case 'workflow_run':
      return payload.workflow_run?.head_branch ?? null;
    case 'workflow_job':
      return payload.workflow_job?.head_branch ?? null;
    default:
      return undefined;
  }
}

function isAllowedBranch(event, payload, allowedBranches) {
  if (!BRANCH_SCOPED_EVENTS.has(event)) {
    return true;
  }

  const branch = branchOf(event, payload);
  return Boolean(branch) && allowedBranches.includes(branch);
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hmacHex(secret, body) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(body)));
}

function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifySignature(request, rawBody, secret) {
  const header = request.headers.get('x-hub-signature-256') || '';
  const [algorithm, signature] = header.split('=');

  if (algorithm !== 'sha256' || !signature) {
    return false;
  }

  const expected = await hmacHex(secret, rawBody);
  return constantTimeEqual(signature.toLowerCase(), expected);
}

async function postEmbeds(webhookUrl, embeds) {
  for (let start = 0; start < embeds.length; start += MAX_EMBEDS_PER_MESSAGE) {
    const chunk = embeds.slice(start, start + MAX_EMBEDS_PER_MESSAGE);
    const delivered = await postChunk(webhookUrl, chunk);
    if (!delivered) return false;
  }
  return true;
}

async function postChunk(webhookUrl, embeds) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ embeds })
      });

      if (response.ok) return true;

      if (response.status === 429 || response.status >= 500) {
        const data = await response.json().catch(() => ({}));
        const retryAfterHeader = response.headers.get('retry-after');
        let retryAfter = Number(data.retry_after ?? retryAfterHeader ?? 2);
        if (!Number.isFinite(retryAfter) || retryAfter <= 0) retryAfter = 2;
        await sleep(Math.ceil(retryAfter * 1000));
        continue;
      }

      console.error(`Discord rejected the message (${response.status}): ${await response.text().catch(() => '')}`);
      return false;
    } catch (error) {
      console.error(`Network error sending to Discord: ${error.message}`);
      if (attempt === MAX_ATTEMPTS) return false;
      await sleep(Math.pow(2, attempt) * 1000);
    }
  }

  return false;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stripEmoji(str = '') {
  return String(str).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
}

function embedsToTelegramText(embeds, repoName) {
  if (!Array.isArray(embeds) || !embeds.length) return '';
  const lines = [];
  for (const embed of embeds.slice(0, 5)) {
    const title = embed.title ? `<b>${escapeHtml(stripEmoji(embed.title))}</b>` : '';
    const desc = embed.description ? escapeHtml(stripEmoji(embed.description)).slice(0, 1200) : '';
    const url = embed.url ? `\n${escapeHtml(embed.url)}` : '';
    const fields = (embed.fields || []).slice(0, 8)
      .map((field) => `â€¢ <b>${escapeHtml(field.name || '')}:</b> ${escapeHtml(String(field.value ?? ''))}`)
      .join('\n');
    lines.push([title, desc, fields].filter(Boolean).join('\n') + url);
  }
  const header = repoName ? `<b>${escapeHtml(repoName)}</b>\n\n` : '';
  return header + lines.join('\n\nâ€”\n\n');
}

function chunkText(text, max = TELEGRAM_MAX) {
  const chunks = [];
  let remaining = String(text || '');
  while (remaining.length > max) {
    let idx = remaining.lastIndexOf('\n', max);
    if (idx < max * 0.5) idx = max;
    chunks.push(remaining.slice(0, idx));
    remaining = remaining.slice(idx);
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

async function sendTelegram(botToken, chatId, text, threadId) {
  const chunks = chunkText(text);
  for (const chunk of chunks) {
    const delivered = await sendTelegramChunk(botToken, chatId, chunk, threadId);
    if (!delivered) return false;
  }
  return true;
}

function safeTelegramToken(token) {
  const value = String(token || '').trim();
  if (!/^[0-9]+:[A-Za-z0-9_-]+$/.test(value)) throw new Error('Invalid TELEGRAM_BOT_TOKEN format');
  return value;
}

async function sendTelegramChunk(botToken, chatId, text, threadId) {
  const safeToken = safeTelegramToken(botToken);
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const payload = {
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      };
      if (threadId !== undefined && threadId !== null && String(threadId).trim() !== '') {
        const numericThreadId = Number(threadId);
        payload.message_thread_id = Number.isFinite(numericThreadId) ? numericThreadId : threadId;
      }

      const endpoint = new URL(`https://api.telegram.org/bot${safeToken}/sendMessage`);
      if (endpoint.protocol !== 'https:' || endpoint.hostname !== 'api.telegram.org') {
        throw new Error('Invalid Telegram endpoint');
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.ok) return true;

      if (response.status === 429 || response.status >= 500) {
        const retryAfter = Number(data?.parameters?.retry_after ?? response.headers.get('retry-after') ?? 2);
        await sleep(Math.ceil((Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 2) * 1000));
        continue;
      }

      console.error(`Telegram rejected the message (${response.status}): ${data?.description || ''}`);
      return false;
    } catch (error) {
      console.error(`Network error sending to Telegram: ${error.message}`);
      if (attempt === MAX_ATTEMPTS) return false;
      await sleep(Math.pow(2, attempt) * 1000);
    }
  }
  return false;
}

async function deliverNotification({ repoCfg, telegramBotToken, defaultChatId, defaultThreadId, embeds, repoName }) {
  const tasks = [];

  if (repoCfg.discord) {
    tasks.push(
      postEmbeds(repoCfg.discord, embeds).then((ok) => {
        if (!ok) console.error(`Discord delivery failed for ${repoName}`);
        return { channel: 'discord', ok };
      })
    );
  }

  const chatId = repoCfg.telegram || defaultChatId;
  const threadId = repoCfg.telegramThreadId || defaultThreadId;
  if (telegramBotToken && chatId) {
    const text = embedsToTelegramText(embeds, repoName);
    tasks.push(
      sendTelegram(telegramBotToken, chatId, text, threadId).then((ok) => {
        if (!ok) console.error(`Telegram delivery failed for ${repoName}`);
        return { channel: 'telegram', ok };
      })
    );
  }

  if (!tasks.length) return [];
  return Promise.all(tasks);
}

async function handleGithub(request, env, ctx) {
  let config;
  try {
    config = loadConfig(env);
  } catch (error) {
    console.error(error.message);
    return json({ error: 'Server Misconfigured', message: 'Notifier configuration is unavailable' }, 503);
  }

  const rawBody = await request.text();

  if (!(await verifySignature(request, rawBody, config.github.secret))) {
    console.warn('Signature validation failed');
    return json({ error: 'Unauthorized', message: 'Invalid signature' }, 401);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ error: 'Bad Request', message: 'Invalid JSON payload received' }, 400);
  }

  const event = request.headers.get('x-github-event') || '';
  const repoName = payload.repository?.full_name;

  if (!repoName) {
    return json({ error: 'Bad Request', message: 'Missing repository full_name in payload' }, 400);
  }

  const repoKey = repoName.trim().toLowerCase();
  const repoCfg = config.repositories[repoKey];
  if (!repoCfg) {
    return json({ status: 'ignored', message: 'Repository not configured in mappings' });
  }

  if (!isAllowedBranch(event, payload, config.allowedBranches)) {
    return json({
      status: 'ignored',
      message: `Event is outside ${config.allowedBranches.join(', ')}`
    });
  }

  const handler = handlers[event];
  if (!handler) {
    return json({ status: 'unhandled', message: `Event '${event}' is not supported` });
  }

  let embeds;
  try {
    embeds = handler(payload) || [];
  } catch (error) {
    console.error(`Handler for ${event} failed: ${error.message}`);
    return json({ error: 'Internal Server Error', message: 'Failed to process webhook payload' }, 500);
  }

  if (!Array.isArray(embeds) || embeds.length === 0) {
    return json({ status: 'skipped', message: 'Event did not produce any notification' });
  }

  const hasDiscord = Boolean(repoCfg.discord);
  const hasTelegram = Boolean(config.telegram.botToken && (repoCfg.telegram || config.telegram.chatId));
  if (!hasDiscord && !hasTelegram) {
    return json({ status: 'ignored', message: 'Repository has no notification target configured' });
  }

  // Respond to GitHub immediately; delivery (with retries) continues in background.
  ctx.waitUntil(
    deliverNotification({
      repoCfg,
      telegramBotToken: config.telegram.botToken,
      defaultChatId: config.telegram.chatId,
      defaultThreadId: config.telegram.threadId,
      embeds,
      repoName
    })
  );

  return json({
    status: 'success',
    message: `Notification for event '${event}' queued`,
    targets: [hasDiscord ? 'discord' : null, hasTelegram ? 'telegram' : null].filter(Boolean)
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/') {
      let configured = null;
      try {
        configured = Object.keys(loadConfig(env).repositories).length;
      } catch {
        configured = null;
      }
      return json({
        status: 'online',
        runtime: 'cloudflare-workers',
        timestamp: new Date().toISOString(),
        configuredRepositories: configured
      });
    }

    if (request.method === 'POST' && url.pathname === '/github') {
      return handleGithub(request, env, ctx);
    }

    return json({ error: 'Not Found', message: `Cannot ${request.method} ${url.pathname}` }, 404);
  }
};
