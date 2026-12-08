// Hybrid operations require independently verified standardized providers.
import { requireVerifiedPostQuantum } from './unavailable';

async function generateRsaKyberKeyPair(): Promise<{ publicKey: Buffer; privateKey: Buffer }> { return requireVerifiedPostQuantum(); }
async function generateEcdsaDilithiumKeyPair(): Promise<{ publicKey: Buffer; privateKey: Buffer }> { return requireVerifiedPostQuantum(); }
async function encryptRsaKyber(_data: Buffer, _publicKey: Buffer): Promise<Buffer> { return requireVerifiedPostQuantum(); }
async function decryptRsaKyber(_encryptedData: Buffer, _privateKey: Buffer): Promise<Buffer> { return requireVerifiedPostQuantum(); }
async function signEcdsaDilithium(_data: Buffer, _privateKey: Buffer): Promise<Buffer> { return requireVerifiedPostQuantum(); }
async function verifyEcdsaDilithium(_data: Buffer, _signature: Buffer, _publicKey: Buffer): Promise<boolean> { return false; }
export const hybridCrypto = { generateRsaKyberKeyPair, generateEcdsaDilithiumKeyPair, encryptRsaKyber, decryptRsaKyber, signEcdsaDilithium, verifyEcdsaDilithium, isAvailable: false as const };
