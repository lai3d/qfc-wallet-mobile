import { ethers } from 'ethers';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Wallet, TransactionRequest } from '../types';
import { STORAGE_KEYS, GAS_LIMITS } from '../constants';
import {
  encryptPrivateKey,
  decryptPrivateKey,
  storePrivateKey,
  getEncryptedPrivateKey,
  deletePrivateKey,
  generateMnemonic,
  walletFromMnemonic,
  walletFromPrivateKey,
} from './crypto';
import { getProvider, getNonce, getGasPrice, estimateGas } from './provider';

/**
 * Create new wallet with mnemonic
 */
export async function createWallet(
  name: string,
  password: string
): Promise<{ wallet: Wallet; mnemonic: string }> {
  const mnemonic = generateMnemonic();
  const hdWallet = walletFromMnemonic(mnemonic);

  const encryptedKey = await encryptPrivateKey(hdWallet.privateKey, password);
  await storePrivateKey(hdWallet.address, encryptedKey);

  const wallet: Wallet = {
    address: hdWallet.address,
    name,
    createdAt: Date.now(),
    isBackedUp: false,
  };

  await saveWallet(wallet);

  return { wallet, mnemonic };
}

/**
 * Import wallet from mnemonic
 */
export async function importFromMnemonic(
  mnemonic: string,
  name: string,
  password: string
): Promise<Wallet> {
  const hdWallet = walletFromMnemonic(mnemonic);

  const encryptedKey = await encryptPrivateKey(hdWallet.privateKey, password);
  await storePrivateKey(hdWallet.address, encryptedKey);

  const wallet: Wallet = {
    address: hdWallet.address,
    name,
    createdAt: Date.now(),
    isBackedUp: true,
  };

  await saveWallet(wallet);

  return wallet;
}

/**
 * Import wallet from private key
 */
export async function importFromPrivateKey(
  privateKey: string,
  name: string,
  password: string
): Promise<Wallet> {
  const ethersWallet = walletFromPrivateKey(privateKey);

  const encryptedKey = await encryptPrivateKey(ethersWallet.privateKey, password);
  await storePrivateKey(ethersWallet.address, encryptedKey);

  const wallet: Wallet = {
    address: ethersWallet.address,
    name,
    createdAt: Date.now(),
    isBackedUp: true,
  };

  await saveWallet(wallet);

  return wallet;
}

/**
 * Get all wallets
 */
export async function getWallets(): Promise<Wallet[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.WALLET);
  if (!data) return [];

  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

/**
 * Save wallet to storage
 */
async function saveWallet(wallet: Wallet): Promise<void> {
  const wallets = await getWallets();
  const existingIndex = wallets.findIndex((w) => w.address === wallet.address);

  if (existingIndex >= 0) {
    wallets[existingIndex] = wallet;
  } else {
    wallets.push(wallet);
  }

  await AsyncStorage.setItem(STORAGE_KEYS.WALLET, JSON.stringify(wallets));
}

/**
 * Update wallet
 */
export async function updateWallet(
  address: string,
  updates: Partial<Wallet>
): Promise<Wallet | null> {
  const wallets = await getWallets();
  const wallet = wallets.find((w) => w.address === address);

  if (!wallet) return null;

  const updated = { ...wallet, ...updates };
  await saveWallet(updated);

  return updated;
}

/**
 * Delete wallet
 */
export async function deleteWallet(address: string): Promise<void> {
  const wallets = await getWallets();
  const filtered = wallets.filter((w) => w.address !== address);

  await AsyncStorage.setItem(STORAGE_KEYS.WALLET, JSON.stringify(filtered));
  await deletePrivateKey(address);
}

/**
 * Unlock wallet with password
 */
export async function unlockWallet(
  address: string,
  password: string
): Promise<ethers.Wallet> {
  const encryptedKey = await getEncryptedPrivateKey(address);
  if (!encryptedKey) {
    throw new Error('Wallet not found');
  }

  const privateKey = await decryptPrivateKey(encryptedKey, password);
  const wallet = new ethers.Wallet(privateKey, getProvider());

  return wallet;
}

/**
 * Sign and send transaction
 */
export async function sendTransaction(
  address: string,
  password: string,
  tx: TransactionRequest
): Promise<ethers.TransactionResponse> {
  const wallet = await unlockWallet(address, password);

  const gasPrice = await getGasPrice();
  const nonce = await getNonce(address);

  const txRequest: ethers.TransactionRequest = {
    to: tx.to,
    value: tx.value ? BigInt(tx.value) : undefined,
    data: tx.data,
    gasLimit: tx.gasLimit
      ? BigInt(tx.gasLimit)
      : await estimateGas({
          from: address,
          to: tx.to,
          value: tx.value ? BigInt(tx.value) : undefined,
          data: tx.data,
        }),
    gasPrice: tx.gasPrice ? BigInt(tx.gasPrice) : gasPrice,
    nonce: tx.nonce ?? nonce,
  };

  return wallet.sendTransaction(txRequest);
}

/**
 * Sign message
 */
export async function signMessage(
  address: string,
  password: string,
  message: string
): Promise<string> {
  const wallet = await unlockWallet(address, password);
  return wallet.signMessage(message);
}

/**
 * Sign typed data (EIP-712)
 */
export async function signTypedData(
  address: string,
  password: string,
  domain: ethers.TypedDataDomain,
  types: Record<string, ethers.TypedDataField[]>,
  value: Record<string, unknown>
): Promise<string> {
  const wallet = await unlockWallet(address, password);
  return wallet.signTypedData(domain, types, value);
}

/**
 * Stake QFC tokens
 */
export async function stake(
  address: string,
  password: string,
  amount: bigint
): Promise<ethers.TransactionResponse> {
  const wallet = await unlockWallet(address, password);

  // QFC staking contract interaction
  // This would need to be updated with actual staking contract address
  const STAKING_CONTRACT = '0x0000000000000000000000000000000000001001';

  const data = ethers.AbiCoder.defaultAbiCoder().encode(['uint256'], [amount]);

  const tx: ethers.TransactionRequest = {
    to: STAKING_CONTRACT,
    value: amount,
    data: '0x' + 'stake'.padEnd(8, '0') + data.slice(2),
    gasLimit: GAS_LIMITS.STAKE,
  };

  return wallet.sendTransaction(tx);
}

/**
 * Unstake QFC tokens
 */
export async function unstake(
  address: string,
  password: string,
  amount: bigint
): Promise<ethers.TransactionResponse> {
  const wallet = await unlockWallet(address, password);

  const STAKING_CONTRACT = '0x0000000000000000000000000000000000001001';

  const data = ethers.AbiCoder.defaultAbiCoder().encode(['uint256'], [amount]);

  const tx: ethers.TransactionRequest = {
    to: STAKING_CONTRACT,
    data: '0x' + 'unstake'.padEnd(8, '0') + data.slice(2),
    gasLimit: GAS_LIMITS.UNSTAKE,
  };

  return wallet.sendTransaction(tx);
}

/**
 * Delegate to validator
 */
export async function delegate(
  address: string,
  password: string,
  validator: string,
  amount: bigint
): Promise<ethers.TransactionResponse> {
  const wallet = await unlockWallet(address, password);

  const STAKING_CONTRACT = '0x0000000000000000000000000000000000001001';

  const data = ethers.AbiCoder.defaultAbiCoder().encode(
    ['address', 'uint256'],
    [validator, amount]
  );

  const tx: ethers.TransactionRequest = {
    to: STAKING_CONTRACT,
    value: amount,
    data: '0x' + 'delegate'.padEnd(8, '0') + data.slice(2),
    gasLimit: GAS_LIMITS.DELEGATE,
  };

  return wallet.sendTransaction(tx);
}

/**
 * Claim staking rewards
 */
export async function claimRewards(
  address: string,
  password: string
): Promise<ethers.TransactionResponse> {
  const wallet = await unlockWallet(address, password);

  const STAKING_CONTRACT = '0x0000000000000000000000000000000000001001';

  const tx: ethers.TransactionRequest = {
    to: STAKING_CONTRACT,
    data: '0x' + 'claimRewards'.padEnd(8, '0'),
    gasLimit: GAS_LIMITS.CLAIM_REWARDS,
  };

  return wallet.sendTransaction(tx);
}

/**
 * Export private key (requires password)
 */
export async function exportPrivateKey(
  address: string,
  password: string
): Promise<string> {
  const wallet = await unlockWallet(address, password);
  return wallet.privateKey;
}
