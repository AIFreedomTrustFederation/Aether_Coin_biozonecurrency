import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, createHash } from 'node:crypto';
import { createCircle, eventBytes } from '../index.mjs';
import { createProposalGate, grantBytes, revokeBytes, proposalBytes } from '../authority.mjs';
const keys = () => generateKeyPairSync('ed25519');
const hash = data => createHash('sha256').update(data).digest('hex');
const pem = k => k.publicKey.export({type:'spki',format:'pem'});
const subject = k => k.publicKey.export({type:'spki',format:'der'}).toString('base64url');
const sig = (data, key) => sign(null, data, key.privateKey).toString('base64url');
function fixture() {
  const owner = keys(), delegate = keys(), id = hash('grant fixture');
  const event = {circle:'research',revision:1,previous:'0'.repeat(64),kind:'witness',evidence:hash('public evidence')};
  const fields = ['research',id,subject(delegate),100,200,hash(eventBytes(event))];
  const wire = (f=fields,k=owner) => JSON.stringify([...f,sig(grantBytes(f),k)]);
  const revocation = (k=owner) => JSON.stringify(['research',id,sig(revokeBytes('research',id),k)]);
  const proposal = (e=event,k=delegate) => sig(proposalBytes(id,e),k);
  return { owner,delegate,id,event,fields,wire,revocation,proposal,gate:createProposalGate('research',pem(owner)) };
}
test('scoped delegate can propose, but cannot commit the owner state', () => {
  const f=fixture(), core=createCircle('research',pem(f.owner));
  f.gate.register(f.wire());
  assert.equal(f.gate.review(f.id,f.event,f.proposal(),100).status,'owner-review-required');
  assert.throws(()=>core.apply({...f.event,signature:sig(eventBytes(f.event),f.delegate)}),/SIGNATURE/);
  assert.equal(core.snapshot().revision,0);
  core.apply({...f.event,signature:sig(eventBytes(f.event),f.owner)});
  assert.equal(core.snapshot().revision,1);
});
test('expiry, missing authority, scope and forged grants fail closed', () => {
  const f=fixture();
  assert.throws(()=>f.gate.review(f.id,f.event,f.proposal(),100),/NO_ACTIVE_GRANT/);
  assert.throws(()=>f.gate.register(f.wire(f.fields,keys())),/SIGNATURE/);
  f.gate.register(f.wire());
  for(const now of [99,200,NaN]) assert.throws(()=>f.gate.review(f.id,f.event,f.proposal(),now),/GRANT_TIME/);
  const altered={...f.event,evidence:hash('different')};
  assert.throws(()=>f.gate.review(f.id,altered,f.proposal(altered),150),/GRANT_EVENT/);
  const other={...f.event,circle:'other'};
  assert.throws(()=>f.gate.review(f.id,other,f.proposal(other),150),/AUDIENCE/);
  assert.throws(()=>f.gate.review(f.id,f.event,f.proposal(f.event,keys()),150),/SIGNATURE/);
});
test('signed revocation survives grant replay within the gate and preempts registration', () => {
  const f=fixture(); f.gate.register(f.wire());
  assert.throws(()=>f.gate.revoke(f.revocation(keys())),/SIGNATURE/);
  f.gate.revoke(f.revocation()); f.gate.revoke(f.revocation());
  assert.throws(()=>f.gate.review(f.id,f.event,f.proposal(),150),/NO_ACTIVE_GRANT/);
  assert.throws(()=>f.gate.register(f.wire()),/REVOKED/);
  const fresh=createProposalGate('research',pem(f.owner));
  fresh.revoke(f.revocation());
  assert.throws(()=>fresh.register(f.wire()),/REVOKED/);
});
test('canonical ingress, bounded duration and conflicting grant identity', () => {
  const f=fixture(); f.gate.register(f.wire()); f.gate.register(f.wire());
  assert.throws(()=>f.gate.register(' '+f.wire()),/AUTH_WIRE/);
  assert.throws(()=>f.gate.register('['+' '.repeat(1100)+']'),/AUTH_WIRE/);
  const other=[...f.fields]; other[4]=201;
  assert.throws(()=>f.gate.register(f.wire(other)),/GRANT_CONFLICT/);
  other[4]=1000000; assert.throws(()=>f.wire(other),/GRANT_TIME/);
  assert.equal(f.gate.review(f.id,f.event,f.proposal(),150).eventDigest,f.fields[5]);
});
