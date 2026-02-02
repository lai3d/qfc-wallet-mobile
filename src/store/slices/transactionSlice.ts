import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Transaction, TransactionRequest } from '../../types';
import * as walletService from '../../services/wallet';
import * as providerService from '../../services/provider';
import { STORAGE_KEYS } from '../../constants';

interface TransactionState {
  transactions: Transaction[];
  pendingTransactions: Transaction[];
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
}

const initialState: TransactionState = {
  transactions: [],
  pendingTransactions: [],
  isLoading: false,
  isSending: false,
  error: null,
};

// Load transactions from storage
export const loadTransactions = createAsyncThunk(
  'transaction/loadTransactions',
  async (address: string) => {
    const key = `${STORAGE_KEYS.TRANSACTIONS}_${address}`;
    const data = await AsyncStorage.getItem(key);
    if (!data) return [];
    return JSON.parse(data) as Transaction[];
  }
);

// Send transaction
export const sendTransaction = createAsyncThunk(
  'transaction/sendTransaction',
  async ({
    address,
    password,
    tx,
  }: {
    address: string;
    password: string;
    tx: TransactionRequest;
  }) => {
    const response = await walletService.sendTransaction(address, password, tx);

    const transaction: Transaction = {
      hash: response.hash,
      from: address,
      to: tx.to,
      value: tx.value || '0',
      gasPrice: response.gasPrice?.toString() || '0',
      gasLimit: response.gasLimit?.toString() || '21000',
      nonce: response.nonce,
      data: tx.data || '0x',
      status: 'pending',
      type: tx.data && tx.data !== '0x' ? 'contract' : 'send',
      timestamp: Math.floor(Date.now() / 1000),
    };

    return transaction;
  }
);

// Check transaction status
export const checkTransactionStatus = createAsyncThunk(
  'transaction/checkStatus',
  async (hash: string) => {
    const receipt = await providerService.getTransactionReceipt(hash);

    if (!receipt) {
      return { hash, status: 'pending' as const };
    }

    return {
      hash,
      status: receipt.status === 1 ? ('confirmed' as const) : ('failed' as const),
      blockNumber: receipt.blockNumber,
      blockHash: receipt.blockHash,
      gasUsed: receipt.gasUsed.toString(),
    };
  }
);

// Save transactions to storage
const saveTransactions = async (address: string, transactions: Transaction[]) => {
  const key = `${STORAGE_KEYS.TRANSACTIONS}_${address}`;
  await AsyncStorage.setItem(key, JSON.stringify(transactions.slice(0, 100)));
};

const transactionSlice = createSlice({
  name: 'transaction',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addTransaction: (
      state,
      action: PayloadAction<{ address: string; transaction: Transaction }>
    ) => {
      const { transaction } = action.payload;
      // Check if already exists
      const exists = state.transactions.find((t) => t.hash === transaction.hash);
      if (!exists) {
        state.transactions.unshift(transaction);
        if (transaction.status === 'pending') {
          state.pendingTransactions.push(transaction);
        }
      }
    },
    updateTransactionStatus: (
      state,
      action: PayloadAction<{
        hash: string;
        status: 'pending' | 'confirmed' | 'failed';
        blockNumber?: number;
        blockHash?: string;
        gasUsed?: string;
      }>
    ) => {
      const { hash, status, blockNumber, blockHash, gasUsed } = action.payload;

      const tx = state.transactions.find((t) => t.hash === hash);
      if (tx) {
        tx.status = status;
        if (blockNumber) tx.blockNumber = blockNumber;
        if (blockHash) tx.blockHash = blockHash;
        if (gasUsed) tx.gasUsed = gasUsed;
      }

      if (status !== 'pending') {
        state.pendingTransactions = state.pendingTransactions.filter(
          (t) => t.hash !== hash
        );
      }
    },
    clearTransactions: (state) => {
      state.transactions = [];
      state.pendingTransactions = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Load transactions
      .addCase(loadTransactions.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions = action.payload;
        state.pendingTransactions = action.payload.filter(
          (t) => t.status === 'pending'
        );
      })
      .addCase(loadTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load transactions';
      })

      // Send transaction
      .addCase(sendTransaction.pending, (state) => {
        state.isSending = true;
        state.error = null;
      })
      .addCase(sendTransaction.fulfilled, (state, action) => {
        state.isSending = false;
        state.transactions.unshift(action.payload);
        state.pendingTransactions.push(action.payload);
      })
      .addCase(sendTransaction.rejected, (state, action) => {
        state.isSending = false;
        state.error = action.error.message || 'Transaction failed';
      })

      // Check transaction status
      .addCase(checkTransactionStatus.fulfilled, (state, action) => {
        const { hash, status, blockNumber, blockHash, gasUsed } = action.payload;

        const tx = state.transactions.find((t) => t.hash === hash);
        if (tx) {
          tx.status = status;
          if (blockNumber) tx.blockNumber = blockNumber;
          if (blockHash) tx.blockHash = blockHash;
          if (gasUsed) tx.gasUsed = gasUsed;
        }

        if (status !== 'pending') {
          state.pendingTransactions = state.pendingTransactions.filter(
            (t) => t.hash !== hash
          );
        }
      });
  },
});

export const {
  clearError,
  addTransaction,
  updateTransactionStatus,
  clearTransactions,
} = transactionSlice.actions;

export default transactionSlice.reducer;
