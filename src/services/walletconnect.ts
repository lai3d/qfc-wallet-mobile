import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WalletConnectSession, WalletConnectRequest } from '../types';
import { STORAGE_KEYS, WALLETCONNECT } from '../constants';

// WalletConnect session storage
let activeSessions: Map<string, WalletConnectSession> = new Map();

/**
 * Initialize WalletConnect
 */
export async function initWalletConnect(): Promise<void> {
  // Load saved sessions
  const savedSessions = await AsyncStorage.getItem(
    STORAGE_KEYS.WALLETCONNECT_SESSIONS
  );
  if (savedSessions) {
    try {
      const sessions = JSON.parse(savedSessions) as WalletConnectSession[];
      sessions.forEach((session) => {
        activeSessions.set(session.topic, session);
      });
    } catch {
      // Ignore parse errors
    }
  }
}

/**
 * Save sessions to storage
 */
async function saveSessions(): Promise<void> {
  const sessions = Array.from(activeSessions.values());
  await AsyncStorage.setItem(
    STORAGE_KEYS.WALLETCONNECT_SESSIONS,
    JSON.stringify(sessions)
  );
}

/**
 * Get all active sessions
 */
export function getSessions(): WalletConnectSession[] {
  return Array.from(activeSessions.values());
}

/**
 * Get session by topic
 */
export function getSession(topic: string): WalletConnectSession | undefined {
  return activeSessions.get(topic);
}

/**
 * Pair with URI (scan QR code)
 */
export async function pair(uri: string): Promise<void> {
  // Parse WalletConnect URI
  if (!uri.startsWith('wc:')) {
    throw new Error('Invalid WalletConnect URI');
  }

  // In production, this would use @walletconnect/web3wallet
  // For now, we'll just validate the URI format
  console.log('Pairing with URI:', uri);

  // TODO: Implement actual WalletConnect pairing
  // const web3wallet = await Web3Wallet.init({
  //   core,
  //   metadata: WALLETCONNECT.METADATA,
  // });
  // await web3wallet.pair({ uri });
}

/**
 * Approve session proposal
 */
export async function approveSession(
  proposalId: number,
  walletAddress: string,
  chainId: number
): Promise<WalletConnectSession> {
  // In production, this would approve the actual session
  // For now, return a mock session
  const session: WalletConnectSession = {
    topic: `session_${Date.now()}`,
    pairingTopic: `pairing_${Date.now()}`,
    peer: {
      name: 'Unknown DApp',
      url: 'https://example.com',
      icons: [],
    },
    namespaces: {
      eip155: {
        accounts: [`eip155:${chainId}:${walletAddress}`],
        methods: [
          'eth_sendTransaction',
          'personal_sign',
          'eth_signTypedData_v4',
        ],
        events: ['accountsChanged', 'chainChanged'],
      },
    },
    expiry: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  activeSessions.set(session.topic, session);
  await saveSessions();

  return session;
}

/**
 * Reject session proposal
 */
export async function rejectSession(proposalId: number): Promise<void> {
  // In production, this would reject the actual session
  console.log('Rejecting session proposal:', proposalId);
}

/**
 * Disconnect session
 */
export async function disconnectSession(topic: string): Promise<void> {
  activeSessions.delete(topic);
  await saveSessions();
}

/**
 * Approve request
 */
export async function approveRequest(
  topic: string,
  requestId: number,
  result: unknown
): Promise<void> {
  // In production, this would send the approval to WalletConnect
  console.log('Approving request:', { topic, requestId, result });
}

/**
 * Reject request
 */
export async function rejectRequest(
  topic: string,
  requestId: number,
  error: { code: number; message: string }
): Promise<void> {
  // In production, this would send the rejection to WalletConnect
  console.log('Rejecting request:', { topic, requestId, error });
}

/**
 * Handle incoming request
 */
export type RequestHandler = (request: WalletConnectRequest) => Promise<void>;

let requestHandlers: RequestHandler[] = [];

export function onRequest(handler: RequestHandler): () => void {
  requestHandlers.push(handler);
  return () => {
    requestHandlers = requestHandlers.filter((h) => h !== handler);
  };
}

/**
 * Emit request to handlers
 */
export function emitRequest(request: WalletConnectRequest): void {
  requestHandlers.forEach((handler) => {
    handler(request).catch(console.error);
  });
}

/**
 * Get supported methods
 */
export function getSupportedMethods(): string[] {
  return [
    'eth_sendTransaction',
    'personal_sign',
    'eth_sign',
    'eth_signTypedData',
    'eth_signTypedData_v3',
    'eth_signTypedData_v4',
  ];
}

/**
 * Get supported events
 */
export function getSupportedEvents(): string[] {
  return ['accountsChanged', 'chainChanged'];
}

/**
 * Update session (e.g., on chain/account change)
 */
export async function updateSession(
  topic: string,
  chainId: number,
  accounts: string[]
): Promise<void> {
  const session = activeSessions.get(topic);
  if (!session) return;

  // Update namespaces
  session.namespaces = {
    eip155: {
      ...session.namespaces.eip155,
      accounts: accounts.map((a) => `eip155:${chainId}:${a}`),
    },
  };

  activeSessions.set(topic, session);
  await saveSessions();
}
