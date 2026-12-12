import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, createHash } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { eventBytes, createCircle } from '../index.mjs';
import { grantBytes, revokeBytes, proposalBytes } from '../authority.mjs';
import { openAuthorityStore } from '../authority-store.mjs';
import { createNativeDispatcher } from '../native.mjs';
const hash = x => createHash('sha256').update(x).digest('hex');
const sig = (bytes, key) => sign(null, bytes, key.privateKey).toString('base64url');
const command = (...args) => JSON.stringify(['aift.circle.native.v1', ...args]);
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'aift-authority-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'authority.json'), owner = generateKeyPairSync('ed25519'), delegate = generateKeyPairSync('ed25519');
  const pem = owner.publicKey.export({ type: 'spki', format: 'pem' });
  const id = hash('grant'), event = { circle:'research', revision:1, previous:'0'.repeat(64), kind:'witness', evidence:hash('public fixture') };
  const fields = ['research', id, delegate.publicKey.export({ type:'spki', format:'der' }).toString('base64url'), 100, 200, hash(eventBytes(event))];
  const grant = (key=owner, f=fields) => JSON.stringify([...f, sig(grantBytes(f), key)]);
  const revoke = (key=owner) => JSON.stringify(['research',id,sig(revokeBytes('research',id),key)]);
  const proposal = sig(proposalBytes(id,event),delegate);
  const open = options => openAuthorityStore(file,'research',pem,options);
  return { file, owner, delegate, pem, id, event, fields, grant, revoke, proposal, open };
}
test('persistent revocation survives reopen and separate process; replay cannot resurrect', t => {
  const f=fixture(t), a=f.open({initialize:true});
  const granted=a.register(f.grant()).checkpoint;
  assert.equal(a.review(f.id,f.event,f.proposal,150).status,'owner-review-required');
  assert.equal(a.register(f.grant()).duplicate,true);
  const revoked=a.revoke(f.revoke()).checkpoint;
  const before=readFileSync(f.file);
  assert.equal(f.open({checkpoint:revoked}).revoke(f.revoke()).duplicate,true);
  assert.deepEqual(readFileSync(f.file),before);
  assert.throws(()=>f.open().register(f.grant()),/REVOKED/);
  const child=spawnSync(process.execPath,['--input-type=module','-e',`
    import assert from 'node:assert/strict';
    import { openAuthorityStore } from ${JSON.stringify(new URL('../authority-store.mjs',import.meta.url).href)};
    const [file,pem,id,event,proposal,anchor]=process.argv.slice(1);
    const s=openAuthorityStore(file,'research',pem,{checkpoint:JSON.parse(anchor)});
    assert.throws(()=>s.review(id,JSON.parse(event),proposal,150),/NO_ACTIVE_GRANT/);
    console.log(JSON.stringify(s.checkpoint()));
  `,f.file,f.pem,f.id,JSON.stringify(f.event),f.proposal,JSON.stringify(revoked)],{encoding:'utf8',timeout:10000});
  assert.equal(child.status,0,child.stderr);
  assert.deepEqual(JSON.parse(child.stdout),revoked);
  assert.equal(granted.revision,1); assert.equal(revoked.revision,2);
});
test('trusted checkpoint detects rollback of a valid prefix', t => {
  const f=fixture(t), a=f.open({initialize:true});
  a.register(f.grant()); const old=readFileSync(f.file);
  const anchor=a.revoke(f.revoke()).checkpoint;
  writeFileSync(f.file,old);
  assert.throws(()=>f.open({checkpoint:anchor}),/AUTH_CHECKPOINT_MISMATCH/);
});
test('forgery, wrong circle, stale time and conflicting grant leave state unchanged', t => {
  const f=fixture(t), a=f.open({initialize:true});
  const before=readFileSync(f.file), wrong=generateKeyPairSync('ed25519');
  assert.throws(()=>a.register(f.grant(wrong)),/SIGNATURE/);
  assert.throws(()=>a.revoke(f.revoke(wrong)),/SIGNATURE/);
  assert.throws(()=>a.register(f.grant(f.owner,['other',...f.fields.slice(1)])),/AUDIENCE/);
  assert.deepEqual(readFileSync(f.file),before);
  a.register(f.grant()); const valid=readFileSync(f.file);
  assert.throws(()=>a.review(f.id,f.event,f.proposal,200),/GRANT_TIME/);
  const conflict=[...f.fields]; conflict[4]=201;
  assert.throws(()=>a.register(f.grant(f.owner,conflict)),/GRANT_CONFLICT/);
  assert.deepEqual(readFileSync(f.file),valid);
});
test('corrupt history, missing file and wrong owner fail closed', t => {
  const f=fixture(t); assert.throws(()=>f.open(),/ENOENT/);
  const a=f.open({initialize:true}); a.register(f.grant());
  assert.throws(()=>f.open({initialize:true}),/AUTH_EXISTS/);
  const wrong=generateKeyPairSync('ed25519').publicKey.export({type:'spki',format:'pem'});
  assert.throws(()=>openAuthorityStore(f.file,'research',wrong),/AUTH_SCHEMA/);
  const record=JSON.parse(readFileSync(f.file)); record[3][0][1]=f.grant(generateKeyPairSync('ed25519'));
  writeFileSync(f.file,JSON.stringify(record)); assert.throws(()=>f.open(),/SIGNATURE/);
});
test('native dispatcher grants, reviews and revokes only exact nonmonetary proposals', t => {
  const f=fixture(t), a=f.open({initialize:true}); let now=150;
  const d=createNativeDispatcher(a,()=>now);
  const tuple=['research',1,'0'.repeat(64),'witness',f.event.evidence];
  d.dispatch(command('Consent','grant',f.grant()));
  const receipt=d.dispatch(command('Witness','review',f.id,tuple,f.proposal));
  assert.equal(receipt.status,'owner-review-required');
  assert.equal(receipt.authorityCheckpoint.revision,1);
  const core=createCircle('research',f.pem);
  assert.throws(()=>core.apply({...f.event,signature:sig(eventBytes(f.event),f.delegate)}),/SIGNATURE/);
  now=200; assert.throws(()=>d.dispatch(command('Witness','review',f.id,tuple,f.proposal)),/GRANT_TIME/);
  now=150; d.dispatch(command('Consent','revoke',f.revoke()));
  assert.throws(()=>d.dispatch(command('Witness','review',f.id,tuple,f.proposal)),/NO_ACTIVE_GRANT/);
  const anchor=d.dispatch(command('Reflection','checkpoint')), before=readFileSync(f.file);
  assert.equal(anchor.revision,2);
  for(const [native,op] of [['Generation','issue'],['Circulation','settle'],['Genesis','register'],['Emergence','currency'],['Witness','commit']]) {
    assert.throws(()=>d.dispatch(command(native,op)),/NATIVE_UNAVAILABLE/);
  }
  assert.throws(()=>d.dispatch(' '+command('Reflection','checkpoint')),/NATIVE_WIRE/);
  assert.throws(()=>d.dispatch(command('Reflection','checkpoint','extra')),/NATIVE_UNAVAILABLE/);
  assert.deepEqual(readFileSync(f.file),before);
});
