// Legacy quantum authentication is unavailable. Never trust a caller's bearer
// header or asserted user ID without a real issuer and verified credentials.
import type { Request, Response, NextFunction } from 'express';
import { quantumSecurity } from '../crypto/quantum/index';
import { requireVerifiedPostQuantum } from '../crypto/quantum/unavailable';

export async function createQuantumAuthToken(_userId: number, _expiresIn = 3600): Promise<string> { return requireVerifiedPostQuantum(); }
export async function verifyQuantumAuthToken(_token: string): Promise<never> { return requireVerifiedPostQuantum(); }
export async function quantumAuthMiddleware(_req: Request, res: Response, _next: NextFunction) {
  return res.status(503).json({ error: 'Authentication method unavailable', code: 'PQC_UNAVAILABLE' });
}
export async function hybridAuthMiddleware(_req: Request, res: Response, _next: NextFunction) {
  return res.status(503).json({ error: 'Authentication method unavailable', code: 'PQC_UNAVAILABLE' });
}
export function hashPasswordQuantum(password: string): Promise<string> { return quantumSecurity.hashPasswordQuantum(password); }
export function verifyPasswordQuantum(password: string, hash: string): Promise<boolean> { return quantumSecurity.verifyPasswordQuantum(password, hash); }
export function verifyPasswordQuantumWithUpgrade(password: string, hash: string) { return quantumSecurity.verifyPasswordQuantumWithUpgrade(password, hash); }
export const quantumAuth = { createQuantumAuthToken, verifyQuantumAuthToken, quantumAuthMiddleware, hybridAuthMiddleware, hashPasswordQuantum, verifyPasswordQuantum, verifyPasswordQuantumWithUpgrade };
