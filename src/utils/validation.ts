import { ethers } from 'ethers';
import { VALIDATION } from '../constants';

/**
 * Validate Ethereum address
 */
export function isValidAddress(address: string): boolean {
  try {
    return ethers.isAddress(address);
  } catch {
    return false;
  }
}

/**
 * Validate private key
 */
export function isValidPrivateKey(key: string): boolean {
  try {
    // Normalize key
    const normalizedKey = key.startsWith('0x') ? key : `0x${key}`;

    if (normalizedKey.length !== VALIDATION.PRIVATE_KEY_LENGTH) {
      return false;
    }

    // Try to create wallet from key
    new ethers.Wallet(normalizedKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate mnemonic phrase
 */
export function isValidMnemonic(mnemonic: string): boolean {
  try {
    const words = mnemonic.trim().split(/\s+/);
    if (!VALIDATION.MNEMONIC_WORD_COUNT.includes(words.length)) {
      return false;
    }
    return ethers.Mnemonic.isValidMnemonic(mnemonic);
  } catch {
    return false;
  }
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < VALIDATION.MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${VALIDATION.MIN_PASSWORD_LENGTH} characters`);
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain an uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain a lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain a number');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate QFC amount
 */
export function isValidAmount(amount: string): boolean {
  try {
    const value = parseFloat(amount);
    if (isNaN(value) || value < 0) {
      return false;
    }
    // Try to parse as ether
    ethers.parseEther(amount);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate transaction hash
 */
export function isValidTxHash(hash: string): boolean {
  return /^0x[a-fA-F0-9]{64}$/.test(hash);
}

/**
 * Sanitize address input
 */
export function sanitizeAddress(address: string): string {
  const trimmed = address.trim();
  if (isValidAddress(trimmed)) {
    return ethers.getAddress(trimmed); // Checksum address
  }
  return trimmed;
}

/**
 * Sanitize amount input
 */
export function sanitizeAmount(amount: string): string {
  // Remove non-numeric characters except decimal point
  return amount.replace(/[^0-9.]/g, '');
}
