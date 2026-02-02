import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useWallet } from '../../hooks';
import type { TokenBalance } from '../../types';

interface TokenListProps {
  onTokenPress: (token: TokenBalance) => void;
  onAddToken: () => void;
}

export function TokenList({ onTokenPress, onAddToken }: TokenListProps) {
  const { colors } = useTheme();
  const { balance } = useWallet();

  const tokens = balance?.tokens || [];

  const renderToken = ({ item }: { item: TokenBalance }) => (
    <TouchableOpacity
      style={[styles.tokenItem, { borderBottomColor: colors.border }]}
      onPress={() => onTokenPress(item)}
    >
      <View style={styles.tokenInfo}>
        {item.logoUri ? (
          <Image source={{ uri: item.logoUri }} style={styles.tokenLogo} />
        ) : (
          <View
            style={[styles.tokenLogoPlaceholder, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.tokenLogoText}>
              {item.symbol.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <View>
          <Text style={[styles.tokenSymbol, { color: colors.text }]}>
            {item.symbol}
          </Text>
          <Text style={[styles.tokenName, { color: colors.textSecondary }]}>
            {item.name}
          </Text>
        </View>
      </View>
      <Text style={[styles.tokenBalance, { color: colors.text }]}>
        {item.balanceFormatted}
      </Text>
    </TouchableOpacity>
  );

  const ListEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="wallet-outline" size={48} color={colors.textTertiary} />
      <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
        No tokens yet
      </Text>
      <TouchableOpacity onPress={onAddToken}>
        <Text style={[styles.addTokenText, { color: colors.primary }]}>
          Add Token
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Tokens</Text>
        <TouchableOpacity onPress={onAddToken}>
          <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={tokens}
        renderItem={renderToken}
        keyExtractor={(item) => item.address}
        ListEmptyComponent={ListEmpty}
        scrollEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  tokenItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  tokenInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tokenLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  tokenLogoPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenLogoText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  tokenSymbol: {
    fontSize: 16,
    fontWeight: '600',
  },
  tokenName: {
    fontSize: 14,
  },
  tokenBalance: {
    fontSize: 16,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
    marginBottom: 8,
  },
  addTokenText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
