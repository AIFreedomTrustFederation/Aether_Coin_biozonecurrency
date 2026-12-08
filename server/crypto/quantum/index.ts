// Standard hash and password KDF are real operations; PQC is unavailable pending provider verification.
import crypto from 'node:crypto';
import { hashPassword, verifyPassword, type PasswordVerification } from '../../../shared/security/password-hash';
import { kyber } from './kyber';
import { dilithium } from './dilithium';
import { sphincsPlus as sphincs } from './sphincs';
import { hybridCrypto } from './hybrid';
import { requireVerifiedPostQuantum } from './unavailable';
export { kyber, dilithium, sphincs, hybridCrypto };

export enum QuantumSecurityLevel {
  STANDARD = 'standard',
  ENHANCED = 'enhanced',
  QUANTUM = 'quantum'
}

/**
 * Supported Post-Quantum Algorithms
 */
export enum PostQuantumAlgorithm {
  KYBER = 'kyber',
  DILITHIUM = 'dilithium',
  SPHINCS_PLUS = 'sphincs+',
  HYBRID_RSA_KYBER = 'hybrid-rsa-kyber',
  HYBRID_ECDSA_DILITHIUM = 'hybrid-ecdsa-dilithium'
}


export function quantumResistantHash(data: string | Buffer): string { return crypto.createHash('sha512').update(data).digest('hex'); }
export async function generateQuantumSignature(_data: string | Buffer, _privateKey: Buffer, _algorithm = PostQuantumAlgorithm.DILITHIUM): Promise<Buffer> { return requireVerifiedPostQuantum(); }
export async function verifyQuantumSignature(_data: string | Buffer, _signature: Buffer, _publicKey: Buffer, _algorithm = PostQuantumAlgorithm.DILITHIUM): Promise<boolean> { return false; }
export async function generateQuantumKeyPair(_algorithm = PostQuantumAlgorithm.KYBER): Promise<{ publicKey: Buffer; privateKey: Buffer }> { return requireVerifiedPostQuantum(); }
export async function encryptQuantum(_data: string | Buffer, _publicKey: Buffer, _algorithm = PostQuantumAlgorithm.KYBER): Promise<Buffer> { return requireVerifiedPostQuantum(); }
export async function decryptQuantum(_encryptedData: Buffer, _privateKey: Buffer, _algorithm = PostQuantumAlgorithm.KYBER): Promise<Buffer> { return requireVerifiedPostQuantum(); }
export async function createQuantumAuthToken(_userId: number, _expiresIn = 3600, _privateKey: Buffer, _algorithm = PostQuantumAlgorithm.DILITHIUM): Promise<string> { return requireVerifiedPostQuantum(); }
export async function verifyQuantumAuthToken(_token: string, _publicKey: Buffer, _algorithm = PostQuantumAlgorithm.DILITHIUM): Promise<unknown> { return requireVerifiedPostQuantum(); }
export async function hashPasswordQuantum(password: string): Promise<string> { return hashPassword(password); }
export async function verifyPasswordQuantum(password: string, hash: string): Promise<boolean> { return (await verifyPassword(password, hash)).valid; }
export async function verifyPasswordQuantumWithUpgrade(password: string, hash: string): Promise<PasswordVerification> { return verifyPassword(password, hash); }
export function encryptData(_data: string): string { return requireVerifiedPostQuantum(); }
export function decryptData(_encrypted: string): string { return requireVerifiedPostQuantum(); }
export const quantumSecurity = { QuantumSecurityLevel, PostQuantumAlgorithm, quantumResistantHash, generateQuantumSignature, verifyQuantumSignature, generateQuantumKeyPair, encryptQuantum, decryptQuantum, createQuantumAuthToken, verifyQuantumAuthToken, hashPasswordQuantum, verifyPasswordQuantum, verifyPasswordQuantumWithUpgrade, kyber, dilithium, sphincs, hybridCrypto };
