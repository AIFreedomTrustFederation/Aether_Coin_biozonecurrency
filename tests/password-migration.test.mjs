// AIFT-SECURITY-01 password-hash and wallet-encryption migration tests.
// Run with: node --import tsx --test tests/password-migration.test.mjs
// The fixture was produced by the pre-migration implementation (main 7c21ff29).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Wallet } from 'ethers';
import {
  hashPassword, verifyPassword, detectPasswordHashFormat, PASSWORD_HASH_PREFIX,
} from '../shared/security/password-hash.ts';
import {
  isV2Envelope, sealWithPassphrase, openWithPassphrase, envelopeNeedsUpgrade,
} from '../client/src/core/security/wallet-kdf.ts';
import {
  encryptMessage, decryptMessage, decryptMessageWithUpgrade, legacyDecryptMessage,
} from '../client/src/utils/torusHash.ts';
import {
  unlockWalletFromStorage, decryptWalletFromStorage, recoverWalletFromEncryptedKey,
} from '../client/src/utils/torusWallet.ts';
import {
  encryptPrivateKey, decryptPrivateKey, createKeystore, restoreFromKeystore,
} from '../client/src/core/blockchain/crypto/wallet.ts';

const root = path.resolve(import.meta.dirname, '..');
const fx = JSON.parse(fs.readFileSync(path.join(root, 'tests/fixtures/legacy-wallet-crypto.json'), 'utf8'));
const WRONG = 'definitely not the passphrase';

test('server: legacy hash verifies and is transparently upgraded to scrypt v1', async () => {
  assert.equal(detectPasswordHashFormat(fx.legacyPasswordHash), 'legacy-sha512-sha3');
  const r = await verifyPassword(fx.passphrase, fx.legacyPasswordHash);
  assert.equal(r.valid, true);
  assert.equal(r.needsRehash, true);
  assert.ok(r.upgradedHash.startsWith(PASSWORD_HASH_PREFIX));
  const again = await verifyPassword(fx.passphrase, r.upgradedHash);
  assert.deepEqual({ valid: again.valid, needsRehash: again.needsRehash, format: again.format }, { valid: true, needsRehash: false, format: 'scrypt-v1' });
  assert.equal(again.upgradedHash, undefined);
});

test('server: wrong password fails for legacy and new formats without an upgrade', async () => {
  const legacy = await verifyPassword(WRONG, fx.legacyPasswordHash);
  assert.equal(legacy.valid, false);
  assert.equal(legacy.upgradedHash, undefined);
  const h = await hashPassword('correct horse battery staple');
  const r = await verifyPassword(WRONG, h);
  assert.equal(r.valid, false);
  assert.equal(r.upgradedHash, undefined);
});

test('server: new hashes are salted scrypt with the policy parameters', async () => {
  const a = await hashPassword('same password');
  const b = await hashPassword('same password');
  assert.notEqual(a, b);
  assert.match(a, /^\$aether-scrypt\$v=1\$ln=17,r=8,p=1\$[A-Za-z0-9_-]{22}\$[A-Za-z0-9_-]{43}$/);
  assert.equal((await verifyPassword('same password', a)).valid, true);
});

test('server: weaker scrypt parameters are rehashed; hostile parameters are rejected', async () => {
  const weak = await hashPassword('pw-weak', { ln: 14, r: 8, p: 1, keyLen: 32, saltLen: 16 });
  const r = await verifyPassword('pw-weak', weak);
  assert.equal(r.valid, true);
  assert.ok(r.upgradedHash.includes('ln=17,'));
  const hostile = weak.replace('ln=14', 'ln=30');
  assert.equal((await verifyPassword('pw-weak', hostile)).valid, false);
  assert.equal((await verifyPassword('pw', 'garbage')).valid, false);
});

test('client: v2 envelope round-trips, rejects wrong passphrase and tampering', () => {
  const env = sealWithPassphrase('secret payload', 'pass-1');
  assert.ok(isV2Envelope(env));
  assert.equal(openWithPassphrase(env, 'pass-1'), 'secret payload');
  assert.throws(() => openWithPassphrase(env, WRONG), /Incorrect passphrase/);
  const parts = env.split(':');
  parts[8] = Buffer.from('tampered ciphertext!').toString('base64');
  assert.throws(() => openWithPassphrase(parts.join(':'), 'pass-1'), /Incorrect passphrase|corrupted/);
  assert.equal(envelopeNeedsUpgrade(env), false);
  assert.equal(envelopeNeedsUpgrade(fx.legacyEncryptedPrivateKey), true);
});

test('client: legacy-encrypted private key decrypts and re-encrypts under v2', () => {
  const legacyPk = legacyDecryptMessage(fx.legacyEncryptedPrivateKey, fx.passphrase);
  assert.equal(new Wallet(legacyPk).address, fx.address);
  assert.equal(decryptMessage(fx.legacyEncryptedPrivateKey, fx.passphrase), legacyPk);
  const { plaintext, upgraded } = decryptMessageWithUpgrade(fx.legacyEncryptedPrivateKey, fx.passphrase);
  assert.equal(plaintext, legacyPk);
  assert.ok(isV2Envelope(upgraded));
  assert.equal(decryptMessage(upgraded, fx.passphrase), legacyPk);
  assert.equal(decryptMessageWithUpgrade(upgraded, fx.passphrase).upgraded, null);
  assert.equal(decryptMessage(upgraded, WRONG), '');
});

test('client: new encryptMessage output is v2 and never the legacy format', () => {
  const c = encryptMessage('hello', 'pw');
  assert.ok(isV2Envelope(c));
  assert.equal(decryptMessage(c, 'pw'), 'hello');
  assert.equal(legacyDecryptMessage(c, 'pw'), '');
});

test('client: legacy wallet storage unlocks, keeps the same address, and migrates', () => {
  const { wallet, migratedStorage } = unlockWalletFromStorage(fx.legacyEncryptedWalletStorage, fx.passphrase);
  assert.equal(wallet.address, fx.address);
  assert.equal(new Wallet(wallet.privateKey).address, fx.address);
  assert.ok(isV2Envelope(wallet.encryptedPrivateKey));
  assert.ok(isV2Envelope(migratedStorage));
  // The migrated blob unlocks to the same wallet and needs no further migration.
  const second = unlockWalletFromStorage(migratedStorage, fx.passphrase);
  assert.equal(second.wallet.address, fx.address);
  assert.equal(second.wallet.privateKey, wallet.privateKey);
  assert.equal(second.migratedStorage, null);
  assert.equal(decryptWalletFromStorage(fx.legacyEncryptedWalletStorage, fx.passphrase).address, fx.address);
});

test('client: wrong passphrase never unlocks legacy or migrated wallet storage', () => {
  assert.throws(() => unlockWalletFromStorage(fx.legacyEncryptedWalletStorage, WRONG), /Failed to decrypt/);
  const { migratedStorage } = unlockWalletFromStorage(fx.legacyEncryptedWalletStorage, fx.passphrase);
  assert.throws(() => unlockWalletFromStorage(migratedStorage, WRONG), /Failed to decrypt/);
  assert.throws(() => recoverWalletFromEncryptedKey(fx.legacyEncryptedPrivateKey, WRONG), /Incorrect passphrase/);
});

test('client: recovering from a legacy encrypted key returns a v2 re-encryption', () => {
  const w = recoverWalletFromEncryptedKey(fx.legacyEncryptedPrivateKey, fx.passphrase);
  assert.equal(w.address, fx.address);
  assert.ok(isV2Envelope(w.encryptedPrivateKey));
});

test('client: private-key encryption and keystores are real and recoverable', () => {
  const w = Wallet.createRandom();
  const enc = encryptPrivateKey(w.privateKey, 'pw');
  assert.equal(decryptPrivateKey(enc, 'pw'), w.privateKey);
  assert.throws(() => decryptPrivateKey(enc, WRONG));
  assert.throws(() => decryptPrivateKey('ab'.repeat(32), 'pw'), /one-way digest/);
  const ks = createKeystore({ address: w.address, privateKey: w.privateKey, balance: 0 }, 'pw');
  const parsed = JSON.parse(ks);
  assert.equal(parsed.version, 3);
  assert.equal((parsed.Crypto ?? parsed.crypto).kdf, 'scrypt');
  assert.equal((parsed.Crypto ?? parsed.crypto).kdfparams.n, 131072);
  const restored = restoreFromKeystore(ks, 'pw');
  assert.equal(restored.address, w.address);
  assert.equal(restored.privateKey, w.privateKey);
  assert.throws(() => restoreFromKeystore(ks, WRONG), /Error restoring wallet/);
});

test('client: legacy simulated keystores restore their address exactly as before', () => {
  const legacy = JSON.stringify({ version: 3, id: 'abcd1234', address: 'a4a8228f29d09a35d05a347b60b1a87265f6d858',
    crypto: { ciphertext: 'cd'.repeat(32), cipherparams: { iv: 'ef'.repeat(8) }, cipher: 'aes-128-ctr', kdf: 'scrypt',
      kdfparams: { dklen: 32, salt: '01'.repeat(32), n: 262144, r: 8, p: 1 }, mac: '23'.repeat(32) } });
  assert.deepEqual(restoreFromKeystore(legacy, 'anything'), { address: '0xa4a8228f29d09a35d05a347b60b1a87265f6d858', balance: 0 });
});

test('migrated modules do not log or derive keys from bare SHA-256 of passwords', () => {
  const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
  for (const f of ['client/src/core/wallet/WalletConnector.ts', 'client/src/core/fractal-storage/FractalStorage.ts']) {
    assert.doesNotMatch(read(f), /SHA256\(encryptionKey\)/, f);
  }
  assert.doesNotMatch(read('client/src/core/blockchain/crypto/wallet.ts'), /HmacSHA256\(privateKey, password\)|SHA256\(password/);
  assert.doesNotMatch(read('server/services/mysterion-ai.ts'), /createHash\('sha256'\)\.update\(apiKey\)/);
  for (const f of ['shared/security/password-hash.ts', 'client/src/core/security/wallet-kdf.ts']) {
    assert.doesNotMatch(read(f), /console\.(log|info|warn|error)/, f);
  }
});

test('server: API-key security signatures use salted scrypt, not fast digests', async () => {
  const { QuantumSecurityService } = await import('../server/services/quantum-security-service.ts');
  const svc = new QuantumSecurityService();
  const a = svc.generateSecuritySignature('llm_quantum_deadbeef_' + 'a'.repeat(32));
  const b = svc.generateSecuritySignature('llm_quantum_deadbeef_' + 'a'.repeat(32));
  assert.match(a, /^[0-9a-f]{96}$/);
  assert.notEqual(a, b);
});
