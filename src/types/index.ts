// Wallet Types
export interface Wallet {
  address: string;
  name: string;
  createdAt: number;
  isBackedUp: boolean;
}

export interface WalletBalance {
  qfc: string;
  qfcFormatted: string;
  tokens: TokenBalance[];
}

export interface TokenBalance {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  balance: string;
  balanceFormatted: string;
  logoUri?: string;
}

// Transaction Types
export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  gasPrice: string;
  gasLimit: string;
  gasUsed?: string;
  nonce: number;
  data: string;
  blockNumber?: number;
  blockHash?: string;
  timestamp?: number;
  status?: 'pending' | 'confirmed' | 'failed';
  type: 'send' | 'receive' | 'contract' | 'stake' | 'unstake';
}

export interface TransactionRequest {
  to: string;
  value?: string;
  data?: string;
  gasLimit?: string;
  gasPrice?: string;
  nonce?: number;
}

// Staking Types
export interface StakeInfo {
  totalStaked: string;
  totalStakedFormatted: string;
  rewards: string;
  rewardsFormatted: string;
  delegations: Delegation[];
  lockEndTime?: number;
}

export interface Delegation {
  validator: string;
  validatorName: string;
  amount: string;
  amountFormatted: string;
  rewards: string;
  rewardsFormatted: string;
}

export interface Validator {
  address: string;
  name: string;
  commission: number;
  totalStaked: string;
  delegators: number;
  uptime: number;
  contributionScore: number;
  active: boolean;
}

// Network Types
export interface Network {
  name: string;
  chainId: number;
  rpcUrl: string;
  explorerUrl: string;
  symbol: string;
  isTestnet: boolean;
}

// WalletConnect Types
export interface WalletConnectSession {
  topic: string;
  pairingTopic: string;
  peer: {
    name: string;
    url: string;
    icons: string[];
    description?: string;
  };
  namespaces: Record<string, unknown>;
  expiry: number;
}

export interface WalletConnectRequest {
  id: number;
  topic: string;
  method: string;
  params: unknown[];
  chainId: string;
}

// Settings Types
export interface Settings {
  biometricEnabled: boolean;
  notificationsEnabled: boolean;
  currency: string;
  language: string;
  theme: 'light' | 'dark' | 'system';
  autoLockTimeout: number;
}

// Navigation Types
export type RootStackParamList = {
  '(tabs)': undefined;
  'wallet/create': undefined;
  'wallet/import': undefined;
  'wallet/backup': undefined;
  'send': { address?: string; amount?: string };
  'receive': undefined;
  'transaction': { hash: string };
  'token': { address: string };
  'stake': undefined;
  'validator': { address: string };
  'settings': undefined;
  'settings/security': undefined;
  'settings/network': undefined;
  'walletconnect': { uri?: string };
  'scanner': undefined;
};
