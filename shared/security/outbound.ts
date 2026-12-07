/**
 * Outbound request and path safety helpers (AIFT-SECURITY-01).
 *
 * Dependency-free and limited to erasable TypeScript syntax so the module can
 * be exercised directly by `node --experimental-strip-types --test`.
 */
import { lookup as dnsLookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import path from 'node:path';
import { timingSafeEqual } from 'node:crypto';

export class UnsafeTargetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsafeTargetError';
  }
}

function ipv4ToInt(ip: string): number {
  return ip.split('.').reduce((acc, part) => (acc * 256) + Number(part), 0);
}

const BLOCKED_V4: Array<[string, number]> = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
];

/** True when an IP literal is loopback, private, link-local, metadata or otherwise non-public. */
export function isNonPublicAddress(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) {
    const value = ipv4ToInt(ip);
    return BLOCKED_V4.some(([base, bits]) => {
      const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
      return ((value & mask) >>> 0) === ((ipv4ToInt(base) & mask) >>> 0);
    });
  }
  if (family === 6) {
    const lower = ip.toLowerCase().replace(/^\[|\]$/g, '');
    const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isNonPublicAddress(mapped[1]);
    if (lower === '::' || lower === '::1') return true;
    const first = parseInt(lower.split(':')[0] || '0', 16);
    if ((first & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
    if ((first & 0xffc0) === 0xfe80) return true; // fe80::/10 link local
    if ((first & 0xff00) === 0xff00) return true; // ff00::/8 multicast
    return false;
  }
  return true; // not an IP literal: treat as unsafe for this check
}

export interface EndpointPolicyOptions {
  /** Hostnames explicitly trusted (e.g. internal service names); compared case-insensitively. */
  allowHosts?: string[];
  /** Injected for tests; defaults to DNS lookup of every address. */
  resolve?: (hostname: string) => Promise<string[]>;
}

export function allowedHostsFromEnv(value: string | undefined): string[] {
  return (value || '').split(',').map((h) => h.trim().toLowerCase()).filter(Boolean);
}

/** Normalise a base URL for comparison: drop trailing slashes, query and fragment. */
export function normalizeBaseUrl(raw: string): string | undefined {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
    if (url.username || url.password) return undefined;
    url.search = '';
    url.hash = '';
    return url.toString().replace(/\/+$/, '');
  } catch {
    return undefined;
  }
}

/** Parse an operator allow-list of service base URLs (comma separated). */
export function allowedServiceUrlsFromEnv(value: string | undefined): string[] {
  return (value || '').split(',')
    .map((v) => normalizeBaseUrl(v.trim()))
    .filter((v): v is string => typeof v === 'string');
}

/**
 * Return the operator-configured allow-list entry matching `endpoint`, or undefined.
 * Callers must build outbound URLs from the returned entry, never from `endpoint`.
 */
export function matchAllowedServiceUrl(endpoint: string, allowList: string[]): string | undefined {
  const normalized = normalizeBaseUrl(endpoint);
  if (!normalized) return undefined;
  return allowList.find((entry) => entry === normalized);
}

/** Health-check paths the gateway will request; anything else falls back to /health. */
export const HEALTH_CHECK_PATHS = ['/health', '/healthz', '/status', '/api/health', '/api/status'];

export function pickHealthCheckPath(value: string | undefined): string {
  return HEALTH_CHECK_PATHS.find((p) => p === value) || '/health';
}

async function defaultResolve(hostname: string): Promise<string[]> {
  const records = await dnsLookup(hostname, { all: true, verbatim: true });
  return records.map((r) => r.address);
}

/**
 * Validate a service endpoint before the server makes requests to it.
 * Only http(s), no embedded credentials, and the host must resolve solely to
 * public addresses unless it is explicitly allow-listed.
 */
export async function assertSafeServiceEndpoint(raw: string, options: EndpointPolicyOptions = {}): Promise<string> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new UnsafeTargetError('Service endpoint is not a valid URL');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new UnsafeTargetError('Service endpoint must use http or https');
  }
  if (url.username || url.password) {
    throw new UnsafeTargetError('Service endpoint must not embed credentials');
  }
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const allow = (options.allowHosts || []).map((h) => h.toLowerCase());
  if (!allow.includes(host)) {
    if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal')) {
      throw new UnsafeTargetError('Service endpoint host is not public');
    }
    const addresses = isIP(host) ? [host] : await (options.resolve || defaultResolve)(host);
    if (addresses.length === 0 || addresses.some(isNonPublicAddress)) {
      throw new UnsafeTargetError('Service endpoint host is not public');
    }
  }
  return url.toString().replace(/\/+$/, '');
}

/** Health-check paths are plain absolute URL paths; no scheme, authority, traversal or query. */
export function isSafeHealthCheckPath(value: string): boolean {
  return /^\/[A-Za-z0-9._~\-/]*$/.test(value) && !value.includes('//') && !value.split('/').includes('..');
}

/** Resolve `candidate` and require it to stay inside `root` (no traversal, no absolute escape). */
export function resolveWithinRoot(root: string, candidate: string): string {
  if (typeof candidate !== 'string' || candidate.length === 0 || candidate.includes('\0')) {
    throw new UnsafeTargetError('Invalid path');
  }
  const base = path.resolve(root);
  const resolved = path.resolve(base, candidate);
  if (resolved !== base && !resolved.startsWith(base + path.sep)) {
    throw new UnsafeTargetError('Path is outside the permitted content root');
  }
  return resolved;
}

/** Constant-time comparison of a presented token against the configured one. Fails closed when unset. */
export function tokenMatches(presented: unknown, configured: string | undefined): boolean {
  if (!configured || typeof presented !== 'string' || presented.length === 0) return false;
  const a = Buffer.from(presented);
  const b = Buffer.from(configured);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Character-set guard for Bitcoin addresses used as URL path segments (base58 / bech32 alphabets). */
export const BITCOIN_ADDRESS_RE = /^[A-Za-z0-9]{14,90}$/;
export const BLOCK_ID_RE = /^(?:[0-9a-fA-F]{64}|\d{1,9})$/;
export const HEX64_RE = /^[0-9a-fA-F]{64}$/;
export const COINGECKO_ID_RE = /^[a-z0-9][a-z0-9-]{0,99}$/;

export function requireMatch(value: unknown, re: RegExp, label: string): string {
  if (typeof value !== 'string' || !re.test(value)) {
    throw new UnsafeTargetError(`Invalid ${label}`);
  }
  return value;
}
