import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme, useWallet, useAppSelector } from '../src/hooks';
import { Button, Input, Card } from '../src/components/common';
import { parseQfc, formatQfc, shortenAddress } from '../src/utils/format';
import { isValidAmount } from '../src/utils/validation';
import * as walletService from '../src/services/wallet';

type StakeAction = 'stake' | 'delegate';

export default function StakeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { activeWallet, balance, stakeInfo } = useWallet();
  const { validators } = useAppSelector((state) => state.network);

  const [action, setAction] = useState<StakeAction>('stake');
  const [amount, setAmount] = useState('');
  const [selectedValidator, setSelectedValidator] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState<{
    amount?: string;
    validator?: string;
    password?: string;
  }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!amount) {
      newErrors.amount = 'Amount is required';
    } else if (!isValidAmount(amount)) {
      newErrors.amount = 'Invalid amount';
    } else {
      const amountWei = parseQfc(amount);
      const balanceWei = BigInt(balance?.qfc || '0');
      if (amountWei > balanceWei) {
        newErrors.amount = 'Insufficient balance';
      }
    }

    if (action === 'delegate' && !selectedValidator) {
      newErrors.validator = 'Please select a validator';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStake = async () => {
    if (!validate() || !activeWallet) return;

    setIsLoading(true);
    try {
      const amountWei = parseQfc(amount);

      if (action === 'stake') {
        await walletService.stake(activeWallet, password, amountWei);
      } else {
        await walletService.delegate(
          activeWallet,
          password,
          selectedValidator,
          amountWei
        );
      }

      Alert.alert('Success', `Successfully ${action}d ${amount} QFC`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || `Failed to ${action}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.content}>
        {/* Action Tabs */}
        <View style={[styles.tabs, { backgroundColor: colors.surface }]}>
          <TouchableOpacity
            style={[
              styles.tab,
              action === 'stake' && { backgroundColor: colors.primary },
            ]}
            onPress={() => setAction('stake')}
          >
            <Text
              style={[
                styles.tabText,
                { color: action === 'stake' ? '#fff' : colors.text },
              ]}
            >
              Stake
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              action === 'delegate' && { backgroundColor: colors.primary },
            ]}
            onPress={() => setAction('delegate')}
          >
            <Text
              style={[
                styles.tabText,
                { color: action === 'delegate' ? '#fff' : colors.text },
              ]}
            >
              Delegate
            </Text>
          </TouchableOpacity>
        </View>

        {/* Current Stake Info */}
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              Available Balance
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {balance?.qfcFormatted || '0'} QFC
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              Currently Staked
            </Text>
            <Text style={[styles.infoValue, { color: colors.primary }]}>
              {stakeInfo?.totalStakedFormatted || '0'} QFC
            </Text>
          </View>
        </Card>

        <Input
          label="Amount (QFC)"
          placeholder="0.0"
          value={amount}
          onChangeText={setAmount}
          error={errors.amount}
          keyboardType="decimal-pad"
          leftIcon="cash-outline"
        />

        {action === 'delegate' && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Select Validator
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.validatorScroll}
            >
              {validators.map((validator) => (
                <TouchableOpacity
                  key={validator.address}
                  style={[
                    styles.validatorCard,
                    { backgroundColor: colors.surface },
                    selectedValidator === validator.address && {
                      borderColor: colors.primary,
                      borderWidth: 2,
                    },
                  ]}
                  onPress={() => setSelectedValidator(validator.address)}
                >
                  <Text style={[styles.validatorName, { color: colors.text }]}>
                    {validator.name || shortenAddress(validator.address)}
                  </Text>
                  <Text
                    style={[
                      styles.validatorCommission,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {validator.commission}% commission
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {errors.validator && (
              <Text style={[styles.error, { color: colors.error }]}>
                {errors.validator}
              </Text>
            )}
          </>
        )}

        <Input
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          leftIcon="lock-closed-outline"
        />
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={action === 'stake' ? 'Stake QFC' : 'Delegate QFC'}
          onPress={handleStake}
          loading={isLoading}
          disabled={!amount || !password}
          size="large"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoCard: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  validatorScroll: {
    marginBottom: 16,
  },
  validatorCard: {
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 150,
  },
  validatorName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  validatorCommission: {
    fontSize: 12,
  },
  error: {
    fontSize: 12,
    marginBottom: 16,
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
  },
});
