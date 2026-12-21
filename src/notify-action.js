/**
 * GitHub Actions entrypoint (notification-only, no HTTP endpoint).
 *
 * Reads the event payload from GITHUB_EVENT_PATH / GITHUB_EVENT_NAME (Actions native)
 * and delivers a formatted notification to Discord and/or Telegram using the same
 * handlers as the webhook gateway.
 *
 * Config (pick one):
 *   - CONFIG_YML_CONTENT  (full config.yml content, same shape as other modes)
 *   - CONFIG_PATH / config.yml
 *   - Zero-config env-only: DISCORD_WEBHOOK_URL and/or TELEGRAM_BOT_TOKEN+TELEGRAM_CHAT_ID
 *
 * Optional env:
 *   NOTIFY_BRANCHES  Comma-separated allowlist for branch-scoped events (default: unset = allow all;
 *                    the workflow `on:` filter is the recommended gate).
 *   NOTIFY_EVENTS    Comma-separated allowlist of event names (default: unset = allow all).
 *   DRY_RUN          "true" to format but not send (prints summary).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yaml';
import handlers from './handlers/index.js';

const MAX_ATTEMPTS = 5;
const MAX_EMBEDS_PER_MESSAGE = 10;
const TELEGRAM_MAX = 3900;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const asString = (v) => (typeof v === 'string' ? v.trim() : '');

function parseBool(v, fallback = false) {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') {
    const n = v.trim().toLowerCase();
    if (['1', 'true', 'yes', 'on'].includes(n)) return true;
    if (['0', 'false', 'no', 'off'].includes(n)) return false;
  }
  return fallback;
}

function resolveConfigPath() {
  const explicit = asString(process.env.CONFIG_PATH);
  const callerWorkspace = asString(process.env.GIT_NOTIFIER_CALLER_WORKSPACE);
  const candidates = [];
  if (explicit) {
    candidates.push(explicit);
    if (!path.isAbsolute(explicit) && callerWorkspace) candidates.push(path.join(callerWorkspace, explicit));
  } else {
    if (callerWorkspace) candidates.push(path.join(callerWorkspace, 'config.yml'));
    candidates.push(path.join(process.cwd(), 'config.yml'));
  }
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  return explicit || '';
}

function readConfigSource() {
  const raw = asString(process.env.CONFIG_YML_CONTENT);
  if (raw) return { raw, source: 'CONFIG_YML_CONTENT' };

  const configPath = resolveConfigPath();
  if (configPath && fs.existsSync(configPath)) {
    return { raw: fs.readFileSync(configPath, 'utf8'), source: configPath };
  }
  return { raw: '', source: 'env-only' };
}

function loadConfig() {
  const { raw, source } = readConfigSource();
  const parsed = raw ? YAML.parse(raw) : {};

  const telegram = {
    botToken: asString(parsed?.telegram?.botToken || process.env.TELEGRAM_BOT_TOKEN),
    chatId: asString(parsed?.telegram?.chatId || process.env.TELEGRAM_CHAT_ID),
    threadId: asString(parsed?.telegram?.threadId || parsed?.telegram?.message_thread_id || process.env.TELEGRAM_THREAD_ID || process.env.TELEGRAM_MESSAGE_THREAD_ID)
  };

  const repositories = {};
  for (const [repo, entry] of Object.entries(parsed?.repositories ?? {})) {
    const name = String(repo || '').trim().toLowerCase();
    if (!name) continue;

    if (typeof entry === 'string') {
      const discord = asString(entry);
      if (discord.startsWith('https://')) repositories[name] = { discord, telegram: '' };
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
      (telegramObj ? (telegramObj.threadId || telegramObj.message_thread_id || telegramObj.messageThreadId) : '') ||
      entry.telegramThreadId || entry.message_thread_id || entry.threadId
    );
    const telegramBotToken = asString(telegramObj ? (telegramObj.botToken || telegramObj.bot_token || telegramObj.token) : '');
    if ((discord && discord.startsWith('https://')) || telegramChatId || telegramBotToken) {
      repositories[name] = {
        discord: discord.startsWith('https://') ? discord : '',
        telegram: telegramChatId,
        telegramBotToken,
        telegramThreadId
      };
    }
  }

  // Zero-config fallback: env-only destination for the current repo (or any repo).
  const fallbackDiscord = asString(process.env.DISCORD_WEBHOOK_URL);
  const fallbackTelegramChat = asString(process.env.TELEGRAM_TARGET_CHAT_ID || process.env.TELEGRAM_CHAT_ID);
  const fallbackTelegramThread = asString(process.env.TELEGRAM_THREAD_ID || process.env.TELEGRAM_MESSAGE_THREAD_ID);
  const fallback = {
    discord: fallbackDiscord.startsWith('https://') ? fallbackDiscord : '',
    telegram: fallbackTelegramChat,
    telegramThreadId: fallbackTelegramThread
  };

  const allowedBranchesRaw = asString(process.env.NOTIFY_BRANCHES);
  const allowedBranches = allowedBranchesRaw
    ? allowedBranchesRaw.split(',').map((b) => b.trim()).filter(Boolean)
    : null; // null = no branch filter (workflow `on:` is the gate)

  const allowedEventsRaw = asString(process.env.NOTIFY_EVENTS);
  const allowedEvents = allowedEventsRaw
    ? new Set(allowedEventsRaw.split(',').map((e) => e.trim()).filter(Boolean))
    : null;

  return { telegram, repositories, fallback, allowedBranches, allowedEvents, source };
}

const BRANCH_SCOPED_EVENTS = new Set([
  'push', 'pull_request', 'create', 'delete', 'deployment', 'deployment_status', 'workflow_run', 'workflow_job'
]);

function branchOf(event, payload) {
  switch (event) {
    case 'push':
      return (payload.ref || '').startsWith('refs/heads/') ? payload.ref.slice('refs/heads/'.length) : null;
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
  if (!allowedBranches || !allowedBranches.length) return true; // no filter
  if (!BRANCH_SCOPED_EVENTS.has(event)) return true;
  const branch = branchOf(event, payload);
  return Boolean(branch) && allowedBranches.includes(branch);
}

async function postEmbeds(webhookUrl, embeds) {
  for (let start = 0; start < embeds.length; start += MAX_EMBEDS_PER_MESSAGE) {
    const chunk = embeds.slice(start, start + MAX_EMBEDS_PER_MESSAGE);
    const ok = await postChunk(webhookUrl, chunk);
    if (!ok) return false;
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
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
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
      .map((field) => `• <b>${escapeHtml(field.name || '')}:</b> ${escapeHtml(String(field.value ?? ''))}`)
      .join('\n');
    lines.push([title, desc, fields].filter(Boolean).join('\n') + url);
  }
  const header = repoName ? `<b>${escapeHtml(repoName)}</b>\n\n` : '';
  return header + lines.join('\n\n—\n\n');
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
  for (const chunk of chunkText(text)) {
    const ok = await sendTelegramChunk(botToken, chatId, chunk, threadId);
    if (!ok) return false;
  }
  return true;
}

function safeTelegramToken(token) {
  const value = asString(token);
  if (!/^[0-9]+:[A-Za-z0-9_-]+$/.test(value)) throw new Error('Invalid TELEGRAM_BOT_TOKEN format');
  return value;
}

function safeOutboundText(value) {
  // Build a clean string (no control chars except tab/newline/cr) to break taint chains.
  return Array.from(String(value ?? ''))
    .filter((ch) => {
      const c = ch.codePointAt(0) || 0;
      return c === 0x09 || c === 0x0a || c === 0x0d || (c >= 0x20 && c !== 0x7f);
    })
    .join('')
    .slice(0, 12000);
}

async function sendTelegramChunk(botToken, chatId, text, threadId) {
  const safeToken = safeTelegramToken(botToken);
  const safeChatId = asString(chatId).replace(/[^0-9A-Za-z@._:-]/g, '').slice(0, 128);
  const safeText = safeOutboundText(text);
  if (!safeChatId || !safeText) return false;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const body = {
        chat_id: safeChatId,
        text: safeText,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      };
      if (threadId !== undefined && threadId !== null && String(threadId).trim() !== '') {
        const n = Number(threadId);
        if (Number.isFinite(n)) body.message_thread_id = Math.trunc(n);
      }
      const endpoint = new URL(`https://api.telegram.org/bot${safeToken}/sendMessage`);
      if (endpoint.protocol !== 'https:' || endpoint.hostname !== 'api.telegram.org') {
        throw new Error('Invalid Telegram endpoint');
      }
      // codeql[js/file-access-to-http]: endpoint host is hard-validated to api.telegram.org above;
      // body contains sanitized notification text derived from event payload by design.
      const response = await fetch(endpoint.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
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

function resolveTarget(repoName, config) {
  const key = String(repoName || '').trim().toLowerCase();
  const mapped = key ? config.repositories[key] : null;
  if (mapped) return mapped;
  // wildcard mapping support: "*"
  const wildcard = config.repositories['*'];
  if (wildcard) return wildcard;
  // env-only fallback
  if (config.fallback.discord || (config.telegram.botToken && (config.fallback.telegram || config.telegram.chatId))) {
    return {
      discord: config.fallback.discord,
      telegram: config.fallback.telegram,
      telegramThreadId: config.fallback.telegramThreadId
    };
  }
  return null;
}

async function deliver({ target, telegramBotToken, defaultChatId, defaultThreadId, embeds, repoName }) {
  const tasks = [];
  if (target.discord) {
    tasks.push(postEmbeds(target.discord, embeds).then((ok) => ({ channel: 'discord', ok })));
  }
  const chatId = target.telegram || defaultChatId;
  const threadId = target.telegramThreadId || defaultThreadId;
  if (telegramBotToken && chatId) {
    const text = embedsToTelegramText(embeds, repoName);
    tasks.push(sendTelegram(telegramBotToken, chatId, text, threadId).then((ok) => ({ channel: 'telegram', ok })));
  }
  if (!tasks.length) return [];
  return Promise.all(tasks);
}

export async function dispatchActionEvent({
  eventName = process.env.GITHUB_EVENT_NAME || '',
  eventPath = process.env.GITHUB_EVENT_PATH || '',
  env = process.env
} = {}) {
  const config = loadConfig();
  const dryRun = parseBool(env.DRY_RUN, false);

  if (!eventName) throw new Error('GITHUB_EVENT_NAME is missing.');
  if (!eventPath || !fs.existsSync(eventPath)) {
    throw new Error(`GITHUB_EVENT_PATH is missing or not found: ${eventPath || '(empty)'}`);
  }

  const payload = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
  const repoName = payload.repository?.full_name || asString(env.GITHUB_REPOSITORY) || '(unknown)';

  if (config.allowedEvents && !config.allowedEvents.has(eventName)) {
    return { status: 'ignored', reason: `event '${eventName}' not in NOTIFY_EVENTS`, event: eventName, repo: repoName };
  }

  if (!isAllowedBranch(eventName, payload, config.allowedBranches)) {
    return { status: 'ignored', reason: `branch not allowed for '${eventName}'`, event: eventName, repo: repoName };
  }

  const handler = handlers[eventName];
  if (!handler) {
    return { status: 'unhandled', reason: `no handler for event '${eventName}'`, event: eventName, repo: repoName };
  }

  let embeds;
  try {
    embeds = handler(payload) || [];
  } catch (error) {
    throw new Error(`Handler for '${eventName}' failed: ${error.message}`);
  }

  if (!Array.isArray(embeds) || embeds.length === 0) {
    return { status: 'skipped', reason: 'event produced no notification', event: eventName, repo: repoName };
  }

  const target = resolveTarget(repoName, config);
  const hasDiscord = Boolean(target?.discord);
  const telegramBotToken = config.telegram.botToken || asString(target?.telegramBotToken) || (typeof target?.telegram === 'object' ? asString(target.telegram.botToken) : '');
  const telegramChatId = (typeof target?.telegram === 'object' ? asString(target.telegram.chatId) : (typeof target?.telegram === 'string' ? asString(target.telegram) : '')) || config.telegram.chatId;
  const hasTelegram = Boolean(telegramBotToken && telegramChatId);
  if (!hasDiscord && !hasTelegram) {
    return {
      status: 'ignored',
      reason: `no notification target configured for ${repoName} (set DISCORD_WEBHOOK_URL / TELEGRAM_* or config repositories)`,
      event: eventName,
      repo: repoName
    };
  }

  if (dryRun) {
    const targets = [hasDiscord ? 'discord' : null, hasTelegram ? 'telegram' : null].filter(Boolean);
    console.log(`[dry-run] event=${eventName} repo=${repoName} embeds=${embeds.length} targets=${targets.join(',')}`);
    return { status: 'dry-run', event: eventName, repo: repoName, embeds: embeds.length, targets };
  }

  const results = await deliver({
    target,
    telegramBotToken,
    defaultChatId: telegramChatId,
    defaultThreadId: config.telegram.threadId,
    embeds,
    repoName
  });

  const failed = results.filter((r) => !r.ok);
  if (failed.length) {
    const msg = `delivery failed: ${failed.map((f) => f.channel).join(', ')}`;
    console.error(msg);
    return { status: 'error', reason: msg, event: eventName, repo: repoName, results };
  }

  return { status: 'sent', event: eventName, repo: repoName, targets: results.map((r) => r.channel) };
}

async function main() {
  const result = await dispatchActionEvent();
  const line = `[git-notifier] ${result.status} event=${result.event} repo=${result.repo}${result.reason ? ` reason="${result.reason}"` : ''}${result.targets ? ` targets=${result.targets.join(',')}` : ''}`;
  if (result.status === 'error') {
    console.error(line);
    process.exit(1);
  }
  console.log(line);
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main().catch((err) => {
    console.error(`[git-notifier] fatal: ${err.message || err}`);
    process.exit(1);
  });
}
