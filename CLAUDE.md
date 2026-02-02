# CLAUDE.md - QFC Mobile Wallet

## Project Overview

QFC blockchain mobile wallet built with React Native and Expo. Provides secure wallet management, transactions, staking, and dApp connectivity for iOS and Android.

## Tech Stack

- **React Native** 0.74 - Mobile framework
- **Expo SDK** 52 - Development platform
- **Expo Router** - File-based navigation
- **Redux Toolkit** - State management
- **ethers.js** v6 - Blockchain interaction
- **TypeScript** - Type safety

## Build Commands

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web (limited)
npm run web

# TypeScript check
npm run typecheck

# Lint
npm run lint

# Run tests
npm test

# Build for production (requires EAS CLI)
eas build --platform ios
eas build --platform android
```

## Project Structure

```
app/                    # Expo Router screens (file-based routing)
├── (tabs)/            # Tab navigation
├── wallet/            # Wallet management screens
├── settings/          # Settings screens
└── _layout.tsx        # Root layout

src/
├── components/        # Reusable UI components
├── hooks/             # Custom React hooks
├── services/          # Business logic services
├── store/slices/      # Redux slices
├── types/             # TypeScript types
├── utils/             # Utility functions
└── constants/         # App constants
```

## Key Files

- `app/_layout.tsx` - Root layout with providers
- `app/(tabs)/_layout.tsx` - Tab navigation config
- `src/store/index.ts` - Redux store configuration
- `src/services/wallet.ts` - Wallet operations
- `src/services/provider.ts` - RPC provider
- `src/services/crypto.ts` - Encryption and biometrics

## State Management

Uses Redux Toolkit with slices:
- `walletSlice` - Wallet state (accounts, balance, staking)
- `transactionSlice` - Transaction history
- `settingsSlice` - App settings
- `networkSlice` - Network configuration

## Navigation

Expo Router with file-based routing:
- `app/(tabs)/*` - Bottom tab screens
- `app/wallet/*` - Modal screens for wallet management
- `app/settings/*` - Settings sub-screens

## Security

- Private keys encrypted with ethers.js wallet encryption
- Stored in expo-secure-store (Keychain/Keystore)
- Biometric auth via expo-local-authentication
- Auto-lock timeout configurable

## Services

### crypto.ts
- `encryptPrivateKey()` / `decryptPrivateKey()`
- `authenticateWithBiometrics()`
- `generateMnemonic()`, `walletFromMnemonic()`

### provider.ts
- `getProvider()` - Get JSON-RPC provider
- `switchNetwork()` - Change network
- `getValidators()`, `getStakeInfo()` - QFC RPC

### wallet.ts
- `createWallet()`, `importFromMnemonic()`
- `sendTransaction()`, `signMessage()`
- `stake()`, `delegate()`, `claimRewards()`

## Hooks

```typescript
// Redux hooks
useAppDispatch(), useAppSelector()

// Wallet hook
const { wallets, balance, create, send, refresh } = useWallet();

// Transaction hook
const { transactions, send, isSending } = useTransaction();

// Theme hook
const { colors, isDark } = useTheme();
```

## Constants

Networks defined in `src/constants/index.ts`:
- Mainnet (chainId: 9001)
- Testnet (chainId: 9000)
- Localhost (chainId: 31337)

## Deep Links

Scheme: `qfc://`
- `qfc://send?address=0x...&amount=10`
- `qfc://walletconnect?uri=wc:...`

## Testing

```bash
# Run all tests
npm test

# Run specific test
npm test -- --grep "wallet"
```

## Building

Requires EAS CLI (`npm install -g eas-cli`):

```bash
# Configure EAS
eas build:configure

# Build for stores
eas build --platform ios --profile production
eas build --platform android --profile production
```

## Common Patterns

### Screen with wallet data
```tsx
export default function MyScreen() {
  const { colors } = useTheme();
  const { balance, activeWallet } = useWallet();

  return (
    <View style={{ backgroundColor: colors.background }}>
      {/* content */}
    </View>
  );
}
```

### Redux async action
```typescript
const result = await dispatch(someAsyncThunk(args)).unwrap();
```

### Navigation
```typescript
import { useRouter } from 'expo-router';
const router = useRouter();
router.push('/send');
router.replace('/');
router.back();
```
