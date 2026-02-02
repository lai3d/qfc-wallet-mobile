import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme, useWallet } from '../../src/hooks';
import { TransactionList } from '../../src/components/transaction';

export default function ActivityScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { refresh } = useWallet();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TransactionList
        onTransactionPress={(tx) => router.push(`/transaction?hash=${tx.hash}`)}
        onRefresh={onRefresh}
        refreshing={refreshing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
