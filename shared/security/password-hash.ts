// AIFT-SECURITY-01: versioned, backward-compatible password hashing.
//
// Current format (v1):  $aether-scrypt$v=1$ln=<log2 N>,r=<r>,p=<p>$<salt b64url>$<hash b64url>
// Legacy format (v0):   <salt hex>:<sha3-512(sha512(password || salt) || salt) hex>
//
// New hashes are always produced with scrypt (memory-hard KDF, Node core, no native
// dependency). Legacy v0 hashes are accepted for verification only so existing
// credentials keep working; callers receive `upgradedHash` after a successful legacy
// verification and must store it in place of the legacy value (transparent rehash).
// Nothing in this module logs or returns the password.
import crypto from 'node:crypto';

export const PASSWORD_HASH_PREFIX = '$aether-scrypt$v=1$';
export const DEFAULT_SCRYPT = Object.freeze({ ln: 17, r: 8, p: 1, keyLen: 32, saltLen: 16 });

export type PasswordHashFormat = 'scrypt-v1' | 'legacy-sha512-sha3' | 'unknown';

export interface PasswordVerification {
  valid: boolean;
  format: PasswordHashFormat;
  /** True when the stored hash should be replaced (legacy format or weaker parameters). */
  needsRehash: boolean;
  /** Present only after a successful verification that needed a rehash. */
  upgradedHash?: string;
}

interface ScryptParams { ln: number; r: number; p: number; keyLen: number; saltLen: number }

const B64URL = /^[A-Za-z0-9_-]+$/;
const HEX = /^[0-9a-fA-F]+$/;

function scryptAsync(password: string, salt: Buffer, keyLen: number, ln: number, r: number, p: number): Promise<Buffer> {
  const N = 2 ** ln;
  const maxmem = 256 * N * r + 1024 * 1024;
  return new Promise((resolve, reject) => {
    crypto.scrypt(password.normalize('NFKC'), salt, keyLen, { N, r, p, maxmem }, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

export function detectPasswordHashFormat(stored: string): PasswordHashFormat {
  if (typeof stored !== 'string') return 'unknown';
  if (stored.startsWith(PASSWORD_HASH_PREFIX)) return 'scrypt-v1';
  const parts = stored.split(':');
  if (parts.length === 2 && HEX.test(parts[0]) && HEX.test(parts[1]) && parts[1].length === 128) return 'legacy-sha512-sha3';
  return 'unknown';
}

function parseV1(stored: string): { params: ScryptParams; salt: Buffer; hash: Buffer } | null {
  const rest = stored.slice(PASSWORD_HASH_PREFIX.length).split('$');
  if (rest.length !== 3) return null;
  const m = /^ln=(\d{1,2}),r=(\d{1,2}),p=(\d{1,2})$/.exec(rest[0]);
  if (!m || !B64URL.test(rest[1]) || !B64URL.test(rest[2])) return null;
  const [ln, r, p] = [Number(m[1]), Number(m[2]), Number(m[3])];
  // Bound parameters so a hostile stored value cannot exhaust memory or CPU.
  if (ln < 10 || ln > 20 || r < 1 || r > 16 || p < 1 || p > 4) return null;
  const salt = Buffer.from(rest[1], 'base64url');
  const hash = Buffer.from(rest[2], 'base64url');
  if (salt.length < 16 || hash.length < 32 || hash.length > 64) return null;
  return { params: { ln, r, p, keyLen: hash.length, saltLen: salt.length }, salt, hash };
}

export async function hashPassword(password: string, params: ScryptParams = DEFAULT_SCRYPT): Promise<string> {
  if (typeof password !== 'string' || password.length === 0) throw new TypeError('password must be a non-empty string');
  const salt = crypto.randomBytes(params.saltLen);
  const key = await scryptAsync(password, salt, params.keyLen, params.ln, params.r, params.p);
  return `${PASSWORD_HASH_PREFIX}ln=${params.ln},r=${params.r},p=${params.p}$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

/**
 * Legacy v0 verification. Retained for backward compatibility only: it is never used
 * to create new hashes, and a successful match always triggers a scrypt rehash.
 */
function verifyLegacySha512Sha3(password: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(':');
  const salt = Buffer.from(saltHex, 'hex');
  const expected = Buffer.from(hashHex, 'hex');
  const inner = crypto.createHash('sha512').update(Buffer.concat([Buffer.from(password), salt])).digest();
  const outer = crypto.createHash('sha3-512').update(Buffer.concat([inner, salt])).digest();
  return expected.length === outer.length && crypto.timingSafeEqual(expected, outer);
}

export async function verifyPassword(password: string, stored: string, params: ScryptParams = DEFAULT_SCRYPT): Promise<PasswordVerification> {
  const format = detectPasswordHashFormat(stored);
  if (typeof password !== 'string') return { valid: false, format, needsRehash: false };
  if (format === 'scrypt-v1') {
    const parsed = parseV1(stored);
    if (!parsed) return { valid: false, format: 'unknown', needsRehash: false };
    const key = await scryptAsync(password, parsed.salt, parsed.hash.length, parsed.params.ln, parsed.params.r, parsed.params.p);
    const valid = crypto.timingSafeEqual(key, parsed.hash);
    const weaker = parsed.params.ln < params.ln || parsed.params.r < params.r || parsed.params.p < params.p;
    if (valid && weaker) return { valid, format, needsRehash: true, upgradedHash: await hashPassword(password, params) };
    return { valid, format, needsRehash: weaker };
  }
  if (format === 'legacy-sha512-sha3') {
    const valid = verifyLegacySha512Sha3(password, stored);
    if (!valid) return { valid: false, format, needsRehash: true };
    return { valid: true, format, needsRehash: true, upgradedHash: await hashPassword(password, params) };
  }
  return { valid: false, format, needsRehash: false };
}
