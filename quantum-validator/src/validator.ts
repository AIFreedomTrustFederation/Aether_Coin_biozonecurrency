/**
 * Legacy request validator. No verified cryptographic provider is connected.
 * Structural fields, timestamps and caller-supplied signatures cannot authenticate.
 */
import type { Transaction } from './blockchain/consensus-validator.js';

export function validateRequest(
  _requestData: Record<string, any>,
  _securityLevel: number = 3
): ValidationResult {
  return {
    isValid: false,
    securityScore: 0,
    threatLevel: 'high',
    anomalies: ['Verified request authentication is unavailable'],
    recommendations: ['Use an independently reviewed authentication provider before enabling this interface']
  };
}

/**
 * Analyze transactions for quantum computing threats
 * 
 * @param transactions The transactions to analyze
 * @returns Threat analysis results
 */
export function analyzeQuantumThreats(transactions: Transaction[]): ThreatAnalysis {
  // Default result
  const result: ThreatAnalysis = {
    threatLevel: 'low',
    anomalies: 0,
    details: 'No quantum threats detected',
    recommendations: []
  };
  
  // No transactions to analyze
  if (!transactions || transactions.length === 0) {
    result.details = 'No transactions to analyze';
    result.recommendations.push('Provide transactions for quantum threat analysis');
    return result;
  }
  
  // Count transactions without quantum protection
  const nonQuantumProtected = transactions.filter(tx => 
    !tx.signature || !(tx.data?.quantumProtection || tx.data?.quantumSignature)
  ).length;
  
  const percentNonProtected = (nonQuantumProtected / transactions.length) * 100;
  
  // Analyze threat level based on percentage of non-protected transactions
  if (percentNonProtected > 80) {
    result.threatLevel = 'high';
    result.anomalies = nonQuantumProtected;
    result.details = 'High percentage of transactions without quantum protection';
    result.recommendations = [
      'Implement quantum-resistant signatures for all transactions',
      'Use post-quantum cryptography libraries like CRYSTALS-Kyber',
      'Add quantum entropy sources to transaction signing'
    ];
  } else if (percentNonProtected > 40) {
    result.threatLevel = 'medium';
    result.anomalies = nonQuantumProtected;
    result.details = 'Significant percentage of transactions without quantum protection';
    result.recommendations = [
      'Increase quantum-resistant signature coverage',
      'Upgrade to post-quantum cryptography for critical transactions'
    ];
  } else if (percentNonProtected > 0) {
    result.threatLevel = 'low';
    result.anomalies = nonQuantumProtected;
    result.details = 'Small percentage of transactions without quantum protection';
    result.recommendations = [
      'Complete quantum protection coverage for all transactions'
    ];
  }
  
  return result;
}

/**
 * Threat level classification
 */
export type ThreatLevel = 'low' | 'medium' | 'high';

/**
 * Validation result for blockchain requests
 */
export interface ValidationResult {
  /** Whether the request passed validation */
  isValid: boolean;
  
  /** Security score (0-100) */
  securityScore: number;
  
  /** Threat level classification */
  threatLevel: ThreatLevel;
  
  /** Detected anomalies or issues */
  anomalies: string[];
  
  /** Recommendations for improvement */
  recommendations: string[];
}

/**
 * Quantum threat analysis results
 */
export interface ThreatAnalysis {
  /** Overall threat level */
  threatLevel: ThreatLevel;
  
  /** Number of detected anomalies */
  anomalies: number;
  
  /** Detailed threat description */
  details: string;
  
  /** Recommendations to mitigate threats */
  recommendations: string[];
}