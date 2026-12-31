import { createHash, createPublicKey, randomUUID } from 'node:crypto';
import { openSync, closeSync, readSync, writeFileSync, fsyncSync, renameSync, unlinkSync, lstatSync, fstatSync, constants } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createProposalGate } from './authority.mjs';

const PROFILE = 'aift.circle.authority-store.v1';
const MAX_ROWS = 512, MAX_BYTES = 600000, MAX_WIRE = 1024;
const HEX = /^[0-9a-f]{64}$/;
const rule = (ok, code) => { if (!ok) throw new Error(code); };
const hash = data => createHash('sha256').update(data).digest('hex');
const encode = value => JSON.stringify(value);

// Trusted private local POSIX filesystem, cooperative writers, external checkpoint
// required to detect rollback. This is proposal authority, not commit authorization.
export function openAuthorityStore(file, circle, ownerPem, { initialize = false, checkpoint } = {}) {
  rule(process.platform !== 'win32' && typeof constants.O_NOFOLLOW === 'number', 'PLATFORM');
  const path = resolve(file), parent = dirname(path), lock = path + '.lock';
  const dir = lstatSync(parent);
  rule(dir.isDirectory() && !dir.isSymbolicLink() && (dir.mode & 0o077) === 0, 'PRIVATE_DIRECTORY');
  const owner = createPublicKey(ownerPem);
  rule(owner.asymmetricKeyType === 'ed25519', 'KEY_TYPE');
  const pinned = owner.export({ type: 'spki', format: 'pem' });
  const fingerprint = hash(owner.export({ type: 'spki', format: 'der' }));
  createProposalGate(circle, pinned);
  const genesis = hash(encode([PROFILE, circle, fingerprint]));
  const expected = checkpoint === undefined ? undefined : { ...checkpoint };
  if (expected) rule(Number.isSafeInteger(expected.revision) && expected.revision >= 0 &&
    expected.revision <= MAX_ROWS && typeof expected.digest === 'string' && HEX.test(expected.digest), 'AUTH_CHECKPOINT');
  const serialize = rows => encode([PROFILE, circle, fingerprint, rows]);
  function locked(action) {
    const fd = openSync(lock, 'wx', 0o600);
    try { return action(); }
    finally { closeSync(fd); unlinkSync(lock); }
  }
  function syncDirectory() {
    const fd = openSync(parent, constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW);
    try { fsyncSync(fd); } finally { closeSync(fd); }
  }
  function apply(gate, row) {
    rule(Array.isArray(row) && row.length === 2 && ['grant', 'revoke'].includes(row[0]) &&
      typeof row[1] === 'string' && Buffer.byteLength(row[1]) <= MAX_WIRE, 'AUTH_ROW');
    if (row[0] === 'grant') gate.register(row[1]);
    else gate.revoke(row[1]);
  }
  function read() {
    const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const stat = fstatSync(fd);
      rule(stat.isFile() && stat.size <= MAX_BYTES && (stat.mode & 0o077) === 0, 'AUTH_FILE');
      const buffer = Buffer.alloc(MAX_BYTES + 1);
      let n = 0;
      while (n < buffer.length) {
        const got = readSync(fd, buffer, n, buffer.length - n, null);
        if (!got) break;
        n += got;
      }
      rule(n <= MAX_BYTES, 'AUTH_SIZE');
      const raw = buffer.subarray(0, n), text = raw.toString('utf8');
      rule(Buffer.from(text, 'utf8').equals(raw), 'AUTH_ENCODING');
      const record = JSON.parse(text);
      rule(Array.isArray(record) && record.length === 4 && record[0] === PROFILE &&
        record[1] === circle && record[2] === fingerprint && Array.isArray(record[3]) &&
        record[3].length <= MAX_ROWS && serialize(record[3]) === text, 'AUTH_SCHEMA');
      const gate = createProposalGate(circle, pinned), seen = new Set(), rows = record[3];
      let digest = genesis, revision = 0;
      let anchored = !expected || (expected.revision === 0 && expected.digest === genesis);
      for (const row of rows) {
        apply(gate, row);
        const key = encode(row);
        rule(!seen.has(key), 'AUTH_DUPLICATE');
        seen.add(key);
        digest = hash(encode([PROFILE, digest, row]));
        revision++;
        if (expected && revision === expected.revision) anchored = digest === expected.digest;
      }
      rule(anchored, 'AUTH_CHECKPOINT_MISMATCH');
      return { gate, rows, seen, checkpoint: Object.freeze({ revision, digest }) };
    } finally { closeSync(fd); }
  }
  function persist(rows) {
    const text = serialize(rows);
    rule(Buffer.byteLength(text) <= MAX_BYTES, 'AUTH_SIZE');
    const temp = path + '.' + randomUUID() + '.tmp';
    let created = false;
    try {
      const fd = openSync(temp, 'wx', 0o600);
      created = true;
      try { writeFileSync(fd, text, 'utf8'); fsyncSync(fd); } finally { closeSync(fd); }
      renameSync(temp, path); created = false;
      syncDirectory();
    } finally { if (created) unlinkSync(temp); }
  }
  locked(() => {
    if (initialize) {
      rule(!expected || (expected.revision === 0 && expected.digest === genesis), 'AUTH_CHECKPOINT_MISMATCH');
      let exists = true;
      try { lstatSync(path); } catch (e) { if (e.code !== 'ENOENT') throw e; exists = false; }
      rule(!exists, 'AUTH_EXISTS');
      persist([]);
    }
    read();
  });
  function mutate(kind, wire) {
    return locked(() => {
      const state = read(), row = [kind, wire];
      // Verify against current authority before deduplication: revoked grants stay revoked.
      apply(state.gate, row);
      if (state.seen.has(encode(row))) {
        syncDirectory();
        return Object.freeze({ duplicate: true, checkpoint: state.checkpoint });
      }
      rule(state.rows.length < MAX_ROWS, 'AUTH_CAPACITY');
      persist([...state.rows, row]);
      return Object.freeze({ duplicate: false, checkpoint: Object.freeze({
        revision: state.checkpoint.revision + 1,
        digest: hash(encode([PROFILE, state.checkpoint.digest, row]))
      }) });
    });
  }
  return Object.freeze({
    checkpoint: () => locked(() => { const state = read(); syncDirectory(); return state.checkpoint; }),
    register: wire => mutate('grant', wire),
    revoke: wire => mutate('revoke', wire),
    review: (id, event, signature, now) => locked(() => {
      const state = read();
      const result = state.gate.review(id, event, signature, now);
      syncDirectory();
      return Object.freeze({ ...result, authorityCheckpoint: state.checkpoint });
    })
  });
}
