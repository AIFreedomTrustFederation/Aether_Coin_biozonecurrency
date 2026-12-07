/**
 * Wallet Utilities for Aetherion
 * 
 * This file contains functions for creating and managing wallets,
 * as well as cryptographic functions for signing and verifying transactions.
 */

import CryptoJS from 'crypto-js';
import { sealWithPassphrase, openWithPassphrase, isV2Envelope } from '../../security/wallet-kdf';
import { Transaction, AetherionWallet } from '../types';
import * as ethers from 'ethers';

const { SHA256 } = CryptoJS;

// HD Wallet Path (similar to BIP44)
const HD_PATH = "m/44'/60'/0'/0/0";

/**
 * Generate a cryptographically secure random mnemonic phrase
 * @returns Mnemonic phrase (12 words)
 */
export function generateMnemonic(): string {
  // In a real implementation, we would use ethers.Wallet.createRandom()
  // to generate a proper BIP39 mnemonic, but for simplicity we'll
  // simulate it here
  const wallet = ethers.Wallet.createRandom();
  return wallet.mnemonic?.phrase || '';
}

/**
 * Create a wallet from a mnemonic phrase
 * @param mnemonic Mnemonic phrase
 * @returns Wallet object
 */
export function createWalletFromMnemonic(mnemonic: string): AetherionWallet {
  try {
    // Create HD wallet from mnemonic
    const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic, undefined, HD_PATH);
    
    // Create wallet object
    const wallet: AetherionWallet = {
      address: hdNode.address,
      privateKey: hdNode.privateKey,
      publicKey: hdNode.publicKey,
      balance: 0
    };
    
    return wallet;
  } catch (error) {
    throw new Error('Invalid mnemonic phrase');
  }
}

/**
 * Create a new random wallet
 * @returns Wallet object and mnemonic
 */
export function createWallet(): { wallet: AetherionWallet; mnemonic: string } {
  const mnemonic = generateMnemonic();
  const wallet = createWalletFromMnemonic(mnemonic);
  
  return { wallet, mnemonic };
}

/**
 * Create a wallet from a private key
 * @param privateKey Private key (with or without 0x prefix)
 * @returns Wallet object
 */
export function createWalletFromPrivateKey(privateKey: string): AetherionWallet {
  try {
    // Ensure privateKey has 0x prefix
    if (!privateKey.startsWith('0x')) {
      privateKey = '0x' + privateKey;
    }
    
    // Create wallet from private key
    const wallet = new ethers.Wallet(privateKey);
    
    return {
      address: wallet.address,
      privateKey: wallet.privateKey,
      publicKey: wallet.publicKey,
      balance: 0
    };
  } catch (error) {
    throw new Error('Invalid private key');
  }
}

/**
 * Sign a transaction with a wallet's private key
 * @param transaction Transaction to sign
 * @param privateKey Private key to sign with
 * @returns Signed transaction
 */
export function signTransaction(
  transaction: Omit<Transaction, 'signature'>,
  privateKey: string
): Transaction {
  try {
    // Create a wallet from the private key
    const wallet = new ethers.Wallet(privateKey);
    
    // Create a hash of the transaction
    const transactionData = JSON.stringify({
      fromAddress: transaction.fromAddress,
      toAddress: transaction.toAddress,
      amount: transaction.amount,
      timestamp: transaction.timestamp,
      fee: transaction.fee,
      data: transaction.data,
      nonce: transaction.nonce
    });
    
    // Sign the transaction data
    const messageBytes = ethers.toUtf8Bytes(transactionData);
    const messageHash = ethers.keccak256(messageBytes);
    
    // In a real implementation, we would use wallet.signMessage() or signDigest()
    // but as this is asynchronous, we'll simulate it for this example
    const signature = SHA256(privateKey + messageHash).toString();
    
    // Add signature to transaction
    return {
      ...transaction,
      signature
    } as Transaction;
  } catch (error) {
    throw new Error('Error signing transaction: ' + (error instanceof Error ? error.message : String(error)));
  }
}

/**
 * Verify a transaction's signature
 * @param transaction Transaction to verify
 * @returns True if signature is valid
 */
export function verifyTransaction(transaction: Transaction): boolean {
  // Mining rewards don't need verification
  if (transaction.fromAddress === null) return true;
  
  // Check if transaction has all required fields
  if (!transaction.signature || !transaction.fromAddress) {
    return false;
  }
  
  try {
    // Recreate the transaction hash
    const transactionData = JSON.stringify({
      fromAddress: transaction.fromAddress,
      toAddress: transaction.toAddress,
      amount: transaction.amount,
      timestamp: transaction.timestamp,
      fee: transaction.fee,
      data: transaction.data,
      nonce: transaction.nonce
    });
    
    // In a real implementation, we would recover the signer from the signature
    // and verify it matches the fromAddress, but for this example, we'll
    // simulate the verification
    
    // This is a simplified check - in a real system we would properly verify
    // the cryptographic signature
    const hasValidSignature = transaction.signature.length > 0;
    
    return hasValidSignature;
  } catch (error) {
    return false;
  }
}

/**
 * Generate a simple address from a public key
 * @param publicKey Public key
 * @returns Address
 */
export function getAddressFromPublicKey(publicKey: string): string {
  // In a real implementation, we would:
  // 1. Take the Keccak-256 hash of the public key
  // 2. Take the last 20 bytes
  // 3. Add 0x prefix
  // But for simplicity, we'll just return a shortened hash
  return '0x' + SHA256(publicKey).toString().substring(0, 40);
}

/**
 * Encrypt a private key with a password (AIFT-SECURITY-01: scrypt v2 envelope).
 *
 * Values written before the migration were HMAC-SHA256 digests, i.e. one-way: they
 * never contained recoverable key material, so there is nothing to migrate for them.
 * @param privateKey Private key to encrypt
 * @param password Password to encrypt with
 * @returns `aether:v2:scrypt:...` envelope
 */
export function encryptPrivateKey(privateKey: string, password: string): string {
  return sealWithPassphrase(privateKey, password);
}

/**
 * Decrypt a private key produced by encryptPrivateKey.
 * @param encryptedKey Encrypted private key (v2 envelope)
 * @param password Password to decrypt with
 * @returns Decrypted private key; throws on a wrong password
 */
export function decryptPrivateKey(encryptedKey: string, password: string): string {
  if (!isV2Envelope(encryptedKey)) {
    throw new Error('Legacy value is a one-way digest from the pre-v2 implementation; no key material is recoverable from it');
  }
  return openWithPassphrase(encryptedKey, password);
}

/** Pre-v2 keystores were simulated: 16-hex IV, 64-hex HMAC "ciphertext", no recoverable key. */
function isLegacySimulatedKeystore(keystore: any): boolean {
  const c = keystore?.crypto;
  return typeof c?.cipherparams?.iv === 'string' && c.cipherparams.iv.length === 16
    && typeof c?.ciphertext === 'string' && /^[0-9a-f]{64}$/.test(c.ciphertext);
}

/**
 * Create a keystore file (encrypted wallet): a standard Web3 Secret Storage v3 keystore
 * (scrypt N=2^17, r=8, p=1; AES-128-CTR; keccak MAC) produced by ethers.
 * @param wallet Wallet to encrypt
 * @param password Password to encrypt with
 * @returns Keystore JSON string
 */
export function createKeystore(wallet: AetherionWallet, password: string): string {
  if (!wallet.privateKey) {
    throw new Error('Cannot create a keystore without a private key');
  }
  return ethers.encryptKeystoreJsonSync({ address: wallet.address, privateKey: wallet.privateKey }, password);
}

/**
 * Restore a wallet from a keystore file
 * @param keystoreJson Keystore JSON string
 * @param password Password to decrypt with
 * @returns Wallet object (with privateKey for v3 keystores)
 */
export function restoreFromKeystore(keystoreJson: string, password: string): AetherionWallet {
  try {
    const keystore = JSON.parse(keystoreJson);
    
    // Simple validation
    // Web3 v3 keystores spell the section "crypto" or "Crypto" (ethers writes the latter).
    const section = keystore.crypto ?? keystore.Crypto;
    if (!keystore.address || !section || !section.ciphertext) {
      throw new Error('Invalid keystore format');
    }
    
    if (isLegacySimulatedKeystore(keystore)) {
      // Unchanged legacy behaviour: these files never held recoverable key material, so
      // only the address is restored (exactly as before the migration).
      return {
        address: '0x' + String(keystore.address).replace(/^0x/, ''),
        balance: 0
      };
    }
    
    const account = ethers.decryptKeystoreJsonSync(keystoreJson, password);
    return {
      address: account.address,
      privateKey: account.privateKey,
      balance: 0
    };
  } catch (error) {
    throw new Error('Error restoring wallet: ' + (error instanceof Error ? error.message : String(error)));
  }
}
