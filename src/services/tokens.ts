import { ethers } from 'ethers';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { TokenBalance } from '../types';
import { STORAGE_KEYS } from '../constants';
import { getProvider } from './provider';

// Standard ERC-20 ABI (minimal)
const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event Approval(address indexed owner, address indexed spender, uint256 value)',
];

// Standard ERC-721 ABI (minimal)
const ERC721_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function tokenURI(uint256 tokenId) view returns (string)',
  'function balanceOf(address owner) view returns (uint256)',
  'function ownerOf(uint256 tokenId) view returns (address)',
  'function safeTransferFrom(address from, address to, uint256 tokenId)',
  'function approve(address to, uint256 tokenId)',
  'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
];

interface StoredToken {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logoUri?: string;
}

/**
 * Get stored tokens list
 */
export async function getStoredTokens(): Promise<StoredToken[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.TOKENS);
  if (!data) return [];

  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

/**
 * Add token to stored list
 */
export async function addToken(token: StoredToken): Promise<void> {
  const tokens = await getStoredTokens();
  const exists = tokens.find(
    (t) => t.address.toLowerCase() === token.address.toLowerCase()
  );

  if (!exists) {
    tokens.push(token);
    await AsyncStorage.setItem(STORAGE_KEYS.TOKENS, JSON.stringify(tokens));
  }
}

/**
 * Remove token from stored list
 */
export async function removeToken(address: string): Promise<void> {
  const tokens = await getStoredTokens();
  const filtered = tokens.filter(
    (t) => t.address.toLowerCase() !== address.toLowerCase()
  );
  await AsyncStorage.setItem(STORAGE_KEYS.TOKENS, JSON.stringify(filtered));
}

/**
 * Get token contract
 */
export function getTokenContract(
  address: string,
  signer?: ethers.Signer
): ethers.Contract {
  const provider = getProvider();
  return new ethers.Contract(address, ERC20_ABI, signer || provider);
}

/**
 * Get token info
 */
export async function getTokenInfo(
  tokenAddress: string
): Promise<StoredToken | null> {
  try {
    const contract = getTokenContract(tokenAddress);

    const [name, symbol, decimals] = await Promise.all([
      contract.name(),
      contract.symbol(),
      contract.decimals(),
    ]);

    return {
      address: tokenAddress,
      name,
      symbol,
      decimals: Number(decimals),
    };
  } catch {
    return null;
  }
}

/**
 * Get token balance
 */
export async function getTokenBalance(
  tokenAddress: string,
  walletAddress: string
): Promise<bigint> {
  const contract = getTokenContract(tokenAddress);
  return contract.balanceOf(walletAddress);
}

/**
 * Get all token balances for wallet
 */
export async function getAllTokenBalances(
  walletAddress: string
): Promise<TokenBalance[]> {
  const tokens = await getStoredTokens();
  const balances: TokenBalance[] = [];

  await Promise.all(
    tokens.map(async (token) => {
      try {
        const balance = await getTokenBalance(token.address, walletAddress);
        const balanceFormatted = ethers.formatUnits(balance, token.decimals);

        balances.push({
          address: token.address,
          symbol: token.symbol,
          name: token.name,
          decimals: token.decimals,
          balance: balance.toString(),
          balanceFormatted,
          logoUri: token.logoUri,
        });
      } catch {
        // Skip tokens that fail to load
      }
    })
  );

  return balances;
}

/**
 * Transfer tokens
 */
export async function transferToken(
  tokenAddress: string,
  signer: ethers.Signer,
  to: string,
  amount: bigint
): Promise<ethers.TransactionResponse> {
  const contract = getTokenContract(tokenAddress, signer);
  return contract.transfer(to, amount);
}

/**
 * Approve token spending
 */
export async function approveToken(
  tokenAddress: string,
  signer: ethers.Signer,
  spender: string,
  amount: bigint
): Promise<ethers.TransactionResponse> {
  const contract = getTokenContract(tokenAddress, signer);
  return contract.approve(spender, amount);
}

/**
 * Get token allowance
 */
export async function getTokenAllowance(
  tokenAddress: string,
  owner: string,
  spender: string
): Promise<bigint> {
  const contract = getTokenContract(tokenAddress);
  return contract.allowance(owner, spender);
}

/**
 * Get NFT contract
 */
export function getNFTContract(
  address: string,
  signer?: ethers.Signer
): ethers.Contract {
  const provider = getProvider();
  return new ethers.Contract(address, ERC721_ABI, signer || provider);
}

/**
 * Get NFT balance
 */
export async function getNFTBalance(
  nftAddress: string,
  walletAddress: string
): Promise<number> {
  const contract = getNFTContract(nftAddress);
  const balance = await contract.balanceOf(walletAddress);
  return Number(balance);
}

/**
 * Get NFT token URI
 */
export async function getNFTTokenURI(
  nftAddress: string,
  tokenId: bigint
): Promise<string> {
  const contract = getNFTContract(nftAddress);
  return contract.tokenURI(tokenId);
}

/**
 * Transfer NFT
 */
export async function transferNFT(
  nftAddress: string,
  signer: ethers.Signer,
  from: string,
  to: string,
  tokenId: bigint
): Promise<ethers.TransactionResponse> {
  const contract = getNFTContract(nftAddress, signer);
  return contract.safeTransferFrom(from, to, tokenId);
}
