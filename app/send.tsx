import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme, useWallet, useTransaction } from '../src/hooks';
import { Button, Input, Card } from '../src/components/common';
import { parseQfc, formatQfc, formatGwei } from '../src/utils/format';
import { isValidAddress, isValidAmount } from '../src/utils/validation';
import * as providerService from '../src/services/provider';

export default function SendScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ address?: string; amount?: string }>();
  const { colors } = useTheme();
  const { activeWallet, balance } = useWallet();
  const { send, isSending } = useTransaction();

  const [recipient, setRecipient] = useState(params.address || '');
  const [amount, setAmount] = useState(params.amount || '');
  const [password, setPassword] = useState('');
  const [gasPrice, setGasPrice] = useState<bigint | null>(null);

  const [errors, setErrors] = useState<{
    recipient?: string;
    amount?: string;
    password?: string;
  }>({});

  React.useEffect(() => {
    // Fetch gas price
    providerService.getGasPrice().then(setGasPrice);
  }, []);

  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!recipient) {
      newErrors.recipient = 'Recipient address is required';
    } else if (!isValidAddress(recipient)) {
      newErrors.recipient = 'Invalid address';
    }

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

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSend = async () => {
    if (!validate()) return;

    try {
      const tx = await send(password, {
        to: recipient,
        value: parseQfc(amount).toString(),
      });

      Alert.alert(
        'Transaction Sent',
        `Transaction hash: ${tx.hash.slice(0, 16)}...`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Transaction failed');
    }
  };

  const handleMaxAmount = () => {
    if (!balance?.qfc || !gasPrice) return;

    // Calculate max amount (balance - estimated gas)
    const balanceWei = BigInt(balance.qfc);
    const estimatedGas = 21000n * gasPrice;
    const maxAmount = balanceWei - estimatedGas;

    if (maxAmount > 0n) {
      setAmount(formatQfc(maxAmount, 18));
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.content}>
        <Input
          label="Recipient Address"
          placeholder="0x..."
          value={recipient}
          onChangeText={setRecipient}
          error={errors.recipient}
          leftIcon="wallet-outline"
          rightIcon="scan-outline"
          onRightIconPress={() => router.push('/scanner')}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Input
          label="Amount (QFC)"
          placeholder="0.0"
          value={amount}
          onChangeText={setAmount}
          error={errors.amount}
          keyboardType="decimal-pad"
          leftIcon="cash-outline"
          rightIcon="arrow-up"
          onRightIconPress={handleMaxAmount}
          hint={`Available: ${balance?.qfcFormatted || '0'} QFC`}
        />

        <Input
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          leftIcon="lock-closed-outline"
        />

        {gasPrice && (
          <Card style={styles.feeCard}>
            <View style={styles.feeRow}>
              <Text style={[styles.feeLabel, { color: colors.textSecondary }]}>
                Gas Price
              </Text>
              <Text style={[styles.feeValue, { color: colors.text }]}>
                {formatGwei(gasPrice)}
              </Text>
            </View>
            <View style={styles.feeRow}>
              <Text style={[styles.feeLabel, { color: colors.textSecondary }]}>
                Estimated Fee
              </Text>
              <Text style={[styles.feeValue, { color: colors.text }]}>
                ~{formatQfc(21000n * gasPrice)} QFC
              </Text>
            </View>
          </Card>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Send"
          onPress={handleSend}
          loading={isSending}
          disabled={!recipient || !amount || !password}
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
  feeCard: {
    marginTop: 8,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  feeLabel: {
    fontSize: 14,
  },
  feeValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
  },
});
