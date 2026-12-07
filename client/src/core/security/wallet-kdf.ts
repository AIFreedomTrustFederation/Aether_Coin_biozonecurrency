// AIFT-SECURITY-01: versioned password-based encryption for wallet material.
//
// Envelope (v2):
//   aether:v2:scrypt:<ln>:<r>:<p>:<salt hex>:<iv hex>:<ciphertext base64>:<mac hex>
//
// scrypt(passphrase, random 16-byte salt) -> 64 bytes: the first 32 are the AES-256-CBC
// key, the last 32 the HMAC-SHA256 key. The MAC covers every header field, the salt, the
// IV and the ciphertext (encrypt-then-MAC), so a wrong passphrase or any tampering is
// rejected before decryption. The scrypt parameters travel in the envelope so they can
// be raised later without breaking existing ciphertexts. Synchronous by design so the
// existing synchronous wallet APIs keep their signatures. Nothing here logs secrets.
import CryptoJS from 'crypto-js';
import { scryptSync, toUtf8Bytes, randomBytes, hexlify, getBytes } from 'ethers';

export const ENVELOPE_PREFIX = 'aether:v2:scrypt:';
export const WALLET_SCRYPT = Object.freeze({ ln: 17, r: 8, p: 1 });

export interface KdfParams { ln: number; r: number; p: number }
export interface DerivedKeys { encKey: string; macKey: string; saltHex: string; params: KdfParams }

const HEX_RE = /^[0-9a-f]+$/;

function strip0x(hex: string): string {
  return hex.startsWith('0x') ? hex.slice(2) : hex;
}

export function isV2Envelope(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(ENVELOPE_PREFIX);
}

function checkParams(params: KdfParams): void {
  const { ln, r, p } = params;
  if (!Number.isInteger(ln) || !Number.isInteger(r) || !Number.isInteger(p) || ln < 10 || ln > 20 || r < 1 || r > 16 || p < 1 || p > 4) {
    throw new Error('Unsupported scrypt parameters');
  }
}

/** Derive independent encryption and MAC keys from a passphrase with scrypt. */
export function deriveWalletKeys(passphrase: string, saltHex?: string, params: KdfParams = WALLET_SCRYPT): DerivedKeys {
  checkParams(params);
  const salt = saltHex ? getBytes('0x' + saltHex) : randomBytes(16);
  const derived = strip0x(hexlify(scryptSync(toUtf8Bytes(passphrase.normalize('NFKC')), salt, 2 ** params.ln, params.r, params.p, 64)));
  return { encKey: derived.slice(0, 64), macKey: derived.slice(64), saltHex: strip0x(hexlify(salt)), params: { ...params } };
}

function macFor(keys: DerivedKeys, ivHex: string, ctB64: string): string {
  const header = `${ENVELOPE_PREFIX}${keys.params.ln}:${keys.params.r}:${keys.params.p}:${keys.saltHex}:${ivHex}:${ctB64}`;
  return CryptoJS.HmacSHA256(header, CryptoJS.enc.Hex.parse(keys.macKey)).toString(CryptoJS.enc.Hex);
}

function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Encrypt with already-derived keys (lets a session derive once and reuse the keys). */
export function encryptWithKeys(plaintext: string, keys: DerivedKeys): string {
  const ivHex = strip0x(hexlify(randomBytes(16)));
  const ct = CryptoJS.AES.encrypt(plaintext, CryptoJS.enc.Hex.parse(keys.encKey), {
    iv: CryptoJS.enc.Hex.parse(ivHex), mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7,
  }).ciphertext.toString(CryptoJS.enc.Base64);
  return `${ENVELOPE_PREFIX}${keys.params.ln}:${keys.params.r}:${keys.params.p}:${keys.saltHex}:${ivHex}:${ct}:${macFor(keys, ivHex, ct)}`;
}

interface ParsedEnvelope { params: KdfParams; saltHex: string; ivHex: string; ct: string; mac: string }

export function parseEnvelope(envelope: string): ParsedEnvelope {
  if (!isV2Envelope(envelope)) throw new Error('Not a v2 wallet envelope');
  const parts = envelope.slice(ENVELOPE_PREFIX.length).split(':');
  if (parts.length !== 7) throw new Error('Malformed wallet envelope');
  const [ln, r, p, saltHex, ivHex, ct, mac] = parts;
  const params = { ln: Number(ln), r: Number(r), p: Number(p) };
  checkParams(params);
  if (!HEX_RE.test(saltHex) || saltHex.length < 32 || !HEX_RE.test(ivHex) || ivHex.length !== 32 || !HEX_RE.test(mac) || mac.length !== 64) {
    throw new Error('Malformed wallet envelope');
  }
  return { params, saltHex, ivHex, ct, mac };
}

/** Decrypt with keys derived for this envelope's salt and parameters. Throws on MAC failure. */
export function decryptWithKeys(envelope: string, keys: DerivedKeys): string {
  const env = parseEnvelope(envelope);
  if (env.saltHex !== keys.saltHex || env.params.ln !== keys.params.ln || env.params.r !== keys.params.r || env.params.p !== keys.params.p) {
    throw new Error('Wallet envelope was sealed with different key-derivation inputs');
  }
  if (!constantTimeEqualHex(macFor(keys, env.ivHex, env.ct), env.mac)) {
    throw new Error('Incorrect passphrase or corrupted wallet data');
  }
  const cipherParams = CryptoJS.lib.CipherParams.create({ ciphertext: CryptoJS.enc.Base64.parse(env.ct) });
  return CryptoJS.AES.decrypt(cipherParams, CryptoJS.enc.Hex.parse(keys.encKey), {
    iv: CryptoJS.enc.Hex.parse(env.ivHex), mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7,
  }).toString(CryptoJS.enc.Utf8);
}

/** Encrypt a value under a passphrase with a fresh salt and IV. */
export function sealWithPassphrase(plaintext: string, passphrase: string, params: KdfParams = WALLET_SCRYPT): string {
  return encryptWithKeys(plaintext, deriveWalletKeys(passphrase, undefined, params));
}

/** Decrypt a v2 envelope with a passphrase. Throws on a wrong passphrase or tampering. */
export function openWithPassphrase(envelope: string, passphrase: string): string {
  const env = parseEnvelope(envelope);
  return decryptWithKeys(envelope, deriveWalletKeys(passphrase, env.saltHex, env.params));
}

/** True when the envelope uses weaker parameters than the current policy. */
export function envelopeNeedsUpgrade(envelope: string, params: KdfParams = WALLET_SCRYPT): boolean {
  if (!isV2Envelope(envelope)) return true;
  const env = parseEnvelope(envelope);
  return env.params.ln < params.ln || env.params.r < params.r || env.params.p < params.p;
}
