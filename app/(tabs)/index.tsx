import React from 'react';
import { View, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme, useWallet } from '../../src/hooks';
import { BalanceCard, TokenList } from '../../src/components/wallet';
import { Button } from '../../src/components/common';

export default function WalletScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { wallets, isLoading, refresh } = useWallet();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 1000);
  };

  // No wallet created yet
  if (wallets.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <View style={styles.emptyContent}>
          <Button
            title="Create New Wallet"
            onPress={() => router.push('/wallet/create')}
            size="large"
            style={styles.button}
          />
          <Button
            title="Import Wallet"
            onPress={() => router.push('/wallet/import')}
            variant="outline"
            size="large"
            style={styles.button}
          />
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      <BalanceCard
        onSend={() => router.push('/send')}
        onReceive={() => router.push('/receive')}
        onScan={() => router.push('/scanner')}
      />

      <TokenList
        onTokenPress={(token) => router.push(`/token?address=${token.address}`)}
        onAddToken={() => {}}
      />

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyContent: {
    gap: 16,
  },
  button: {
    width: '100%',
  },
  bottomPadding: {
    height: 24,
  },
});
