import test from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../worker/index.js';

const CONFIG = `
github:
  secret: test-secret
repositories:
  Owner/Repo:
    discord: https://discord.com/api/webhooks/111/aaa
    digest: true
  Other/Repo: https://discord.com/api/webhooks/222/bbb
  Tg/Repo:
    telegram: "-100123"
  Mixed/Repo:
    discord: https://discord.com/api/webhooks/333/ccc
    telegram: "-100999"
  Bad/Repo: not-a-url
`;

test('worker loadConfig accepts object and legacy string repository mappings', () => {
  const cfg = loadConfig({ CONFIG_YML_CONTENT: CONFIG });
  assert.equal(cfg.github.secret, 'test-secret');
  assert.deepEqual(cfg.repositories['owner/repo'], { discord: 'https://discord.com/api/webhooks/111/aaa', telegram: '' });
  assert.deepEqual(cfg.repositories['other/repo'], { discord: 'https://discord.com/api/webhooks/222/bbb', telegram: '' });
  assert.deepEqual(cfg.repositories['tg/repo'], { discord: '', telegram: '-100123' });
  assert.deepEqual(cfg.repositories['mixed/repo'], { discord: 'https://discord.com/api/webhooks/333/ccc', telegram: '-100999' });
  assert.equal(cfg.repositories['bad/repo'], undefined);
});
