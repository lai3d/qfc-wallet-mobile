import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useWallet } from '../../hooks';
import { Card } from '../common';
import { formatQfc } from '../../utils/format';

interface StakingCardProps {
  onStake: () => void;
  onClaim: () => void;
}

export function StakingCard({ onStake, onClaim }: StakingCardProps) {
  const { colors } = useTheme();
  const { stakeInfo } = useWallet();

  const totalStaked = stakeInfo?.totalStakedFormatted || '0';
  const rewards = stakeInfo?.rewardsFormatted || '0';
  const hasRewards = stakeInfo && BigInt(stakeInfo.rewards || '0') > 0n;

  return (
    <Card variant="elevated" style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}20` }]}>
          <Ionicons name="lock-closed" size={24} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Staking</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Total Staked
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {totalStaked} QFC
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.stat}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Rewards
          </Text>
          <Text style={[styles.statValue, { color: colors.success }]}>
            {rewards} QFC
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.primary }]}
          onPress={onStake}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.actionText}>Stake</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: hasRewards ? colors.success : colors.surfaceVariant,
            },
          ]}
          onPress={onClaim}
          disabled={!hasRewards}
        >
          <Ionicons
            name="gift-outline"
            size={20}
            color={hasRewards ? '#fff' : colors.textTertiary}
          />
          <Text
            style={[
              styles.actionText,
              { color: hasRewards ? '#fff' : colors.textTertiary },
            ]}
          >
            Claim
          </Text>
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
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  stat: {
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 40,
    marginHorizontal: 16,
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
