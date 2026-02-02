import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { Wallet, WalletBalance, TokenBalance, StakeInfo } from '../../types';
import * as walletService from '../../services/wallet';
import * as providerService from '../../services/provider';
import * as tokenService from '../../services/tokens';
import { formatQfc } from '../../utils/format';

interface WalletState {
  wallets: Wallet[];
  activeWallet: string | null;
  balance: WalletBalance | null;
  stakeInfo: StakeInfo | null;
  isLoading: boolean;
  isUnlocked: boolean;
  error: string | null;
}

const initialState: WalletState = {
  wallets: [],
  activeWallet: null,
  balance: null,
  stakeInfo: null,
  isLoading: false,
  isUnlocked: false,
  error: null,
};

// Async thunks
export const loadWallets = createAsyncThunk('wallet/loadWallets', async () => {
  return walletService.getWallets();
});

export const createWallet = createAsyncThunk(
  'wallet/createWallet',
  async ({ name, password }: { name: string; password: string }) => {
    const { wallet, mnemonic } = await walletService.createWallet(name, password);
    return { wallet, mnemonic };
  }
);

export const importWalletFromMnemonic = createAsyncThunk(
  'wallet/importFromMnemonic',
  async ({
    mnemonic,
    name,
    password,
  }: {
    mnemonic: string;
    name: string;
    password: string;
  }) => {
    return walletService.importFromMnemonic(mnemonic, name, password);
  }
);

export const importWalletFromPrivateKey = createAsyncThunk(
  'wallet/importFromPrivateKey',
  async ({
    privateKey,
    name,
    password,
  }: {
    privateKey: string;
    name: string;
    password: string;
  }) => {
    return walletService.importFromPrivateKey(privateKey, name, password);
  }
);

export const deleteWallet = createAsyncThunk(
  'wallet/deleteWallet',
  async (address: string) => {
    await walletService.deleteWallet(address);
    return address;
  }
);

export const refreshBalance = createAsyncThunk(
  'wallet/refreshBalance',
  async (address: string) => {
    const [qfcBalance, tokens] = await Promise.all([
      providerService.getBalance(address),
      tokenService.getAllTokenBalances(address),
    ]);

    return {
      qfc: qfcBalance.toString(),
      qfcFormatted: formatQfc(qfcBalance),
      tokens,
    };
  }
);

export const refreshStakeInfo = createAsyncThunk(
  'wallet/refreshStakeInfo',
  async (address: string) => {
    return providerService.getStakeInfo(address);
  }
);

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    setActiveWallet: (state, action: PayloadAction<string | null>) => {
      state.activeWallet = action.payload;
      state.balance = null;
      state.stakeInfo = null;
    },
    setUnlocked: (state, action: PayloadAction<boolean>) => {
      state.isUnlocked = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateTokenBalance: (state, action: PayloadAction<TokenBalance>) => {
      if (state.balance) {
        const index = state.balance.tokens.findIndex(
          (t) => t.address === action.payload.address
        );
        if (index >= 0) {
          state.balance.tokens[index] = action.payload;
        } else {
          state.balance.tokens.push(action.payload);
        }
      }
    },
    markBackedUp: (state, action: PayloadAction<string>) => {
      const wallet = state.wallets.find((w) => w.address === action.payload);
      if (wallet) {
        wallet.isBackedUp = true;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Load wallets
      .addCase(loadWallets.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadWallets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallets = action.payload;
        if (action.payload.length > 0 && !state.activeWallet) {
          state.activeWallet = action.payload[0].address;
        }
      })
      .addCase(loadWallets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load wallets';
      })

      // Create wallet
      .addCase(createWallet.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createWallet.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallets.push(action.payload.wallet);
        state.activeWallet = action.payload.wallet.address;
      })
      .addCase(createWallet.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create wallet';
      })

      // Import from mnemonic
      .addCase(importWalletFromMnemonic.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(importWalletFromMnemonic.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallets.push(action.payload);
        state.activeWallet = action.payload.address;
      })
      .addCase(importWalletFromMnemonic.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to import wallet';
      })

      // Import from private key
      .addCase(importWalletFromPrivateKey.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(importWalletFromPrivateKey.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallets.push(action.payload);
        state.activeWallet = action.payload.address;
      })
      .addCase(importWalletFromPrivateKey.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to import wallet';
      })

      // Delete wallet
      .addCase(deleteWallet.fulfilled, (state, action) => {
        state.wallets = state.wallets.filter((w) => w.address !== action.payload);
        if (state.activeWallet === action.payload) {
          state.activeWallet = state.wallets[0]?.address || null;
          state.balance = null;
        }
      })

      // Refresh balance
      .addCase(refreshBalance.pending, (state) => {
        // Don't set isLoading to avoid UI flicker on refresh
      })
      .addCase(refreshBalance.fulfilled, (state, action) => {
        state.balance = action.payload;
      })

      // Refresh stake info
      .addCase(refreshStakeInfo.fulfilled, (state, action) => {
        state.stakeInfo = action.payload;
      });
  },
});

export const {
  setActiveWallet,
  setUnlocked,
  clearError,
  updateTokenBalance,
  markBackedUp,
} = walletSlice.actions;

export default walletSlice.reducer;
