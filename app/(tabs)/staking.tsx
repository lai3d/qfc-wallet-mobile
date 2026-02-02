import React, { useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme, useWallet, useAppDispatch, useAppSelector } from '../../src/hooks';
import { StakingCard, ValidatorList } from '../../src/components/staking';
import { fetchValidators } from '../../src/store/slices/networkSlice';
import * as walletService from '../../src/services/wallet';

export default function StakingScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { activeWallet, stakeInfo } = useWallet();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchValidators());
  }, [dispatch]);

  const handleClaim = async () => {
    if (!activeWallet) return;

    Alert.prompt(
      'Claim Rewards',
      'Enter your password to claim rewards',
      async (password) => {
        if (!password) return;
        try {
          await walletService.claimRewards(activeWallet, password);
          Alert.alert('Success', 'Rewards claimed successfully');
        } catch (error: any) {
          Alert.alert('Error', error.message || 'Failed to claim rewards');
        }
      },
      'secure-text'
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <StakingCard
        onStake={() => router.push('/stake')}
        onClaim={handleClaim}
      />

      <ValidatorList
        onValidatorPress={(validator) =>
          router.push(`/validator?address=${validator.address}`)
        }
      />

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bottomPadding: {
    height: 24,
  },
});
