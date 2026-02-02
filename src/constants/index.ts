import type { Network } from '../types';

// Network Configurations
export const NETWORKS: Record<string, Network> = {
  mainnet: {
    name: 'QFC Mainnet',
    chainId: 9001,
    rpcUrl: 'https://rpc.qfc.network',
    explorerUrl: 'https://explorer.qfc.network',
    symbol: 'QFC',
    isTestnet: false,
  },
  testnet: {
    name: 'QFC Testnet',
    chainId: 9000,
    rpcUrl: 'https://rpc.testnet.qfc.network',
    explorerUrl: 'https://explorer.testnet.qfc.network',
    symbol: 'QFC',
    isTestnet: true,
  },
  localhost: {
    name: 'Localhost',
    chainId: 31337,
    rpcUrl: 'http://127.0.0.1:8545',
    explorerUrl: 'http://localhost:3000',
    symbol: 'QFC',
    isTestnet: true,
  },
};

export const DEFAULT_NETWORK = 'testnet';

// Storage Keys
export const STORAGE_KEYS = {
  WALLET: 'qfc_wallet',
  ENCRYPTED_KEY: 'qfc_encrypted_key',
  SETTINGS: 'qfc_settings',
  TRANSACTIONS: 'qfc_transactions',
  TOKENS: 'qfc_tokens',
  NETWORK: 'qfc_network',
  BIOMETRIC_ENABLED: 'qfc_biometric',
  WALLETCONNECT_SESSIONS: 'qfc_wc_sessions',
} as const;

// Theme Colors
export const COLORS = {
  light: {
    primary: '#4f46e5',
    primaryLight: '#818cf8',
    background: '#ffffff',
    surface: '#f3f4f6',
    surfaceVariant: '#e5e7eb',
    text: '#111827',
    textSecondary: '#6b7280',
    textTertiary: '#9ca3af',
    border: '#d1d5db',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
  },
  dark: {
    primary: '#818cf8',
    primaryLight: '#a5b4fc',
    background: '#0f0f23',
    surface: '#1a1a2e',
    surfaceVariant: '#252541',
    text: '#f9fafb',
    textSecondary: '#9ca3af',
    textTertiary: '#6b7280',
    border: '#374151',
    success: '#34d399',
    warning: '#fbbf24',
    error: '#f87171',
    info: '#60a5fa',
  },
};

// Gas Limits
export const GAS_LIMITS = {
  TRANSFER: 21000n,
  TOKEN_TRANSFER: 65000n,
  STAKE: 100000n,
  UNSTAKE: 100000n,
  DELEGATE: 150000n,
  CLAIM_REWARDS: 80000n,
  CONTRACT_DEPLOY: 500000n,
};

// Validation
export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 8,
  ADDRESS_LENGTH: 42,
  PRIVATE_KEY_LENGTH: 66,
  MNEMONIC_WORD_COUNT: [12, 15, 18, 21, 24],
};

// Timeouts (ms)
export const TIMEOUTS = {
  AUTO_LOCK: {
    IMMEDIATE: 0,
    '1_MIN': 60000,
    '5_MIN': 300000,
    '15_MIN': 900000,
    '1_HOUR': 3600000,
    NEVER: -1,
  },
  TRANSACTION_POLL: 3000,
  BALANCE_REFRESH: 15000,
};

// Deep Link Schemes
export const DEEP_LINK = {
  SCHEME: 'qfc',
  PREFIXES: ['qfc://', 'https://wallet.qfc.network'],
};

// WalletConnect
export const WALLETCONNECT = {
  PROJECT_ID: 'your-walletconnect-project-id',
  METADATA: {
    name: 'QFC Wallet',
    description: 'QFC Blockchain Mobile Wallet',
    url: 'https://qfc.network',
    icons: ['https://qfc.network/icon.png'],
  },
};

// Supported Currencies
export const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'KRW'];

// Languages
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
];
