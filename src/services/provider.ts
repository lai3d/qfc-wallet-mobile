import { ethers } from 'ethers';
import type { Network, Validator, StakeInfo } from '../types';
import { NETWORKS, DEFAULT_NETWORK } from '../constants';

let currentProvider: ethers.JsonRpcProvider | null = null;
let currentNetwork: Network = NETWORKS[DEFAULT_NETWORK];

/**
 * Get or create provider for current network
 */
export function getProvider(): ethers.JsonRpcProvider {
  if (!currentProvider) {
    currentProvider = new ethers.JsonRpcProvider(currentNetwork.rpcUrl);
  }
  return currentProvider;
}

/**
 * Switch to a different network
 */
export function switchNetwork(networkKey: string): Network {
  const network = NETWORKS[networkKey];
  if (!network) {
    throw new Error(`Unknown network: ${networkKey}`);
  }

  currentNetwork = network;
  currentProvider = new ethers.JsonRpcProvider(network.rpcUrl);

  return network;
}

/**
 * Get current network
 */
export function getCurrentNetwork(): Network {
  return currentNetwork;
}

/**
 * Get account balance
 */
export async function getBalance(address: string): Promise<bigint> {
  const provider = getProvider();
  return provider.getBalance(address);
}

/**
 * Get current block number
 */
export async function getBlockNumber(): Promise<number> {
  const provider = getProvider();
  return provider.getBlockNumber();
}

/**
 * Get gas price
 */
export async function getGasPrice(): Promise<bigint> {
  const provider = getProvider();
  const feeData = await provider.getFeeData();
  return feeData.gasPrice || 0n;
}

/**
 * Get transaction count (nonce)
 */
export async function getNonce(address: string): Promise<number> {
  const provider = getProvider();
  return provider.getTransactionCount(address, 'pending');
}

/**
 * Estimate gas for transaction
 */
export async function estimateGas(tx: ethers.TransactionRequest): Promise<bigint> {
  const provider = getProvider();
  return provider.estimateGas(tx);
}

/**
 * Send signed transaction
 */
export async function sendTransaction(
  signedTx: string
): Promise<ethers.TransactionResponse> {
  const provider = getProvider();
  return provider.broadcastTransaction(signedTx);
}

/**
 * Get transaction by hash
 */
export async function getTransaction(
  hash: string
): Promise<ethers.TransactionResponse | null> {
  const provider = getProvider();
  return provider.getTransaction(hash);
}

/**
 * Get transaction receipt
 */
export async function getTransactionReceipt(
  hash: string
): Promise<ethers.TransactionReceipt | null> {
  const provider = getProvider();
  return provider.getTransactionReceipt(hash);
}

/**
 * Wait for transaction confirmation
 */
export async function waitForTransaction(
  hash: string,
  confirmations = 1
): Promise<ethers.TransactionReceipt | null> {
  const provider = getProvider();
  return provider.waitForTransaction(hash, confirmations);
}

/**
 * Get block by number or hash
 */
export async function getBlock(
  blockHashOrNumber: string | number
): Promise<ethers.Block | null> {
  const provider = getProvider();
  return provider.getBlock(blockHashOrNumber);
}

// QFC-specific RPC methods

/**
 * Get list of validators
 */
export async function getValidators(): Promise<Validator[]> {
  const provider = getProvider();
  try {
    const result = await provider.send('qfc_getValidators', []);
    return result.validators || [];
  } catch {
    // Fallback for when method is not available
    return [];
  }
}

/**
 * Get validator details
 */
export async function getValidator(address: string): Promise<Validator | null> {
  const provider = getProvider();
  try {
    return await provider.send('qfc_getValidator', [address]);
  } catch {
    return null;
  }
}

/**
 * Get staking info for address
 */
export async function getStakeInfo(address: string): Promise<StakeInfo | null> {
  const provider = getProvider();
  try {
    return await provider.send('qfc_getStakeInfo', [address]);
  } catch {
    return null;
  }
}

/**
 * Get contribution score
 */
export async function getContributionScore(address: string): Promise<number> {
  const provider = getProvider();
  try {
    const result = await provider.send('qfc_getContributionScore', [address]);
    return result.score || 0;
  } catch {
    return 0;
  }
}

/**
 * Get current epoch info
 */
export async function getEpoch(): Promise<{
  number: number;
  startBlock: number;
  endBlock: number;
  startTime: number;
}> {
  const provider = getProvider();
  try {
    return await provider.send('qfc_getEpoch', []);
  } catch {
    return { number: 0, startBlock: 0, endBlock: 0, startTime: 0 };
  }
}

/**
 * Get network stats
 */
export async function getNetworkStats(): Promise<{
  tps: number;
  totalTransactions: number;
  totalAccounts: number;
  activeValidators: number;
}> {
  const provider = getProvider();
  try {
    return await provider.send('qfc_getNetworkStats', []);
  } catch {
    return {
      tps: 0,
      totalTransactions: 0,
      totalAccounts: 0,
      activeValidators: 0,
    };
  }
}

/**
 * Subscribe to new blocks (returns unsubscribe function)
 */
export function subscribeToBlocks(
  callback: (blockNumber: number) => void
): () => void {
  const provider = getProvider();
  provider.on('block', callback);
  return () => provider.off('block', callback);
}

/**
 * Subscribe to pending transactions for address
 */
export function subscribeToPendingTransactions(
  address: string,
  callback: (tx: ethers.TransactionResponse) => void
): () => void {
  const provider = getProvider();

  const filter = {
    address,
  };

  provider.on(filter, callback);
  return () => provider.off(filter, callback);
}
