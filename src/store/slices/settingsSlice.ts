import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Settings } from '../../types';
import { STORAGE_KEYS, TIMEOUTS } from '../../constants';

const defaultSettings: Settings = {
  biometricEnabled: false,
  notificationsEnabled: true,
  currency: 'USD',
  language: 'en',
  theme: 'system',
  autoLockTimeout: TIMEOUTS.AUTO_LOCK['5_MIN'],
};

interface SettingsState {
  settings: Settings;
  isLoading: boolean;
}

const initialState: SettingsState = {
  settings: defaultSettings,
  isLoading: false,
};

// Load settings from storage
export const loadSettings = createAsyncThunk('settings/loadSettings', async () => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (!data) return defaultSettings;

  try {
    return { ...defaultSettings, ...JSON.parse(data) };
  } catch {
    return defaultSettings;
  }
});

// Save settings to storage
const saveSettings = async (settings: Settings) => {
  await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setBiometricEnabled: (state, action: PayloadAction<boolean>) => {
      state.settings.biometricEnabled = action.payload;
      saveSettings(state.settings);
    },
    setNotificationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.settings.notificationsEnabled = action.payload;
      saveSettings(state.settings);
    },
    setCurrency: (state, action: PayloadAction<string>) => {
      state.settings.currency = action.payload;
      saveSettings(state.settings);
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.settings.language = action.payload;
      saveSettings(state.settings);
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'system'>) => {
      state.settings.theme = action.payload;
      saveSettings(state.settings);
    },
    setAutoLockTimeout: (state, action: PayloadAction<number>) => {
      state.settings.autoLockTimeout = action.payload;
      saveSettings(state.settings);
    },
    resetSettings: (state) => {
      state.settings = defaultSettings;
      saveSettings(defaultSettings);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadSettings.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.settings = action.payload;
      })
      .addCase(loadSettings.rejected, (state) => {
        state.isLoading = false;
        state.settings = defaultSettings;
      });
  },
});

export const {
  setBiometricEnabled,
  setNotificationsEnabled,
  setCurrency,
  setLanguage,
  setTheme,
  setAutoLockTimeout,
  resetSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;
