import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Share,
  Alert,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useWallet } from '../src/hooks';
import { Card, Button } from '../src/components/common';
import { shortenAddress } from '../src/utils/format';

export default function ReceiveScreen() {
  const { colors } = useTheme();
  const { currentWallet } = useWallet();

  const address = currentWallet?.address || '';

  const handleCopy = async () => {
    await Clipboard.setStringAsync(address);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Copied', 'Address copied to clipboard');
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: address,
        title: 'QFC Wallet Address',
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Card variant="elevated" style={styles.qrCard}>
          <View style={styles.qrContainer}>
            <QRCode
              value={address || 'invalid'}
              size={200}
              backgroundColor="white"
              color="black"
            />
          </View>

          <Text style={[styles.walletName, { color: colors.text }]}>
            {currentWallet?.name || 'Wallet'}
          </Text>

          <TouchableOpacity style={styles.addressContainer} onPress={handleCopy}>
            <Text style={[styles.address, { color: colors.textSecondary }]}>
              {shortenAddress(address, 10)}
            </Text>
            <Ionicons name="copy-outline" size={18} color={colors.primary} />
          </TouchableOpacity>
        </Card>

        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Scan this QR code to receive QFC tokens on this address
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.buttonRow}>
          <Button
            title="Copy Address"
            onPress={handleCopy}
            variant="outline"
            icon={<Ionicons name="copy-outline" size={20} color={colors.primary} />}
            style={styles.button}
          />
          <Button
            title="Share"
            onPress={handleShare}
            icon={<Ionicons name="share-outline" size={20} color="#fff" />}
            style={styles.button}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCard: {
    alignItems: 'center',
    padding: 24,
  },
  qrContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 24,
  },
  walletName: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  address: {
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  hint: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 24,
    paddingHorizontal: 32,
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});
