import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Network, Validator } from '../../types';
import { NETWORKS, DEFAULT_NETWORK, STORAGE_KEYS } from '../../constants';
import * as providerService from '../../services/provider';

interface NetworkState {
  currentNetwork: string;
  networks: Record<string, Network>;
  validators: Validator[];
  blockNumber: number;
  gasPrice: string;
  isLoading: boolean;
  error: string | null;
}

const initialState: NetworkState = {
  currentNetwork: DEFAULT_NETWORK,
  networks: NETWORKS,
  validators: [],
  blockNumber: 0,
  gasPrice: '0',
  isLoading: false,
  error: null,
};

// Load saved network
export const loadNetwork = createAsyncThunk('network/loadNetwork', async () => {
  const saved = await AsyncStorage.getItem(STORAGE_KEYS.NETWORK);
  if (saved && NETWORKS[saved]) {
    providerService.switchNetwork(saved);
    return saved;
  }
  return DEFAULT_NETWORK;
});

// Switch network
export const switchNetwork = createAsyncThunk(
  'network/switchNetwork',
  async (networkKey: string) => {
    providerService.switchNetwork(networkKey);
    await AsyncStorage.setItem(STORAGE_KEYS.NETWORK, networkKey);
    return networkKey;
  }
);

// Fetch validators
export const fetchValidators = createAsyncThunk(
  'network/fetchValidators',
  async () => {
    return providerService.getValidators();
  }
);

// Fetch network stats
export const fetchNetworkStats = createAsyncThunk(
  'network/fetchNetworkStats',
  async () => {
    const [blockNumber, gasPrice] = await Promise.all([
      providerService.getBlockNumber(),
      providerService.getGasPrice(),
    ]);
    return { blockNumber, gasPrice: gasPrice.toString() };
  }
);

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {
    setBlockNumber: (state, action: PayloadAction<number>) => {
      state.blockNumber = action.payload;
    },
    setGasPrice: (state, action: PayloadAction<string>) => {
      state.gasPrice = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    addCustomNetwork: (
      state,
      action: PayloadAction<{ key: string; network: Network }>
    ) => {
      state.networks[action.payload.key] = action.payload.network;
    },
    removeCustomNetwork: (state, action: PayloadAction<string>) => {
      if (!NETWORKS[action.payload]) {
        delete state.networks[action.payload];
        if (state.currentNetwork === action.payload) {
          state.currentNetwork = DEFAULT_NETWORK;
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Load network
      .addCase(loadNetwork.fulfilled, (state, action) => {
        state.currentNetwork = action.payload;
      })

      // Switch network
      .addCase(switchNetwork.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(switchNetwork.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentNetwork = action.payload;
        state.validators = [];
        state.blockNumber = 0;
        state.gasPrice = '0';
      })
      .addCase(switchNetwork.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to switch network';
      })

      // Fetch validators
      .addCase(fetchValidators.fulfilled, (state, action) => {
        state.validators = action.payload;
      })

      // Fetch network stats
      .addCase(fetchNetworkStats.fulfilled, (state, action) => {
        state.blockNumber = action.payload.blockNumber;
        state.gasPrice = action.payload.gasPrice;
      });
  },
});

export const {
  setBlockNumber,
  setGasPrice,
  clearError,
  addCustomNetwork,
  removeCustomNetwork,
} = networkSlice.actions;

export default networkSlice.reducer;
