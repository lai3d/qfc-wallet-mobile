import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useAppDispatch, useAppSelector, useWallet } from '../../src/hooks';
import {
  setBiometricEnabled,
  setNotificationsEnabled,
  setTheme,
} from '../../src/store/slices/settingsSlice';
import { NETWORKS } from '../../src/constants';

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const dispatch = useAppDispatch();
  const { settings } = useAppSelector((state) => state.settings);
  const { currentNetwork, networks } = useAppSelector((state) => state.network);
  const { wallets, currentWallet, lock } = useWallet();

  const network = networks[currentNetwork];

  const handleBiometricToggle = (value: boolean) => {
    dispatch(setBiometricEnabled(value));
  };

  const handleNotificationsToggle = (value: boolean) => {
    dispatch(setNotificationsEnabled(value));
  };

  const handleThemeChange = () => {
    const themes: ('light' | 'dark' | 'system')[] = ['system', 'light', 'dark'];
    const currentIndex = themes.indexOf(settings.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    dispatch(setTheme(nextTheme));
  };

  const handleLock = () => {
    Alert.alert('Lock Wallet', 'Are you sure you want to lock your wallet?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Lock',
        onPress: () => {
          lock();
          router.replace('/');
        },
      },
    ]);
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    rightElement,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity
      style={[styles.settingItem, { borderBottomColor: colors.border }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}20` }]}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {rightElement || (
        <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Wallet Section */}
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        WALLET
      </Text>
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <SettingItem
          icon="wallet-outline"
          title={currentWallet?.name || 'No wallet'}
          subtitle={
            currentWallet
              ? `${currentWallet.address.slice(0, 8)}...${currentWallet.address.slice(-6)}`
              : undefined
          }
          onPress={() => {}}
        />
        <SettingItem
          icon="shield-checkmark-outline"
          title="Backup Wallet"
          onPress={() => router.push('/wallet/backup')}
        />
      </View>

      {/* Security Section */}
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        SECURITY
      </Text>
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <SettingItem
          icon="finger-print-outline"
          title="Biometric Authentication"
          rightElement={
            <Switch
              value={settings.biometricEnabled}
              onValueChange={handleBiometricToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          }
        />
        <SettingItem
          icon="lock-closed-outline"
          title="Lock Wallet"
          onPress={handleLock}
        />
        <SettingItem
          icon="key-outline"
          title="Security Settings"
          onPress={() => router.push('/settings/security')}
        />
      </View>

      {/* Network Section */}
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        NETWORK
      </Text>
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <SettingItem
          icon="globe-outline"
          title="Network"
          subtitle={network?.name || 'Unknown'}
          onPress={() => router.push('/settings/network')}
        />
      </View>

      {/* Preferences Section */}
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        PREFERENCES
      </Text>
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <SettingItem
          icon="notifications-outline"
          title="Notifications"
          rightElement={
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={handleNotificationsToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          }
        />
        <SettingItem
          icon={isDark ? 'moon-outline' : 'sunny-outline'}
          title="Theme"
          subtitle={settings.theme.charAt(0).toUpperCase() + settings.theme.slice(1)}
          onPress={handleThemeChange}
        />
        <SettingItem
          icon="language-outline"
          title="Language"
          subtitle="English"
          onPress={() => {}}
        />
        <SettingItem
          icon="cash-outline"
          title="Currency"
          subtitle={settings.currency}
          onPress={() => {}}
        />
      </View>

      {/* About Section */}
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        ABOUT
      </Text>
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <SettingItem
          icon="information-circle-outline"
          title="Version"
          subtitle="1.0.0"
        />
        <SettingItem
          icon="document-text-outline"
          title="Terms of Service"
          onPress={() => {}}
        />
        <SettingItem
          icon="shield-outline"
          title="Privacy Policy"
          onPress={() => {}}
        />
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 8,
    marginHorizontal: 16,
  },
  section: {
    borderRadius: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  bottomPadding: {
    height: 40,
  },
});
