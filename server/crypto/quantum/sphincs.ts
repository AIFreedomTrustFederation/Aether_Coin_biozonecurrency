// Legacy algorithm identifiers only. No simulated or unverified primitive is permitted.
import { requireVerifiedPostQuantum } from './unavailable';

export enum SphincsMode {
  SPHINCS_128F = 'sphincs-128f',  // Fast variant with 128-bit security
  SPHINCS_128S = 'sphincs-128s',  // Small variant with 128-bit security
  SPHINCS_192F = 'sphincs-192f',  // Fast variant with 192-bit security
  SPHINCS_192S = 'sphincs-192s',  // Small variant with 192-bit security
  SPHINCS_256F = 'sphincs-256f',  // Fast variant with 256-bit security
  SPHINCS_256S = 'sphincs-256s'   // Small variant with 256-bit security
}

async function generateKeyPair(_mode: SphincsMode = SphincsMode.SPHINCS_256S): Promise<{ publicKey: Buffer; privateKey: Buffer }> { return requireVerifiedPostQuantum(); }
async function sign(_data: Buffer, _privateKey: Buffer): Promise<Buffer> { return requireVerifiedPostQuantum(); }
async function verify(_data: Buffer, _signature: Buffer, _publicKey: Buffer): Promise<boolean> { return false; }
function getSecurityLevel(_key: Buffer): number { return requireVerifiedPostQuantum(); }

export const sphincsPlus = { SphincsMode, generateKeyPair, sign, verify, getSecurityLevel, isAvailable: false as const };
