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
import { useTheme, useWallet } from '../../src/hooks';
import { Button, Input } from '../../src/components/common';
import {
  isValidMnemonic,
  isValidPrivateKey,
  validatePassword,
} from '../../src/utils/validation';

type ImportType = 'mnemonic' | 'privateKey';

export default function ImportWalletScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { importMnemonic, importPrivateKey } = useWallet();

  const [importType, setImportType] = useState<ImportType>('mnemonic');
  const [name, setName] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState<{
    name?: string;
    mnemonic?: string;
    privateKey?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};

    if (!name.trim()) {
      newErrors.name = 'Wallet name is required';
    }

    if (importType === 'mnemonic') {
      if (!mnemonic.trim()) {
        newErrors.mnemonic = 'Recovery phrase is required';
      } else if (!isValidMnemonic(mnemonic)) {
        newErrors.mnemonic = 'Invalid recovery phrase';
      }
    } else {
      if (!privateKey.trim()) {
        newErrors.privateKey = 'Private key is required';
      } else if (!isValidPrivateKey(privateKey)) {
        newErrors.privateKey = 'Invalid private key';
      }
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

  const handleImport = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      if (importType === 'mnemonic') {
        await importMnemonic(mnemonic.trim(), name, password);
      } else {
        await importPrivateKey(privateKey.trim(), name, password);
      }
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to import wallet');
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
        <Text style={[styles.title, { color: colors.text }]}>Import Wallet</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Import your existing wallet using recovery phrase or private key
        </Text>

        {/* Import Type Tabs */}
        <View style={[styles.tabs, { backgroundColor: colors.surface }]}>
          <TouchableOpacity
            style={[
              styles.tab,
              importType === 'mnemonic' && {
                backgroundColor: colors.primary,
              },
            ]}
            onPress={() => setImportType('mnemonic')}
          >
            <Text
              style={[
                styles.tabText,
                { color: importType === 'mnemonic' ? '#fff' : colors.text },
              ]}
            >
              Recovery Phrase
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              importType === 'privateKey' && {
                backgroundColor: colors.primary,
              },
            ]}
            onPress={() => setImportType('privateKey')}
          >
            <Text
              style={[
                styles.tabText,
                { color: importType === 'privateKey' ? '#fff' : colors.text },
              ]}
            >
              Private Key
            </Text>
          </TouchableOpacity>
        </View>

        <Input
          label="Wallet Name"
          placeholder="My Imported Wallet"
          value={name}
          onChangeText={setName}
          error={errors.name}
          leftIcon="wallet-outline"
        />

        {importType === 'mnemonic' ? (
          <Input
            label="Recovery Phrase"
            placeholder="Enter your 12 or 24 word recovery phrase"
            value={mnemonic}
            onChangeText={setMnemonic}
            error={errors.mnemonic}
            multiline
            numberOfLines={3}
            autoCapitalize="none"
            autoCorrect={false}
          />
        ) : (
          <Input
            label="Private Key"
            placeholder="Enter your private key"
            value={privateKey}
            onChangeText={setPrivateKey}
            error={errors.privateKey}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
        )}

        <Input
          label="Password"
          placeholder="Create a password to encrypt your wallet"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          leftIcon="lock-closed-outline"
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
            title="Import Wallet"
            onPress={handleImport}
            loading={isLoading}
            size="large"
          />
        </View>
      </ScrollView>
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
  tabs: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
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
  buttonContainer: {
    marginTop: 24,
    marginBottom: 32,
  },
});
