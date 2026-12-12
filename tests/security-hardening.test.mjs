// AIFT-SECURITY-01 regression tests for outbound-request, path and command hardening.
// Run with: node --experimental-strip-types --test tests/security-hardening.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  assertSafeServiceEndpoint,
  isNonPublicAddress,
  isSafeHealthCheckPath,
  allowedServiceUrlsFromEnv,
  matchAllowedServiceUrl,
  pickHealthCheckPath,
  resolveWithinRoot,
  tokenMatches,
  requireMatch,
  BITCOIN_ADDRESS_RE,
  BLOCK_ID_RE,
  HEX64_RE,
  COINGECKO_ID_RE,
  UnsafeTargetError,
} from '../shared/security/outbound.ts';

const root = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const publicResolve = async () => ['93.184.216.34'];

test('non-public addresses are recognised', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '172.20.0.1', '192.168.1.1', '169.254.169.254',
    '100.64.0.1', '0.0.0.0', '::1', '::', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1', 'not-an-ip']) {
    assert.equal(isNonPublicAddress(ip), true, ip);
  }
  for (const ip of ['93.184.216.34', '1.1.1.1', '2606:4700:4700::1111']) {
    assert.equal(isNonPublicAddress(ip), false, ip);
  }
});

test('service endpoints must be public http(s) without credentials', async () => {
  assert.equal(await assertSafeServiceEndpoint('https://node.example.org/', { resolve: publicResolve }), 'https://node.example.org');
  const rejects = [
    'http://127.0.0.1:5432', 'http://169.254.169.254/latest/meta-data', 'http://localhost:3000',
    'http://[::1]/', 'file:///etc/passwd', 'gopher://example.org', 'https://user:pw@example.org',
    'http://metadata.google.internal/', 'not a url',
  ];
  for (const url of rejects) {
    await assert.rejects(assertSafeServiceEndpoint(url, { resolve: publicResolve }), UnsafeTargetError, url);
  }
  // DNS names that resolve to private space are rejected (any address).
  await assert.rejects(
    assertSafeServiceEndpoint('https://evil.example.org', { resolve: async () => ['93.184.216.34', '10.0.0.5'] }),
    UnsafeTargetError,
  );
  // Explicit operator allow-list permits internal service hosts.
  assert.equal(
    await assertSafeServiceEndpoint('http://chain-node:8545', { allowHosts: ['chain-node'], resolve: async () => ['10.0.0.5'] }),
    'http://chain-node:8545',
  );
});

test('health-check paths are plain absolute paths', () => {
  for (const ok of ['/health', '/api/v1/health', '/status.json']) assert.equal(isSafeHealthCheckPath(ok), true, ok);
  for (const bad of ['health', '//evil.example/x', '/../admin', '/@evil', '/x?y=1', 'http://x/']) {
    assert.equal(isSafeHealthCheckPath(bad), false, bad);
  }
});

test('service endpoints must match the operator allow-list', () => {
  const list = allowedServiceUrlsFromEnv(' https://node.example.org/ , http://chain-node:8545/rpc, ftp://x, not a url ');
  assert.deepEqual(list, ['https://node.example.org', 'http://chain-node:8545/rpc']);
  assert.equal(matchAllowedServiceUrl('https://node.example.org/', list), 'https://node.example.org');
  assert.equal(matchAllowedServiceUrl('https://NODE.example.org', list), 'https://node.example.org');
  assert.equal(matchAllowedServiceUrl('http://chain-node:8545/rpc?x=1', list), 'http://chain-node:8545/rpc');
  for (const bad of ['https://node.example.org.evil.com', 'https://node.example.org/other', 'http://node.example.org',
    'https://user:pw@node.example.org', 'http://169.254.169.254', 'nope']) {
    assert.equal(matchAllowedServiceUrl(bad, list), undefined, bad);
  }
  assert.equal(matchAllowedServiceUrl('https://node.example.org', []), undefined);
  assert.equal(pickHealthCheckPath('/healthz'), '/healthz');
  assert.equal(pickHealthCheckPath('/../admin'), '/health');
  assert.equal(pickHealthCheckPath(undefined), '/health');
});

test('content paths stay inside the permitted root'
, () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'aift-sec-'));
  assert.equal(resolveWithinRoot(base, 'site'), path.join(base, 'site'));
  assert.equal(resolveWithinRoot(base, path.join(base, 'site', 'public')), path.join(base, 'site', 'public'));
  for (const bad of ['../etc', '/etc', '/', `${base}-other`, 'a/../../x', '', 'a\0b']) {
    assert.throws(() => resolveWithinRoot(base, bad), UnsafeTargetError, JSON.stringify(bad));
  }
  fs.rmSync(base, { recursive: true, force: true });
});

test('admin token comparison fails closed', () => {
  assert.equal(tokenMatches('abc', undefined), false);
  assert.equal(tokenMatches(undefined, 'abc'), false);
  assert.equal(tokenMatches('', 'abc'), false);
  assert.equal(tokenMatches('abd', 'abc'), false);
  assert.equal(tokenMatches('abcd', 'abc'), false);
  assert.equal(tokenMatches('abc', 'abc'), true);
});

test('external API identifiers are constrained before URL interpolation', () => {
  assert.equal(requireMatch('bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq', BITCOIN_ADDRESS_RE, 'address'), 'bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq');
  assert.equal(requireMatch('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', BITCOIN_ADDRESS_RE, 'address'), '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa');
  assert.equal(requireMatch('a'.repeat(64), HEX64_RE, 'txid'), 'a'.repeat(64));
  assert.equal(requireMatch('840000', BLOCK_ID_RE, 'block'), '840000');
  assert.equal(requireMatch('bitcoin', COINGECKO_ID_RE, 'coin'), 'bitcoin');
  for (const [v, re] of [['../../admin', BITCOIN_ADDRESS_RE], ['abc/def', HEX64_RE], ['x?y', COINGECKO_ID_RE],
    ['bitcoin/../../', COINGECKO_ID_RE], ['1;2', BLOCK_ID_RE], [42, COINGECKO_ID_RE]]) {
    assert.throws(() => requireMatch(v, re, 'id'), UnsafeTargetError, String(v));
  }
});

test('gateway registry mutations require the admin guard and endpoint policy', () => {
  const src = read('api-gateway/src/blockchain-gateway.ts');
  for (const route of ["router.post('/register-service', requireGatewayAdmin",
    "router.put('/services/:serviceName', requireGatewayAdmin",
    "router.delete('/services/:serviceName', requireGatewayAdmin",
    "router.post('/services/:serviceName/health-check', requireGatewayAdmin"]) {
    assert.ok(src.includes(route), route);
  }
  assert.ok(src.includes('target = safeEndpoint(service)'), 'proxy target comes from the allow-list');
  assert.ok(src.includes('${safeEndpoint(service)}${pickHealthCheckPath('), 'health URL built from allow-list + fixed paths');
  assert.ok(src.includes('GATEWAY_ALLOWED_SERVICE_URLS'));
  assert.ok(!src.includes('target: service.endpoint'), 'proxy must not target unvalidated endpoint');
});

test('LLM callers cannot override endpoint or credentials', () => {
  const src = read('server/services/llm-service.ts');
  assert.ok(!src.includes('{ ...this.config, ...options }'));
});

test('domain hosting confines upload names and deploy paths', () => {
  const src = read('server/routes/domain-hosting-routes.ts');
  assert.ok(src.includes('safeUploadFilename(file.originalname)'));
  assert.ok(!src.includes('cb(null, file.originalname)'));
  assert.ok(src.includes('resolveWithinRoot(DOMAIN_CONTENT_ROOT'));
  assert.ok(!src.includes('path.dirname(files[0].path)'));
});

test('secure-compare test runner does not build shell command strings', () => {
  const src = read('server/scripts/testSecureCompare.js');
  assert.ok(!/execSync\(/.test(src));
  assert.ok(src.includes("execFileSync('npx', ['tsc', testFile, '--outDir', outDir]"));
});

test('legacy quantum auth and cryptography fail closed instead of manufacturing trust', async () => {
  const { requireVerifiedPostQuantum } = await import('../server/crypto/quantum/unavailable.ts');
  assert.throws(() => requireVerifiedPostQuantum(), error => error.code === 'PQC_UNAVAILABLE');
  const { QuantumSecurityService } = await import('../server/services/quantum-security-service.ts');
  const service = new QuantumSecurityService();
  const value = 'test-only-high-entropy-fixture';
  const digest = service.generateSecuritySignature(value);
  assert.equal(service.verifySecuritySignature(value, digest), true);
  assert.equal(service.verifySecuritySignature('different-value', digest), false);
  assert.equal(service.verifySecuritySignature(value, '0'.repeat(96)), false);
  assert.equal(service.verifySecuritySignature(value, 'not-a-digest'), false);
  assert.throws(() => service.generateTemporalQuantumToken(1, 'test', 1000));
  assert.equal(service.verifyTemporalQuantumToken('invalid', 'test'), null);
  const middleware = read('server/middleware/quantum-auth.ts');
  assert.doesNotMatch(middleware, /\bnext\s*\(|userId:\s*1/);
  assert.match(middleware, /status\(503\)/);
  for (const name of ['kyber', 'dilithium', 'sphincs', 'hybrid']) {
    const module = read('server/crypto/quantum/' + name + '.ts');
    assert.match(module, /isAvailable: false/);
    assert.match(module, /requireVerifiedPostQuantum/);
    assert.doesNotMatch(module, /randomBytes|createCipher|createHmac|return true/);
  }
  const routes = read('server/routes/quantum-security-routes.ts');
  assert.match(routes, /available: false/);
  assert.match(routes, /status\(503\)/);
});

test('disabled legacy payment and vault boundaries have no provider or filesystem side effects', async () => {
  const { registerQuantumSecurePaymentRoutes } = await import('../server/routes/quantum-secure-payment.ts');
  const registered = [];
  const app = { post: (route, fn) => registered.push([route, fn]), get: (route, fn) => registered.push([route, fn]) };
  registerQuantumSecurePaymentRoutes(app);
  assert.equal(registered.length, 3);
  for (const [, handler] of registered) {
    let status; let body;
    const res = { status: (value) => { status = value; return res; }, json: (value) => { body = value; } };
    handler({}, res);
    assert.equal(status, 503);
    assert.equal(body.code, 'PQC_UNAVAILABLE');
  }
  const vault = await import('../server/services/quantum-vault.ts');
  for (const op of [
    () => vault.storeApiKey(1, 'test', 'fixture'),
    () => vault.retrieveApiKey(1, 'fixture'),
    () => vault.deleteApiKey(1, 'fixture'),
    () => vault.listApiKeysForUser(1)
  ]) await assert.rejects(op, error => error.code === 'VAULT_UNAVAILABLE');
  assert.doesNotMatch(read('server/routes/quantum-secure-payment.ts'), /stripeService|openSourcePaymentService|userId:\s*1/);
  assert.doesNotMatch(read('server/services/quantum-vault.ts'), /fs\/promises|randomBytes|writeFile|unlink/);
});

test('legacy LLM credential router refuses requests before session, storage or provider access', async () => {
  const { legacyLlmCredentialsUnavailable } = await import('../server/routes/llm-credentials-unavailable.ts');
  let status; let body; const headers = {};
  const req = new Proxy({}, { get() { throw new Error('request data must not be read'); } });
  const res = { set: (key, value) => { headers[key] = value; return res; },
    status: (value) => { status = value; return res; },
    json: (value) => { body = value; return res; } };
  legacyLlmCredentialsUnavailable(req, res);
  assert.equal(status, 503);
  assert.equal(body.available, false);
  assert.equal(body.code, 'LLM_CREDENTIALS_UNAVAILABLE');
  assert.equal(headers['Cache-Control'], 'no-store');
  const source = read('server/routes/llm-api-routes.ts');
  assert.match(source, /llmApiRouter\.all\(\[/);
  assert.match(source, /\], legacyLlmCredentialsUnavailable\)/);
  assert.doesNotMatch(source + read('server/routes/llm-credentials-unavailable.ts'), /llmApiService|StorageWrapper|directAdminAuth|bcrypt|session\.|llmApiRouter\.(post|get|patch|delete)/);
});

test('legacy request validator refuses all authentication levels and untrusted fields', async () => {
  const { validateRequest } = await import('../quantum-validator/src/validator.ts');
  const unreadable = new Proxy({}, { get() { throw new Error('untrusted request data must not be read'); } });
  for (const level of [1, 2, 3, 4, 5, 0, NaN]) {
    for (const request of [{}, { signature: 'fixture', timestamp: Date.now() }, unreadable]) {
      const result = validateRequest(request, level);
      assert.equal(result.isValid, false);
      assert.equal(result.securityScore, 0);
      assert.equal(result.threatLevel, 'high');
    }
  }
  const gateway = read('api-gateway/src/index.ts');
  assert.match(gateway, /status\(503\)/);
  assert.match(gateway, /GATEWAY_AUTH_UNAVAILABLE/);
  assert.match(gateway, /listen\(port, '127\.0\.0\.1'/);
  assert.doesNotMatch(gateway, /createProxyMiddleware|validateRequest\(|X-API-Gateway-Validated|BACKEND_URL|\bnext\s*\(/);
});
