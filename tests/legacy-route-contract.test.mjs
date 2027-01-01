import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import llmRouter from '../server/routes/llm-api-routes.ts';
import quantumRouter from '../server/routes/quantum-security-routes.ts';
import { listApiKeysForUser } from '../server/services/quantum-vault.ts';

test('actual mounted legacy routers refuse retired paths and preserve unknown-path fallthrough', { timeout: 20000 }, async t => {
  const app = express();
  let siblingHits = 0;
  app.use('/api/llm', llmRouter);
  app.use('/api/quantum', quantumRouter);
  // Test-only sentinels detect accidental dispatch to later mounts; never import
  // the unaudited provider/action handlers or connect to a real service.
  for (const path of ['/api/quantum/ai', '/api/quantum/monitoring']) {
    app.use(path, (_req, res) => { siblingHits++; res.status(500).end(); });
  }
  app.use('/api', (_req, res) => res.status(404).json({ code: 'NOT_FOUND' }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const base = 'http://127.0.0.1:' + server.address().port;
  const llm = ['/keys','/admin/keys','/keys/42/revoke','/admin/keys/42/access-level',
    '/admin/keys/42/usage-limit','/keys/42/usage','/keys/42/connections',
    '/admin/direct-key-generation','/keys/42/connections/7'];
  const quantum = ['/keys','/encrypt','/decrypt','/sign','/verify','/auth/token',
    '/auth/verify','/protected','/password/hash','/password/verify'];
  for (const [prefix, paths, code] of [
    ['/api/llm', llm, 'LLM_CREDENTIALS_UNAVAILABLE'],
    ['/api/quantum', quantum, 'PQC_UNAVAILABLE'],
    ['/api/quantum', ['/ai/guidance','/ai/actions','/ai/status','/monitoring/events','/monitoring/dashboard'], 'PQC_UNAVAILABLE']
  ]) {
    for (const path of paths) for (const method of ['GET','POST','PATCH','DELETE','OPTIONS','HEAD']) {
      const response = await fetch(base + prefix + path, { method, signal: AbortSignal.timeout(3000), redirect: 'manual' });
      assert.equal(response.status, 503, method + ' ' + prefix + path);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      if (method !== 'HEAD') assert.equal((await response.json()).code, code);
    }
  }
  for (const path of ['/api/llm/not-a-route','/api/llm/keys/42/unknown','/api/quantum/not-a-route']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 404);
    assert.equal((await response.json()).code, 'NOT_FOUND');
  }
  const info = await fetch(base + '/api/quantum/info');
  assert.equal(info.status, 200);
  assert.equal((await info.json()).available, false);
  const invalidInfo = await fetch(base + '/api/quantum/info', {method:'POST'});
  assert.equal(invalidInfo.status, 503);
  await invalidInfo.json();
  assert.equal(siblingHits, 0);
  await assert.rejects(() => listApiKeysForUser(1), e => e.code === 'VAULT_UNAVAILABLE');
});
