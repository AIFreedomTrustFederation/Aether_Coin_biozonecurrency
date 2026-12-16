import { createHash, createPublicKey, randomUUID } from 'node:crypto';
import { openSync, closeSync, readSync, writeFileSync, fsyncSync, renameSync, unlinkSync, lstatSync, fstatSync, constants } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createCircle, eventBytes } from './index.mjs';

const PROFILE = 'aift.circle.store.v1';
const MAX_WIRE = 512, MAX_STORE = 600000, MAX_EVENTS = 1024;
const ZERO = '0'.repeat(64);
const requireRule = (ok, code) => { if (!ok) throw new Error(code); };
const sha = data => createHash('sha256').update(data).digest('hex');
const sig = /^[A-Za-z0-9_-]{86}$/;

// Wire format is a canonical JSON tuple, never an object with ambiguous duplicate keys.
export function encodeEnvelope(envelope) {
  requireRule(envelope && typeof envelope === 'object' && !Array.isArray(envelope)
    && Object.keys(envelope).length === 6 && Object.hasOwn(envelope, 'signature'), 'WIRE');
  const { signature, ...event } = envelope;
  eventBytes(event);
  requireRule(typeof signature === 'string' && sig.test(signature), 'WIRE_SIGNATURE');
  return JSON.stringify([event.circle, event.revision, event.previous, event.kind, event.evidence, signature]);
}
export function decodeEnvelope(wire) {
  requireRule(typeof wire === 'string' && Buffer.byteLength(wire) <= MAX_WIRE, 'WIRE_SIZE');
  const value = JSON.parse(wire);
  requireRule(Array.isArray(value) && value.length === 6, 'WIRE');
  const [circle, revision, previous, kind, evidence, signature] = value;
  const event = { circle, revision, previous, kind, evidence, signature };
  requireRule(encodeEnvelope(event) === wire, 'WIRE_CANONICAL');
  return event;
}

// Local filesystem only, under a caller-owned private directory. All writers must
// cooperate with this lock. A stale lock requires explicit operator recovery.
export function openCircleStore(file, circle, ownerPem, { initialize = false, checkpoint } = {}) {
  requireRule(process.platform !== 'win32' && typeof constants.O_NOFOLLOW === 'number', 'PLATFORM');
  const path = resolve(file), parent = dirname(path), lock = path + '.lock';
  const dir = lstatSync(parent);
  requireRule(dir.isDirectory() && !dir.isSymbolicLink() && (dir.mode & 0o077) === 0, 'PRIVATE_DIRECTORY');
  const owner = createPublicKey(ownerPem);
  requireRule(owner.asymmetricKeyType === 'ed25519', 'KEY_TYPE');
  const fingerprint = sha(owner.export({ type: 'spki', format: 'der' }));
  // Snapshot the public key so mutable caller-owned PEM buffers cannot change trust.
  const pinnedOwnerPem = owner.export({ type: 'spki', format: 'pem' });
  createCircle(circle, pinnedOwnerPem); // validate circle and key even when opening missing state
  const expected = checkpoint === undefined ? undefined : { ...checkpoint };
  if (expected) requireRule(Number.isSafeInteger(expected.revision) && expected.revision >= 0
    && expected.revision <= MAX_EVENTS && typeof expected.previous === 'string'
    && /^[0-9a-f]{64}$/.test(expected.previous), 'CHECKPOINT');
  const serialize = events => JSON.stringify([PROFILE, circle, fingerprint, events]);
  function locked(action) {
    const fd = openSync(lock, 'wx', 0o600);
    try { return action(); }
    finally { closeSync(fd); unlinkSync(lock); }
  }
  function read() {
    const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const stat = fstatSync(fd);
      requireRule(stat.isFile() && stat.size <= MAX_STORE && (stat.mode & 0o077) === 0, 'STORE_FILE');
      const bytes = Buffer.alloc(MAX_STORE + 1);
      let n = 0;
      while (n < bytes.length) {
        const got = readSync(fd, bytes, n, bytes.length - n, null);
        if (!got) break;
        n += got;
      }
      requireRule(n <= MAX_STORE, 'STORE_SIZE');
      const raw = bytes.subarray(0, n), text = raw.toString('utf8');
      requireRule(Buffer.from(text, 'utf8').equals(raw), 'STORE_ENCODING');
      const record = JSON.parse(text);
      requireRule(Array.isArray(record) && record.length === 4 && record[0] === PROFILE
        && record[1] === circle && record[2] === fingerprint && Array.isArray(record[3])
        && record[3].length <= MAX_EVENTS && serialize(record[3]) === text, 'STORE_SCHEMA');
      const core = createCircle(circle, pinnedOwnerPem);
      let anchored = !expected || (expected.revision === 0 && expected.previous === ZERO);
      for (const wire of record[3]) {
        const result = core.apply(decodeEnvelope(wire));
        requireRule(!result.duplicate, 'STORE_DUPLICATE');
        if (expected && result.state.revision === expected.revision) anchored = result.state.previous === expected.previous;
      }
      requireRule(anchored, 'CHECKPOINT_MISMATCH');
      return { core, events: record[3] };
    } finally { closeSync(fd); }
  }
  function syncDirectory() {
    const dfd = openSync(parent, constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW);
    try { fsyncSync(dfd); } finally { closeSync(dfd); }
  }
  function persist(events) {
    const text = serialize(events);
    requireRule(Buffer.byteLength(text) <= MAX_STORE, 'STORE_SIZE');
    const temp = path + '.' + randomUUID() + '.tmp';
    let created = false;
    try {
      const fd = openSync(temp, 'wx', 0o600);
      created = true;
      try { writeFileSync(fd, text, 'utf8'); fsyncSync(fd); } finally { closeSync(fd); }
      renameSync(temp, path);
      created = false;
      syncDirectory();
    } finally { if (created) unlinkSync(temp); }
  }
  locked(() => {
    if (initialize) {
      requireRule(!expected || (expected.revision === 0 && expected.previous === ZERO), 'CHECKPOINT_MISMATCH');
      // Do not confuse a dangling symlink or corrupt file with an absent store.
      let exists = true;
      try { lstatSync(path); } catch (e) { if (e.code !== 'ENOENT') throw e; exists = false; }
      requireRule(!exists, 'STORE_EXISTS');
      persist([]);
    }
    read();
  });
  return Object.freeze({
    snapshot: () => locked(() => read().core.snapshot()),
    commit: wire => locked(() => {
      const event = decodeEnvelope(wire);
      const { core, events } = read();
      const result = core.apply(event);
      if (!result.duplicate) persist([...events, wire]);
      // A prior rename may have landed before a failed directory durability barrier.
      // Retry that barrier under the writer lock before acknowledging the receipt.
      else syncDirectory();
      return result;
    }),
  });
}
