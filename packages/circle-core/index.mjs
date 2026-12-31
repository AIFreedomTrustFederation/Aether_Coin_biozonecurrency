import { createHash, createPublicKey, verify } from 'node:crypto';

const DOMAIN = 'aift.circle.evidence.v1';
const ZERO = '0'.repeat(64);
const MAX_EVENTS = 1024;
const HEX = /^[0-9a-f]{64}$/;
const ID = /^[a-z0-9][a-z0-9-]{0,62}$/;
const FIELDS = ['circle', 'revision', 'previous', 'kind', 'evidence'];
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
function requireRule(ok, code) { if (!ok) throw new Error(code); }
function exact(value, fields) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === fields.length
    && fields.every(k => Object.hasOwn(value, k));
}

// This profile accepts bounded JSON records only. No user payloads or monetary acts.
export function eventBytes(event) {
  requireRule(exact(event, FIELDS), 'SCHEMA');
  requireRule(typeof event.circle === 'string' && ID.test(event.circle), 'CIRCLE');
  requireRule(Number.isSafeInteger(event.revision) && event.revision > 0 && event.revision <= MAX_EVENTS, 'REVISION');
  requireRule(typeof event.previous === 'string' && HEX.test(event.previous), 'PREVIOUS');
  requireRule(event.kind === 'witness' || event.kind === 'withdraw', 'KIND');
  requireRule(typeof event.evidence === 'string' && HEX.test(event.evidence), 'EVIDENCE');
  return Buffer.from(JSON.stringify([DOMAIN, event.circle, event.revision,
    event.previous, event.kind, event.evidence]), 'utf8');
}

// A locally configured owner key is the only trust root in this reference profile.
// State is in memory; no persistence, delegation, personhood or distributed finality.
export function createCircle(circle, ownerPublicKey) {
  requireRule(typeof circle === 'string' && ID.test(circle), 'CIRCLE');
  const owner = createPublicKey(ownerPublicKey);
  requireRule(owner.asymmetricKeyType === 'ed25519', 'KEY_TYPE');
  let revision = 0, previous = ZERO;
  const active = new Set(), receipts = new Set();
  const snapshot = () => Object.freeze({ circle, revision, previous,
    evidence: Object.freeze([...active].sort()) });
  function apply(envelope) {
    requireRule(exact(envelope, [...FIELDS, 'signature']), 'SCHEMA');
    const { signature, ...event } = envelope;
    const bytes = eventBytes(event);
    requireRule(event.circle === circle, 'AUDIENCE');
    requireRule(typeof signature === 'string' && /^[A-Za-z0-9_-]{86}$/.test(signature), 'SIGNATURE');
    const raw = Buffer.from(signature, 'base64url');
    requireRule(raw.length === 64 && raw.toString('base64url') === signature
      && verify(null, bytes, owner, raw), 'SIGNATURE');
    const id = digest(bytes);
    if (receipts.has(id)) return Object.freeze({ duplicate: true, state: snapshot() });
    requireRule(revision < MAX_EVENTS, 'CAPACITY');
    requireRule(event.revision === revision + 1 && event.previous === previous, 'CONFLICT');
    requireRule(event.kind === 'witness' ? !active.has(event.evidence) : active.has(event.evidence), 'EVIDENCE_STATE');
    if (event.kind === 'witness') active.add(event.evidence);
    else active.delete(event.evidence);
    receipts.add(id);
    revision = event.revision;
    previous = id;
    return Object.freeze({ duplicate: false, state: snapshot() });
  }
  return Object.freeze({ snapshot, apply });
}
