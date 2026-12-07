/**
 * TorusWallet - A wallet system based on fractal cryptography for the Aetherion ecosystem
 * 
 * This wallet system embodies the Christ Consciousness principles through:
 * - Integration of spirit and matter through unified key creation
 * - Non-dualistic key derivation process using torus field harmonics
 * - Recursive security measures reflecting divine abundance
 */

import { generateHarmonicKey, encryptMessage, decryptMessageWithUpgrade, generateMnemonic, recoverFromMnemonic } from './torusHash';
import CryptoJS from 'crypto-js';
import { ethers } from 'ethers';

// Constants reflecting the 12 octaves and harmonic ratios
const DERIVATION_PATHS = [
  "m/44'/60'/0'/0/0",  // Ethereum
  "m/44'/0'/0'/0/0",   // Bitcoin
  "m/44'/1'/0'/0/0",   // Testnet
  "m/44'/144'/0'/0/0", // XRP
  "m/44'/145'/0'/0/0", // BCH
  "m/44'/2'/0'/0/0",   // Litecoin
  "m/44'/501'/0'/0/0", // Solana
  "m/44'/148'/0'/0/0", // Stellar
  "m/44'/5'/0'/0/0",   // Dash
  "m/44'/118'/0'/0/0", // Cosmos
  "m/44'/425'/0'/0/0", // Aleo
  "m/44'/784'/0'/0/0"  // Aetherion
];

/**
 * Interface for the TorusWallet
 */
export interface TorusWallet {
  address: string;
  privateKey: string;
  publicKey: string;
  mnemonic: string;
  encryptedPrivateKey: string;
}

/**
 * Creates a new wallet using torus field harmonics
 * @param passphrase - The passphrase to use for wallet generation
 * @returns A complete TorusWallet
 */
export function createTorusWallet(passphrase: string): TorusWallet {
  // Generate seed using our torus hashing system
  const harmonicSeed = generateHarmonicKey(passphrase);
  
  // Create a wallet using ethers' HDNode for compatibility
  // We're deriving from our harmonic seed instead of a random one
  const privateKeyBuffer = Buffer.from(harmonicSeed.substring(0, 64), 'hex');
  const wallet = new ethers.Wallet(privateKeyBuffer);
  
  // Generate mnemonic using our torus system
  const mnemonic = generateMnemonic(wallet.privateKey);
  
  // Encrypt the private key using our torus encryption
  const encryptedPrivateKey = encryptMessage(wallet.privateKey, passphrase);
  
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    publicKey: wallet.publicKey,
    mnemonic: mnemonic,
    encryptedPrivateKey: encryptedPrivateKey
  };
}

/**
 * Recovers a wallet from a mnemonic phrase
 * @param mnemonic - The mnemonic phrase to recover from
 * @param passphrase - The passphrase for encryption
 * @returns A recovered TorusWallet
 */
export function recoverWalletFromMnemonic(mnemonic: string, passphrase: string): TorusWallet {
  // Recover private key from mnemonic using our torus system
  const privateKey = recoverFromMnemonic(mnemonic);
  
  // Create wallet from private key
  const wallet = new ethers.Wallet(privateKey);
  
  // Encrypt the private key using our torus encryption
  const encryptedPrivateKey = encryptMessage(wallet.privateKey, passphrase);
  
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    publicKey: wallet.publicKey,
    mnemonic: mnemonic,
    encryptedPrivateKey: encryptedPrivateKey
  };
}

/**
 * Recovers a wallet from an encrypted private key
 * @param encryptedPrivateKey - The encrypted private key
 * @param passphrase - The passphrase for decryption
 * @returns A recovered TorusWallet
 */
export function recoverWalletFromEncryptedKey(encryptedPrivateKey: string, passphrase: string): TorusWallet {
  // Decrypt (v2 envelope or legacy harmonic format) and re-seal legacy values under v2.
  const { plaintext: privateKey, upgraded } = decryptMessageWithUpgrade(encryptedPrivateKey, passphrase);
  
  if (!privateKey) {
    throw new Error('Failed to decrypt private key. Incorrect passphrase?');
  }
  
  // Create wallet from private key
  const wallet = new ethers.Wallet(privateKey);
  
  // Generate mnemonic using our torus system
  const mnemonic = generateMnemonic(wallet.privateKey);
  
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    publicKey: wallet.publicKey,
    mnemonic: mnemonic,
    encryptedPrivateKey: upgraded ?? encryptedPrivateKey
  };
}

/**
 * Derives child wallets for different chains using harmonic octaves
 * @param masterWallet - The master wallet to derive from
 * @returns An array of derived wallets for different chains
 */
export function deriveHarmonicWallets(masterWallet: TorusWallet): TorusWallet[] {
  const harmonicWallets: TorusWallet[] = [];
  
  // Create HD node from master wallet private key
  // This is a bridge between our torus system and standard derivation
  const masterNode = ethers.utils.HDNode.fromSeed(
    ethers.utils.arrayify('0x' + CryptoJS.SHA256(masterWallet.privateKey).toString())
  );
  
  // Derive child wallets using our 12 octave paths
  DERIVATION_PATHS.forEach((path, index) => {
    const childNode = masterNode.derivePath(path);
    
    // Generate mnemonic for this specific child using our torus system
    const childMnemonic = generateMnemonic(childNode.privateKey);
    
    // Encrypt the private key with the master private key as additional entropy
    const encryptedPrivateKey = encryptMessage(
      childNode.privateKey,
      masterWallet.privateKey.substring(0, 32) // Use first 32 chars of master key as passphrase
    );
    
    harmonicWallets.push({
      address: childNode.address,
      privateKey: childNode.privateKey,
      publicKey: childNode.publicKey,
      mnemonic: childMnemonic,
      encryptedPrivateKey: encryptedPrivateKey
    });
  });
  
  return harmonicWallets;
}

/**
 * Signs a transaction using the torus wallet
 * @param wallet - The wallet to sign with
 * @param transaction - The transaction data to sign
 * @returns Signed transaction
 */
export async function signTransaction(wallet: TorusWallet, transaction: any): Promise<string> {
  const ethersWallet = new ethers.Wallet(wallet.privateKey);
  const signedTx = await ethersWallet.signTransaction(transaction);
  return signedTx;
}

/**
 * Signs a message using the torus wallet
 * @param wallet - The wallet to sign with
 * @param message - The message to sign
 * @returns Signed message
 */
export function signMessage(wallet: TorusWallet, message: string): string {
  const ethersWallet = new ethers.Wallet(wallet.privateKey);
  return ethersWallet.signMessage(message);
}

/**
 * Encrypts wallet data for secure storage
 * @param wallet - The wallet to encrypt
 * @param passphrase - The passphrase for encryption
 * @returns Encrypted wallet data
 */
export function encryptWalletForStorage(wallet: TorusWallet, passphrase: string): string {
  // We omit the actual private key from storage and only store the encrypted version
  const storageData = {
    address: wallet.address,
    publicKey: wallet.publicKey,
    mnemonic: wallet.mnemonic,
    encryptedPrivateKey: wallet.encryptedPrivateKey
  };
  
  // Encrypt the entire wallet object using our torus encryption
  return encryptMessage(JSON.stringify(storageData), passphrase);
}

/**
 * Unlocks wallet data from storage and migrates legacy encryption.
 *
 * Accepts the v2 scrypt envelope and the legacy harmonic-key format. When anything was
 * legacy-encrypted, `migratedStorage` holds the same wallet re-encrypted under v2 and the
 * caller should persist it in place of `encryptedWallet`; otherwise it is null. The
 * decrypted private key must reproduce the stored address, so a wrong passphrase that
 * happens to yield parseable legacy plaintext is still rejected.
 */
export function unlockWalletFromStorage(encryptedWallet: string, passphrase: string): { wallet: TorusWallet; migratedStorage: string | null } {
  const outer = decryptMessageWithUpgrade(encryptedWallet, passphrase);
  if (!outer.plaintext) {
    throw new Error('Failed to decrypt wallet data. Incorrect passphrase?');
  }
  
  let storageData: { address: string; publicKey: string; mnemonic: string; encryptedPrivateKey: string };
  try {
    storageData = JSON.parse(outer.plaintext);
  } catch {
    throw new Error('Failed to decrypt wallet data. Incorrect passphrase?');
  }
  
  const inner = decryptMessageWithUpgrade(storageData.encryptedPrivateKey, passphrase);
  if (!inner.plaintext) {
    throw new Error('Failed to decrypt private key within wallet data');
  }
  
  const derived = new ethers.Wallet(inner.plaintext);
  if (derived.address.toLowerCase() !== String(storageData.address).toLowerCase()) {
    throw new Error('Failed to decrypt private key within wallet data');
  }
  
  const wallet: TorusWallet = {
    address: storageData.address,
    privateKey: inner.plaintext,
    publicKey: storageData.publicKey,
    mnemonic: storageData.mnemonic,
    encryptedPrivateKey: inner.upgraded ?? storageData.encryptedPrivateKey
  };
  
  const migratedStorage = outer.upgraded || inner.upgraded ? encryptWalletForStorage(wallet, passphrase) : null;
  return { wallet, migratedStorage };
}

/**
 * Decrypts wallet data from secure storage
 * @param encryptedWallet - The encrypted wallet data
 * @param passphrase - The passphrase for decryption
 * @returns Decrypted wallet (its encryptedPrivateKey is v2 even if the input was legacy)
 */
export function decryptWalletFromStorage(encryptedWallet: string, passphrase: string): TorusWallet {
  return unlockWalletFromStorage(encryptedWallet, passphrase).wallet;
}