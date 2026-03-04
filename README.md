# QFC Mobile Wallet

A secure and user-friendly mobile wallet for the QFC blockchain, built with React Native and Expo.

## Features

- **Wallet Management**
  - Create new wallets with secure mnemonic backup
  - Import existing wallets (mnemonic or private key)
  - Multiple wallet support
  - Biometric authentication (Face ID / Fingerprint)

- **Transactions**
  - Send and receive QFC tokens
  - QR code scanning for addresses
  - Transaction history with status tracking
  - Real-time balance updates

- **Token Support**
  - View ERC-20 token balances
  - Add custom tokens
  - Token transfers

- **Staking**
  - Stake QFC tokens
  - Delegate to validators
  - View and claim rewards
  - Validator list with stats

- **WalletConnect v2**
  - Connect to dApps
  - Sign transactions
  - Sign messages

- **Settings**
  - Network switching (Mainnet/Testnet)
  - Theme support (Light/Dark/System)
  - Security settings
  - Language preferences

## Tech Stack

- **Framework**: React Native + Expo SDK 52
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Redux Toolkit
- **Blockchain**: ethers.js v6
- **Styling**: React Native StyleSheet
- **Security**: expo-secure-store, expo-local-authentication
- **QR Codes**: react-native-qrcode-svg, expo-barcode-scanner

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator (or physical device)

### Installation

```bash
# Clone the repository
git clone https://github.com/qfc-network/qfc-wallet-mobile.git
cd qfc-wallet-mobile

# Install dependencies
npm install

# Start development server
npm start
```

### Running on Device

```bash
# iOS
npm run ios

# Android
npm run android

# Web (limited features)
npm run web
```

## Project Structure

```
qfc-wallet-mobile/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── index.tsx      # Wallet tab
│   │   ├── activity.tsx   # Transaction history
│   │   ├── staking.tsx    # Staking tab
│   │   └── settings.tsx   # Settings tab
│   ├── wallet/            # Wallet screens
│   │   ├── create.tsx     # Create wallet
│   │   └── import.tsx     # Import wallet
│   ├── send.tsx           # Send transaction
│   ├── receive.tsx        # Receive / QR code
│   ├── stake.tsx          # Stake QFC
│   ├── scanner.tsx        # QR scanner
│   └── settings/          # Settings screens
├── src/
│   ├── components/        # UI components
│   │   ├── common/        # Button, Input, Card
│   │   ├── wallet/        # BalanceCard, TokenList
│   │   ├── transaction/   # TransactionList
│   │   └── staking/       # StakingCard, ValidatorList
│   ├── hooks/             # Custom hooks
│   ├── services/          # Business logic
│   │   ├── crypto.ts      # Encryption, biometrics
│   │   ├── provider.ts    # RPC provider
│   │   ├── wallet.ts      # Wallet operations
│   │   ├── tokens.ts      # Token operations
│   │   └── walletconnect.ts
│   ├── store/             # Redux store
│   │   └── slices/        # Redux slices
│   ├── types/             # TypeScript types
│   ├── utils/             # Utilities
│   └── constants/         # Constants
├── app.json               # Expo config
├── package.json
└── tsconfig.json
```

## Security

- Private keys encrypted with password using ethers.js encryption
- Stored in device secure storage (Keychain/Keystore)
- Biometric authentication support
- Auto-lock timeout
- No private keys leave the device

## Networks

| Network | Chain ID | RPC URL |
|---------|----------|---------|
| Mainnet | 9001 | https://rpc.qfc.network |
| Testnet | 9000 | https://rpc.testnet.qfc.network |
| Localhost | 31337 | http://127.0.0.1:8545 |

## Deep Linking

The app supports deep linking with the `qfc://` scheme:

```
qfc://send?address=0x...&amount=10
qfc://receive
qfc://walletconnect?uri=wc:...
```

## Building for Production

### iOS

```bash
# Build for iOS
eas build --platform ios

# Submit to App Store
eas submit --platform ios
```

### Android

```bash
# Build for Android
eas build --platform android

# Submit to Play Store
eas submit --platform android
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see [LICENSE](LICENSE) for details.

## Support

- Documentation: https://docs.qfc.network
- Issues: https://github.com/qfc-network/qfc-wallet-mobile/issues
