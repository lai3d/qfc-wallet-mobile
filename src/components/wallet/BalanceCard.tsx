import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useWallet } from '../../hooks';
import { Card } from '../common';
import { shortenAddress } from '../../utils/format';

interface BalanceCardProps {
  onSend: () => void;
  onReceive: () => void;
  onScan: () => void;
}

export function BalanceCard({ onSend, onReceive, onScan }: BalanceCardProps) {
  const { colors } = useTheme();
  const { currentWallet, balance } = useWallet();

  if (!currentWallet) {
    return null;
  }

  return (
    <Card variant="elevated" style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.walletName, { color: colors.text }]}>
            {currentWallet.name}
          </Text>
          <Text style={[styles.address, { color: colors.textSecondary }]}>
            {shortenAddress(currentWallet.address, 6)}
          </Text>
        </View>
        <TouchableOpacity onPress={onScan}>
          <Ionicons name="scan-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.balanceContainer}>
        <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>
          Total Balance
        </Text>
        <Text style={[styles.balanceValue, { color: colors.text }]}>
          {balance?.qfcFormatted || '0'} QFC
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={onSend}
        >
          <Ionicons name="arrow-up-outline" size={20} color="#fff" />
          <Text style={styles.actionText}>Send</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.surfaceVariant }]}
          onPress={onReceive}
        >
          <Ionicons name="arrow-down-outline" size={20} color={colors.text} />
          <Text style={[styles.actionText, { color: colors.text }]}>Receive</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  walletName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
  },
  balanceContainer: {
    marginBottom: 24,
  },
  balanceLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  balanceValue: {
    fontSize: 36,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
