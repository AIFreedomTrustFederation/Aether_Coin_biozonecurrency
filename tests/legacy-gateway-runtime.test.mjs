// Exercise the actual standalone refusal process, either source/root-lock or
// compiled/isolated-lock. Neither profile accepts the separate registry router.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

test('standalone legacy gateway refuses synthetic requests without forwarding', { timeout: 20000 }, async (t) => {
  let upstreamHits = 0;
  const upstream = createServer((_req, res) => {
    upstreamHits++;
    res.end('unexpected upstream');
  });
  upstream.listen(0, '127.0.0.1');
  await once(upstream, 'listening');
  t.after(() => new Promise(resolve => upstream.close(resolve)));
  const upstreamUrl = 'http://127.0.0.1:' + upstream.address().port;
  const args = process.env.AIFT_GATEWAY_COMPILED === '1'
    ? [fileURLToPath(new URL('../api-gateway/dist/index.js', import.meta.url))]
    : ['--experimental-strip-types', fileURLToPath(new URL('../api-gateway/src/index.ts', import.meta.url))];
  const child = spawn(process.execPath, args, {
    env: {
      API_GATEWAY_PORT: '0',
      BACKEND_URL: upstreamUrl,
      API_BACKEND_URL: upstreamUrl,
      NODE_ENV: 'test',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const exited = new Promise(resolve => {
    child.once('exit', resolve);
    child.once('error', resolve);
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    await exited;
  });
  let stdout = '', stderr = '';
  const port = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Gateway startup timed out')), 8000);
    child.on('error', e => { clearTimeout(timer); reject(e); });
    child.on('exit', code => { clearTimeout(timer); reject(new Error('Gateway exited before readiness: ' + code)); });
    child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-8192); });
    child.stdout.on('data', chunk => {
      stdout = (stdout + chunk).slice(-8192);
      const ready = stdout.match(/loopback refusal endpoint only 127\.0\.0\.1:(\d+)\s/);
      if (ready) { clearTimeout(timer); resolve(Number(ready[1])); }
    });
  });
  assert.ok(Number.isInteger(port) && port > 0);
  const base = 'http://127.0.0.1:' + port;
  const sentinel = 'synthetic-not-a-credential';
  for (const [method, path] of [['GET', '/'], ['GET', '/api/private'], ['POST', '/api/payment'], ['OPTIONS', '/api/llm'], ['DELETE', '/api/keys']]) {
    const res = await fetch(base + path, {
      method,
      headers: { authorization: 'Bearer ' + sentinel, 'x-api-key': sentinel, origin: 'https://invalid.example' },
      ...(method === 'POST' ? { body: JSON.stringify({ token: sentinel }), headers: {
        authorization: 'Bearer ' + sentinel, 'x-api-key': sentinel, 'content-type': 'application/json',
      } } : {}),
      redirect: 'manual',
      signal: AbortSignal.timeout(3000),
    });
    assert.equal(res.status, 503, method + ' ' + path);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('location'), null);
    assert.equal(res.headers.get('x-gateway-validated'), null);
    const body = await res.text();
    assert.deepEqual(JSON.parse(body), { error: 'Legacy gateway unavailable', code: 'GATEWAY_AUTH_UNAVAILABLE' });
    assert.ok(!body.includes(sentinel));
  }
  assert.equal(upstreamHits, 0);
  assert.ok(!stdout.includes(sentinel) && !stderr.includes(sentinel));
});
