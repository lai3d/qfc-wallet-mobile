import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useAppSelector } from '../../hooks';
import type { Validator } from '../../types';
import { shortenAddress, formatPercentage } from '../../utils/format';

interface ValidatorListProps {
  onValidatorPress: (validator: Validator) => void;
}

export function ValidatorList({ onValidatorPress }: ValidatorListProps) {
  const { colors } = useTheme();
  const { validators } = useAppSelector((state) => state.network);

  const renderValidator = ({ item }: { item: Validator }) => (
    <TouchableOpacity
      style={[styles.validatorItem, { borderBottomColor: colors.border }]}
      onPress={() => onValidatorPress(item)}
    >
      <View style={styles.validatorInfo}>
        <View
          style={[
            styles.validatorIcon,
            { backgroundColor: item.active ? colors.success : colors.error },
          ]}
        >
          <Ionicons
            name={item.active ? 'checkmark' : 'close'}
            size={16}
            color="#fff"
          />
        </View>
        <View style={styles.validatorDetails}>
          <Text style={[styles.validatorName, { color: colors.text }]}>
            {item.name || shortenAddress(item.address)}
          </Text>
          <Text style={[styles.validatorAddress, { color: colors.textSecondary }]}>
            {shortenAddress(item.address)}
          </Text>
        </View>
      </View>

      <View style={styles.validatorStats}>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Commission
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {formatPercentage(item.commission)}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Uptime
          </Text>
          <Text style={[styles.statValue, { color: colors.success }]}>
            {formatPercentage(item.uptime)}
          </Text>
        </View>
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={colors.textTertiary}
      />
    </TouchableOpacity>
  );

  const ListEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="server-outline" size={48} color={colors.textTertiary} />
      <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
        No validators available
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>Validators</Text>

      <FlatList
        data={validators}
        renderItem={renderValidator}
        keyExtractor={(item) => item.address}
        ListEmptyComponent={ListEmpty}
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
  validatorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  validatorInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  validatorIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  validatorDetails: {
    flex: 1,
  },
  validatorName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  validatorAddress: {
    fontSize: 12,
  },
  validatorStats: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '600',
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
