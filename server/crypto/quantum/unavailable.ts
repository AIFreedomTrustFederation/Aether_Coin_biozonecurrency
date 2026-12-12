/** Security boundary: unsupported cryptography cannot generate or validate credentials. */
export function requireVerifiedPostQuantum(): never {
  throw Object.assign(new Error('Verified post-quantum provider unavailable'), { code: 'PQC_UNAVAILABLE' });
}
