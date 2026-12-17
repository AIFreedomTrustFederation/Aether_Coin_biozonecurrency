// Legacy algorithm identifiers only. No simulated or unverified primitive is permitted.
import { requireVerifiedPostQuantum } from './unavailable';

export enum DilithiumMode {
  DILITHIUM_2 = 'dilithium2',     // Security roughly equivalent to AES-128
  DILITHIUM_3 = 'dilithium3',     // Security roughly equivalent to AES-192
  DILITHIUM_5 = 'dilithium5'      // Security roughly equivalent to AES-256
}

async function generateKeyPair(_mode: DilithiumMode = DilithiumMode.DILITHIUM_5): Promise<{ publicKey: Buffer; privateKey: Buffer }> { return requireVerifiedPostQuantum(); }
async function sign(_data: Buffer, _privateKey: Buffer): Promise<Buffer> { return requireVerifiedPostQuantum(); }
async function verify(_data: Buffer, _signature: Buffer, _publicKey: Buffer): Promise<boolean> { return false; }
function getSecurityLevel(_key: Buffer): number { return requireVerifiedPostQuantum(); }

export const dilithium = { DilithiumMode, generateKeyPair, sign, verify, getSecurityLevel, isAvailable: false as const };
