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
  Bad/Repo: not-a-url
`;

test('worker loadConfig accepts object and legacy string repository mappings', () => {
  const cfg = loadConfig({ CONFIG_YML_CONTENT: CONFIG });
  assert.equal(cfg.github.secret, 'test-secret');
  assert.equal(cfg.repositories['owner/repo'], 'https://discord.com/api/webhooks/111/aaa');
  assert.equal(cfg.repositories['other/repo'], 'https://discord.com/api/webhooks/222/bbb');
  assert.equal(cfg.repositories['bad/repo'], undefined);
});
