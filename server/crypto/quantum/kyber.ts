// Legacy algorithm identifiers only. No simulated or unverified primitive is permitted.
import { requireVerifiedPostQuantum } from './unavailable';

export enum KyberMode {
  KYBER_512 = 'kyber512',   // Security roughly equivalent to AES-128
  KYBER_768 = 'kyber768',   // Security roughly equivalent to AES-192
  KYBER_1024 = 'kyber1024'  // Security roughly equivalent to AES-256
}

async function generateKeyPair(_mode: KyberMode = KyberMode.KYBER_1024): Promise<{ publicKey: Buffer; privateKey: Buffer }> { return requireVerifiedPostQuantum(); }
async function encrypt(_data: Buffer, _publicKey: Buffer): Promise<Buffer> { return requireVerifiedPostQuantum(); }
async function decrypt(_encryptedData: Buffer, _privateKey: Buffer): Promise<Buffer> { return requireVerifiedPostQuantum(); }
function getSecurityLevel(_key: Buffer): number { return requireVerifiedPostQuantum(); }

export const kyber = { KyberMode, generateKeyPair, encrypt, decrypt, getSecurityLevel, isAvailable: false as const };
