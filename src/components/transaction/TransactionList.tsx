import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useTransaction } from '../../hooks';
import type { Transaction } from '../../types';
import { shortenHash, formatRelativeTime, formatQfc } from '../../utils/format';

interface TransactionListProps {
  onTransactionPress: (tx: Transaction) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function TransactionList({
  onTransactionPress,
  onRefresh,
  refreshing = false,
}: TransactionListProps) {
  const { colors } = useTheme();
  const { transactions } = useTransaction();

  const getIcon = (tx: Transaction) => {
    switch (tx.type) {
      case 'send':
        return 'arrow-up-circle-outline';
      case 'receive':
        return 'arrow-down-circle-outline';
      case 'stake':
        return 'lock-closed-outline';
      case 'unstake':
        return 'lock-open-outline';
      case 'contract':
        return 'code-outline';
      default:
        return 'swap-horizontal-outline';
    }
  };

  const getIconColor = (tx: Transaction) => {
    if (tx.status === 'failed') return colors.error;
    if (tx.status === 'pending') return colors.warning;

    switch (tx.type) {
      case 'receive':
        return colors.success;
      case 'send':
        return colors.error;
      default:
        return colors.primary;
    }
  };

  const getStatusText = (tx: Transaction) => {
    if (tx.status === 'pending') return 'Pending';
    if (tx.status === 'failed') return 'Failed';
    return formatRelativeTime(tx.timestamp || 0);
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <TouchableOpacity
      style={[styles.txItem, { borderBottomColor: colors.border }]}
      onPress={() => onTransactionPress(item)}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: `${getIconColor(item)}20` },
        ]}
      >
        <Ionicons name={getIcon(item)} size={24} color={getIconColor(item)} />
      </View>

      <View style={styles.txInfo}>
        <Text style={[styles.txType, { color: colors.text }]}>
          {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
        </Text>
        <Text style={[styles.txHash, { color: colors.textSecondary }]}>
          {shortenHash(item.hash)}
        </Text>
      </View>

      <View style={styles.txAmount}>
        <Text
          style={[
            styles.txValue,
            { color: item.type === 'receive' ? colors.success : colors.text },
          ]}
        >
          {item.type === 'receive' ? '+' : '-'}
          {formatQfc(item.value)} QFC
        </Text>
        <Text style={[styles.txStatus, { color: colors.textSecondary }]}>
          {getStatusText(item)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const ListEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="receipt-outline" size={48} color={colors.textTertiary} />
      <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
        No transactions yet
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>
        Recent Activity
      </Text>

      <FlatList
        data={transactions.slice(0, 20)}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.hash}
        ListEmptyComponent={ListEmpty}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          ) : undefined
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 24,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txInfo: {
    flex: 1,
  },
  txType: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  txHash: {
    fontSize: 14,
  },
  txAmount: {
    alignItems: 'flex-end',
  },
  txValue: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  txStatus: {
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
  },
});
