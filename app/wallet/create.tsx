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
import { useRouter } from 'expo-router';
import { useTheme, useWallet } from '../../src/hooks';
import { Button, Input, Card } from '../../src/components/common';
import { validatePassword } from '../../src/utils/validation';

type Step = 'setup' | 'backup' | 'verify';

export default function CreateWalletScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { create, setBackedUp } = useWallet();

  const [step, setStep] = useState<Step>('setup');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState<{
    name?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validateSetup = (): boolean => {
    const newErrors: typeof errors = {};

    if (!name.trim()) {
      newErrors.name = 'Wallet name is required';
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      newErrors.password = passwordValidation.errors[0];
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateWallet = async () => {
    if (!validateSetup()) return;

    setIsLoading(true);
    try {
      const result = await create(name, password);
      setMnemonic(result.mnemonic);
      setWalletAddress(result.wallet.address);
      setStep('backup');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create wallet');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackupComplete = () => {
    Alert.alert(
      'Important',
      'Have you written down your recovery phrase and stored it safely?',
      [
        { text: 'Not yet', style: 'cancel' },
        {
          text: 'Yes, I have',
          onPress: () => {
            setBackedUp(walletAddress);
            router.replace('/');
          },
        },
      ]
    );
  };

  const renderSetupStep = () => (
    <ScrollView style={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>
        Create New Wallet
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Set up your wallet with a name and secure password
      </Text>

      <Input
        label="Wallet Name"
        placeholder="My QFC Wallet"
        value={name}
        onChangeText={setName}
        error={errors.name}
        leftIcon="wallet-outline"
      />

      <Input
        label="Password"
        placeholder="Create a strong password"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secureTextEntry
        leftIcon="lock-closed-outline"
        hint="At least 8 characters, including uppercase, lowercase, and numbers"
      />

      <Input
        label="Confirm Password"
        placeholder="Confirm your password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        error={errors.confirmPassword}
        secureTextEntry
        leftIcon="lock-closed-outline"
      />

      <View style={styles.buttonContainer}>
        <Button
          title="Create Wallet"
          onPress={handleCreateWallet}
          loading={isLoading}
          disabled={!name || !password || !confirmPassword}
          size="large"
        />
      </View>
    </ScrollView>
  );

  const renderBackupStep = () => {
    const words = mnemonic.split(' ');

    return (
      <ScrollView style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>
          Backup Recovery Phrase
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Write down these 12 words in order and store them safely. This is the
          only way to recover your wallet.
        </Text>

        <Card style={styles.mnemonicCard}>
          <View style={styles.wordsContainer}>
            {words.map((word, index) => (
              <View key={index} style={styles.wordItem}>
                <Text style={[styles.wordNumber, { color: colors.textTertiary }]}>
                  {index + 1}.
                </Text>
                <Text style={[styles.word, { color: colors.text }]}>{word}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card
          style={[styles.warningCard, { backgroundColor: `${colors.warning}20` }]}
        >
          <Text style={[styles.warningText, { color: colors.warning }]}>
            Never share your recovery phrase. Anyone with these words can access
            your wallet and funds.
          </Text>
        </Card>

        <View style={styles.buttonContainer}>
          <Button
            title="I've Written It Down"
            onPress={handleBackupComplete}
            size="large"
          />
        </View>
      </ScrollView>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {step === 'setup' && renderSetupStep()}
      {step === 'backup' && renderBackupStep()}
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    lineHeight: 22,
  },
  buttonContainer: {
    marginTop: 24,
  },
  mnemonicCard: {
    marginBottom: 16,
  },
  wordsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  wordItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '30%',
    paddingVertical: 8,
  },
  wordNumber: {
    fontSize: 12,
    width: 20,
  },
  word: {
    fontSize: 14,
    fontWeight: '500',
  },
  warningCard: {
    padding: 16,
    borderRadius: 12,
  },
  warningText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
