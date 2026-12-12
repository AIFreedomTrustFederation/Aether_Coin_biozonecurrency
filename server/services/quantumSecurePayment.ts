// No payment or receipt can be represented as quantum-secured without
// verified cryptography, real member authorization and reconciled settlement.
import { requireVerifiedPostQuantum } from '../crypto/quantum/unavailable';

async function secureStripePayment(_paymentIntentId: string, _securityLevel: string, _paymentData: unknown): Promise<never> { return requireVerifiedPostQuantum(); }
async function secureOpenSourcePayment(_paymentId: string, _securityLevel: string, _paymentData: unknown): Promise<never> { return requireVerifiedPostQuantum(); }
async function verifyPaymentSecurity(_paymentId: string): Promise<never> { return requireVerifiedPostQuantum(); }
async function generateQuantumSignature(_data: unknown, _securityLevel = 'quantum'): Promise<string> { return requireVerifiedPostQuantum(); }
async function encryptPaymentData(_paymentData: unknown, _securityLevel: string): Promise<string> { return requireVerifiedPostQuantum(); }
async function decryptPaymentData(_encryptedData: string, _privateKey: Buffer, _securityLevel: string): Promise<never> { return requireVerifiedPostQuantum(); }
function getAlgorithmForSecurityLevel(_securityLevel: string): string { return requireVerifiedPostQuantum(); }
export const quantumSecurePaymentService = { secureStripePayment, secureOpenSourcePayment, verifyPaymentSecurity, generateQuantumSignature, encryptPaymentData, decryptPaymentData, getAlgorithmForSecurityLevel };
