import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { ethers } from 'ethers';
import { STORAGE_KEYS } from '../constants';

const ENCRYPTION_ALGORITHM = 'aes-256-gcm';
const KEY_DERIVATION_ITERATIONS = 100000;

/**
 * Generate random bytes
 */
export async function generateRandomBytes(length: number): Promise<Uint8Array> {
  const randomBytes = await Crypto.getRandomBytesAsync(length);
  return randomBytes;
}

/**
 * Derive encryption key from password
 */
async function deriveKey(
  password: string,
  salt: Uint8Array
): Promise<Uint8Array> {
  // Use SHA-256 based key derivation
  const encoder = new TextEncoder();
  const passwordBytes = encoder.encode(password);

  // Simple PBKDF2-like derivation using multiple hashes
  let key = new Uint8Array([...passwordBytes, ...salt]);

  for (let i = 0; i < KEY_DERIVATION_ITERATIONS; i++) {
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      Array.from(key)
        .map((b) => String.fromCharCode(b))
        .join(''),
      { encoding: Crypto.CryptoEncoding.BASE64 }
    );
    key = Uint8Array.from(atob(hash), (c) => c.charCodeAt(0));
  }

  return key.slice(0, 32);
}

/**
 * Encrypt private key with password
 */
export async function encryptPrivateKey(
  privateKey: string,
  password: string
): Promise<string> {
  const salt = await generateRandomBytes(16);
  const iv = await generateRandomBytes(12);
  const key = await deriveKey(password, salt);

  // Use ethers encryption for consistency
  const wallet = new ethers.Wallet(privateKey);
  const encrypted = await wallet.encrypt(password);

  return encrypted;
}

/**
 * Decrypt private key with password
 */
export async function decryptPrivateKey(
  encryptedJson: string,
  password: string
): Promise<string> {
  const wallet = await ethers.Wallet.fromEncryptedJson(encryptedJson, password);
  return wallet.privateKey;
}

/**
 * Store encrypted private key securely
 */
export async function storePrivateKey(
  address: string,
  encryptedKey: string
): Promise<void> {
  const key = `${STORAGE_KEYS.ENCRYPTED_KEY}_${address}`;
  await SecureStore.setItemAsync(key, encryptedKey, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

/**
 * Retrieve encrypted private key
 */
export async function getEncryptedPrivateKey(
  address: string
): Promise<string | null> {
  const key = `${STORAGE_KEYS.ENCRYPTED_KEY}_${address}`;
  return SecureStore.getItemAsync(key);
}

/**
 * Delete stored private key
 */
export async function deletePrivateKey(address: string): Promise<void> {
  const key = `${STORAGE_KEYS.ENCRYPTED_KEY}_${address}`;
  await SecureStore.deleteItemAsync(key);
}

/**
 * Check if biometric authentication is available
 */
export async function isBiometricAvailable(): Promise<boolean> {
  try {
    const { isAvailable } = await import('expo-local-authentication').then(
      (m) => m.hasHardwareAsync().then((hasHardware) => ({ isAvailable: hasHardware }))
    );
    return isAvailable;
  } catch {
    return false;
  }
}

/**
 * Authenticate with biometrics
 */
export async function authenticateWithBiometrics(
  promptMessage = 'Authenticate to continue'
): Promise<boolean> {
  try {
    const LocalAuthentication = await import('expo-local-authentication');

    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      return false;
    }

    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!isEnrolled) {
      return false;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      fallbackLabel: 'Use password',
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });

    return result.success;
  } catch {
    return false;
  }
}

/**
 * Generate new mnemonic
 */
export function generateMnemonic(): string {
  const wallet = ethers.Wallet.createRandom();
  return wallet.mnemonic!.phrase;
}

/**
 * Create wallet from mnemonic
 */
export function walletFromMnemonic(
  mnemonic: string,
  path = "m/44'/60'/0'/0/0"
): ethers.HDNodeWallet {
  return ethers.HDNodeWallet.fromPhrase(mnemonic, undefined, path);
}

/**
 * Create wallet from private key
 */
export function walletFromPrivateKey(privateKey: string): ethers.Wallet {
  const normalizedKey = privateKey.startsWith('0x')
    ? privateKey
    : `0x${privateKey}`;
  return new ethers.Wallet(normalizedKey);
}

/**
 * Hash data with SHA-256
 */
export async function sha256(data: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    data,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
}
