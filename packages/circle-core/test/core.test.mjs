import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, createHash } from 'node:crypto';
import { createCircle, eventBytes } from '../index.mjs';
const keys = () => generateKeyPairSync('ed25519');
const hash = s => createHash('sha256').update(s).digest('hex');
const publicKey = k => k.publicKey.export({ type: 'spki', format: 'pem' });
const signed = (event, key) => ({ ...event, signature: sign(null, eventBytes(event), key.privateKey).toString('base64url') });
function fixture() {
  const owner = keys(), circle = createCircle('research', publicKey(owner));
  const next = (kind = 'witness', evidence = hash('public fixture')) => ({ circle: 'research', revision: circle.snapshot().revision + 1, previous: circle.snapshot().previous, kind, evidence });
  return { owner, circle, next };
}
test('two independent instances converge on signed witness and withdrawal', () => {
  const { owner, circle, next } = fixture();
  const other = createCircle('research', publicKey(owner));
  const add = signed(next(), owner);
  circle.apply(add); other.apply(JSON.parse(JSON.stringify(add)));
  const remove = signed(next('withdraw'), owner);
  circle.apply(remove); other.apply(remove);
  assert.deepEqual(circle.snapshot(), other.snapshot());
  assert.equal(circle.snapshot().revision, 2);
  assert.deepEqual(circle.snapshot().evidence, []);
  assert.equal(circle.apply(add).duplicate, true);
  assert.equal(circle.snapshot().revision, 2);
});
test('forgery and tampering do not change state', () => {
  const { owner, circle, next } = fixture(), before = circle.snapshot();
  assert.throws(() => circle.apply(signed(next(), keys())), /SIGNATURE/);
  const good = signed(next(), owner);
  assert.throws(() => circle.apply({ ...good, evidence: hash('changed') }), /SIGNATURE/);
  assert.throws(() => circle.apply({ ...good, signature: good.signature + '=' }), /SIGNATURE/);
  assert.deepEqual(circle.snapshot(), before);
});
test('cross-circle, revision gaps and conflicting prior commitments fail closed', () => {
  const { owner, circle, next } = fixture(), before = circle.snapshot();
  assert.throws(() => circle.apply(signed({ ...next(), circle: 'other' }, owner)), /AUDIENCE/);
  assert.throws(() => circle.apply(signed({ ...next(), revision: 2 }, owner)), /CONFLICT/);
  assert.throws(() => circle.apply(signed({ ...next(), previous: hash('wrong') }, owner)), /CONFLICT/);
  assert.deepEqual(circle.snapshot(), before);
});
test('strict nonmonetary schema and bounded fields', () => {
  const { owner, circle, next } = fixture();
  for (const bad of [{ kind: 'mint' }, { revision: 1.1 }, { revision: 1025 }, { evidence: 'private text' }, { amount: 1 }]) {
    assert.throws(() => signed({ ...next(), ...bad }, owner));
  }
  assert.throws(() => circle.apply({ ...signed(next(), owner), authority: true }), /SCHEMA/);
  assert.throws(() => createCircle('research', publicKey(generateKeyPairSync('rsa', { modulusLength: 2048 }))), /KEY_TYPE/);
  assert.equal(circle.snapshot().revision, 0);
});
test('conflicting signed events and invalid evidence transitions cannot mutate', () => {
  const { owner, circle, next } = fixture();
  assert.throws(() => circle.apply(signed(next('withdraw'), owner)), /EVIDENCE_STATE/);
  const one = signed(next(), owner), two = signed(next('witness', hash('other')), owner);
  circle.apply(one);
  assert.throws(() => circle.apply(two), /CONFLICT/);
  assert.throws(() => circle.apply(signed(next(), owner)), /EVIDENCE_STATE/);
  assert.equal(circle.snapshot().revision, 1);
  assert.throws(() => circle.snapshot().evidence.push(hash('other')), TypeError);
});
