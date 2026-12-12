import { createHash, createPublicKey, verify } from 'node:crypto';
import { eventBytes } from './index.mjs';

const GRANT = 'aift.circle.proposal-grant.v1';
const REVOKE = 'aift.circle.proposal-revoke.v1';
const PROPOSE = 'aift.circle.proposal.v1';
const ID = /^[a-z0-9][a-z0-9-]{0,62}$/;
const HEX = /^[0-9a-f]{64}$/;
const MAX_GRANTS = 256;
const rule = (ok, code) => { if (!ok) throw new Error(code); };
const bytes = value => Buffer.from(JSON.stringify(value), 'utf8');
const hash = value => createHash('sha256').update(value).digest('hex');
const validTime = value => Number.isSafeInteger(value) && value >= 0;
function decodeKey(value) {
  rule(typeof value === 'string' && /^[A-Za-z0-9_-]{59}$/.test(value), 'SUBJECT_KEY');
  const der = Buffer.from(value, 'base64url');
  rule(der.toString('base64url') === value, 'SUBJECT_KEY');
  const key = createPublicKey({ key: der, format: 'der', type: 'spki' });
  rule(key.asymmetricKeyType === 'ed25519' && key.export({ format: 'der', type: 'spki' }).equals(der), 'SUBJECT_KEY');
  return key;
}
function signed(key, payload, signature) {
  rule(typeof signature === 'string' && /^[A-Za-z0-9_-]{86}$/.test(signature), 'SIGNATURE');
  const raw = Buffer.from(signature, 'base64url');
  rule(raw.length === 64 && raw.toString('base64url') === signature && verify(null, payload, key, raw), 'SIGNATURE');
}
export function grantBytes(fields) {
  rule(Array.isArray(fields) && fields.length === 6, 'GRANT_SCHEMA');
  const [circle, id, subject, start, end, eventDigest] = fields;
  rule(typeof circle === 'string' && ID.test(circle) && typeof id === 'string' && HEX.test(id), 'GRANT_SCOPE');
  decodeKey(subject);
  rule(validTime(start) && validTime(end) && end > start && end - start <= 86400, 'GRANT_TIME');
  rule(typeof eventDigest === 'string' && HEX.test(eventDigest), 'GRANT_EVENT');
  return bytes([GRANT, ...fields]);
}
export function revokeBytes(circle, id) {
  rule(typeof circle === 'string' && ID.test(circle) && typeof id === 'string' && HEX.test(id), 'GRANT_SCOPE');
  return bytes([REVOKE, circle, id]);
}
export function proposalBytes(id, event) {
  rule(typeof id === 'string' && HEX.test(id), 'GRANT_SCOPE');
  return bytes([PROPOSE, id, hash(eventBytes(event))]);
}
function parse(wire, count) {
  rule(typeof wire === 'string' && Buffer.byteLength(wire) <= 1024, 'AUTH_WIRE');
  const fields = JSON.parse(wire);
  rule(Array.isArray(fields) && fields.length === count && JSON.stringify(fields) === wire, 'AUTH_WIRE');
  return fields;
}

// Reference proposal admission, not state mutation. Owner signs every eventual
// core commit separately. Reconstruct revocations before using a new gate.
export function createProposalGate(circle, ownerPem) {
  rule(typeof circle === 'string' && ID.test(circle), 'GRANT_SCOPE');
  const owner = createPublicKey(ownerPem);
  rule(owner.asymmetricKeyType === 'ed25519', 'KEY_TYPE');
  const grants = new Map();
  function capacity(id) { rule(grants.has(id) || grants.size < MAX_GRANTS, 'GRANT_CAPACITY'); }
  function register(wire) {
    const [target, id, subject, start, end, digest, signature] = parse(wire, 7);
    const fields = [target, id, subject, start, end, digest];
    const payload = grantBytes(fields);
    rule(target === circle, 'AUDIENCE');
    signed(owner, payload, signature);
    capacity(id);
    const existing = grants.get(id);
    if (existing) {
      rule(!existing.revoked, 'REVOKED');
      rule(existing.digest === hash(payload), 'GRANT_CONFLICT');
      return;
    }
    grants.set(id, { digest: hash(payload), subject: decodeKey(subject), start, end, eventDigest: digest, revoked: false });
  }
  function revoke(wire) {
    const [target, id, signature] = parse(wire, 3);
    const payload = revokeBytes(target, id);
    rule(target === circle, 'AUDIENCE');
    signed(owner, payload, signature);
    capacity(id);
    grants.set(id, { revoked: true });
  }
  function review(id, event, signature, now) {
    const payload = proposalBytes(id, event);
    rule(event.circle === circle, 'AUDIENCE');
    const grant = grants.get(id);
    rule(grant && !grant.revoked, 'NO_ACTIVE_GRANT');
    rule(validTime(now) && now >= grant.start && now < grant.end, 'GRANT_TIME');
    const eventDigest = hash(eventBytes(event));
    rule(eventDigest === grant.eventDigest, 'GRANT_EVENT');
    signed(grant.subject, payload, signature);
    return Object.freeze({ status: 'owner-review-required', circle, grantId: id, eventDigest });
  }
  return Object.freeze({ register, revoke, review });
}
