import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, createHash } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, symlinkSync, mkdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { eventBytes } from '../index.mjs';
import { encodeEnvelope, decodeEnvelope, openCircleStore } from '../store.mjs';
const hash = s => createHash('sha256').update(s).digest('hex');
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'aift-circle-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'circle.json'), owner = generateKeyPairSync('ed25519');
  const pem = owner.publicKey.export({ type: 'spki', format: 'pem' });
  const open = opts => openCircleStore(file, 'research', pem, opts);
  const make = (state, kind = 'witness', evidence = hash('public fixture'), key = owner.privateKey) => {
    const e = { circle: 'research', revision: state.revision + 1, previous: state.previous, kind, evidence };
    return encodeEnvelope({ ...e, signature: sign(null, eventBytes(e), key).toString('base64url') });
  };
  return { dir, file, pem, open, make };
}
test('signed state survives a separate Node process and duplicate retry', t => {
  const { file, pem, open, make } = fixture(t), a = open({ initialize: true });
  const wire = make(a.snapshot());
  const accepted = a.commit(wire).state;
  const before = readFileSync(file);
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', `import {openCircleStore} from ${JSON.stringify(new URL('../store.mjs', import.meta.url).href)}; const s=openCircleStore(process.argv[1],'research',process.argv[2]); console.log(JSON.stringify(s.snapshot()));`, file, pem], { encoding: 'utf8' });
  assert.equal(child.status, 0, child.stderr);
  assert.deepEqual(JSON.parse(child.stdout), accepted);
  assert.equal(open().commit(wire).duplicate, true);
  assert.deepEqual(readFileSync(file), before);
  assert.deepEqual(open().commit(make(accepted, 'withdraw')).state.evidence, []);
});
test('canonical wire rejects ambiguity and oversized input', t => {
  const { open, make } = fixture(t), a = open({ initialize: true });
  const wire = make(a.snapshot());
  assert.equal(encodeEnvelope(decodeEnvelope(wire)), wire);
  for (const bad of [' '+wire, '{"circle":"research","circle":"other"}', '['+' '.repeat(600)+']', wire.replace(',1,', ',1.0,')]) assert.throws(() => a.commit(bad));
  assert.equal(a.snapshot().revision, 0);
});
test('conflicts and forged events preserve persisted bytes', t => {
  const { file, open, make } = fixture(t), a = open({ initialize: true });
  const before = a.snapshot(), one = make(before), two = make(before, 'witness', hash('other'));
  a.commit(one); const bytes = readFileSync(file);
  assert.throws(() => a.commit(two), /CONFLICT/);
  assert.throws(() => a.commit(make(a.snapshot(), 'witness', hash('other'), generateKeyPairSync('ed25519').privateKey)), /SIGNATURE/);
  assert.deepEqual(readFileSync(file), bytes);
});
test('external checkpoint rejects an otherwise valid rolled-back prefix', t => {
  const { file, open, make } = fixture(t), a = open({ initialize: true });
  const empty = readFileSync(file), state = a.commit(make(a.snapshot())).state;
  assert.equal(open({ checkpoint: state }).snapshot().revision, 1);
  writeFileSync(file, empty);
  assert.throws(() => open({ checkpoint: state }), /CHECKPOINT_MISMATCH/);
  assert.equal(open().snapshot().revision, 0);
});
test('corrupt history, wrong owner, missing file and unsafe paths fail closed', t => {
  const { dir, file, open, make } = fixture(t);
  assert.throws(() => open(), /ENOENT/);
  const a = open({ initialize: true }); a.commit(make(a.snapshot()));
  assert.throws(() => open({ initialize: true }), /STORE_EXISTS/);
  const bytes = readFileSync(file); const wrong = generateKeyPairSync('ed25519').publicKey.export({ type: 'spki', format: 'pem' });
  assert.throws(() => openCircleStore(file, 'research', wrong), /STORE_SCHEMA/);
  const record = JSON.parse(bytes); record[3][0] = record[3][0].replace(hash('public fixture'), hash('changed'));
  writeFileSync(file, JSON.stringify(record)); assert.throws(() => open(), /SIGNATURE/);
  writeFileSync(file, Buffer.alloc(600001)); assert.throws(() => open(), /STORE_FILE/);
  unlinkSync(file); symlinkSync(join(dir, 'missing'), file);
  assert.throws(() => open({ initialize: true }), /STORE_EXISTS/); assert.throws(() => open());
  const publicDir = join(dir, 'shared'); mkdirSync(publicDir, { mode: 0o755 });
  assert.throws(() => openCircleStore(join(publicDir, 'circle'), 'research', wrong, { initialize: true }), /PRIVATE_DIRECTORY/);
});
test('existing writer lock is never silently removed', t => {
  const { file, open } = fixture(t); const a = open({ initialize: true });
  writeFileSync(file+'.lock', 'operator inspection required', { mode: 0o600 });
  assert.throws(() => a.snapshot(), /EEXIST/);
  assert.equal(readFileSync(file+'.lock','utf8'), 'operator inspection required');
});

test('mutating the caller PEM buffer cannot replace the pinned store owner', t => {
  const { file, pem, make } = fixture(t);
  const mutable = Buffer.from(pem);
  const a = openCircleStore(file, 'research', mutable, { initialize: true });
  const before = readFileSync(file);
  const replacement = generateKeyPairSync('ed25519');
  const replacementPem = replacement.publicKey.export({ type: 'spki', format: 'pem' });
  assert.equal(Buffer.byteLength(replacementPem), mutable.length);
  mutable.write(replacementPem);
  const state = a.snapshot();
  assert.throws(() => a.commit(make(state, 'witness', hash('forged replacement'), replacement.privateKey)), /SIGNATURE/);
  assert.deepEqual(readFileSync(file), before);
  assert.equal(a.commit(make(state)).state.revision, 1);
  assert.equal(openCircleStore(file, 'research', pem).snapshot().revision, 1);
});

test('duplicate recovery must complete the directory durability barrier', t => {
  const { file, pem, open, make } = fixture(t);
  const a = open({ initialize: true }), wire = make(a.snapshot());
  // Isolate builtin fault injection to a child; no production fault hook.
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import fs from 'node:fs';
    import { syncBuiltinESMExports } from 'node:module';
    import { openCircleStore } from ${JSON.stringify(new URL('../store.mjs', import.meta.url).href)};
    const [file, pem, wire] = process.argv.slice(1);
    const s = openCircleStore(file, 'research', pem);
    const realSync = fs.fsyncSync;
    let attempts = 0, fail = true;
    fs.fsyncSync = fd => {
      if (fs.fstatSync(fd).isDirectory()) {
        attempts++;
        if (fail) throw Object.assign(new Error('injected directory sync failure'), { code: 'EIO' });
      }
      return realSync(fd);
    };
    syncBuiltinESMExports();
    try {
      assert.throws(() => s.commit(wire), /injected directory sync failure/);
      assert.equal(attempts, 1);
      assert.equal(s.snapshot().revision, 1);
      const bytes = fs.readFileSync(file);
      const reopened = openCircleStore(file, 'research', pem);
      assert.throws(() => reopened.commit(wire), /injected directory sync failure/);
      assert.equal(attempts, 2);
      assert.deepEqual(fs.readFileSync(file), bytes);
      fail = false;
      const recovered = reopened.commit(wire);
      assert.equal(recovered.duplicate, true);
      assert.equal(recovered.state.revision, 1);
      assert.equal(attempts, 3);
      assert.deepEqual(fs.readFileSync(file), bytes);
    } finally {
      fs.fsyncSync = realSync;
      syncBuiltinESMExports();
    }
  `, file, pem, wire], { encoding: 'utf8', timeout: 10000 });
  assert.equal(child.status, 0, child.stderr || child.error?.message);
});
