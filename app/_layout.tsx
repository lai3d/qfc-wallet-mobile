import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import * as SplashScreen from 'expo-splash-screen';
import { store } from '../src/store';
import { useTheme, useAppDispatch } from '../src/hooks';
import { loadWallets } from '../src/store/slices/walletSlice';
import { loadSettings } from '../src/store/slices/settingsSlice';
import { loadNetwork } from '../src/store/slices/networkSlice';

// Keep splash screen visible while loading
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { colors, isDark } = useTheme();
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Initialize app state
    Promise.all([
      dispatch(loadWallets()),
      dispatch(loadSettings()),
      dispatch(loadNetwork()),
    ]).then(() => {
      SplashScreen.hideAsync();
    });
  }, [dispatch]);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.text,
          headerTitleStyle: {
            fontWeight: '600',
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="wallet/create"
          options={{
            title: 'Create Wallet',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="wallet/import"
          options={{
            title: 'Import Wallet',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="wallet/backup"
          options={{
            title: 'Backup Wallet',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="send"
          options={{
            title: 'Send',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="receive"
          options={{
            title: 'Receive',
            presentation: 'modal',
          }}
        />
        <Stack.Screen name="transaction" options={{ title: 'Transaction' }} />
        <Stack.Screen name="stake" options={{ title: 'Stake QFC' }} />
        <Stack.Screen name="validator" options={{ title: 'Validator' }} />
        <Stack.Screen name="scanner" options={{ title: 'Scan QR Code' }} />
        <Stack.Screen name="settings/security" options={{ title: 'Security' }} />
        <Stack.Screen name="settings/network" options={{ title: 'Network' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootLayoutNav />
    </Provider>
  );
}
