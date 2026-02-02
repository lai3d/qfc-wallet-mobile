import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useAppDispatch, useAppSelector } from '../../src/hooks';
import { switchNetwork } from '../../src/store/slices/networkSlice';

export default function NetworkSettingsScreen() {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const { currentNetwork, networks, blockNumber, gasPrice } = useAppSelector(
    (state) => state.network
  );

  const handleSelectNetwork = (networkKey: string) => {
    if (networkKey !== currentNetwork) {
      dispatch(switchNetwork(networkKey));
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        SELECT NETWORK
      </Text>

      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        {Object.entries(networks).map(([key, network]) => (
          <TouchableOpacity
            key={key}
            style={[styles.networkItem, { borderBottomColor: colors.border }]}
            onPress={() => handleSelectNetwork(key)}
          >
            <View style={styles.networkInfo}>
              <View
                style={[
                  styles.networkDot,
                  {
                    backgroundColor: network.isTestnet
                      ? colors.warning
                      : colors.success,
                  },
                ]}
              />
              <View>
                <Text style={[styles.networkName, { color: colors.text }]}>
                  {network.name}
                </Text>
                <Text style={[styles.networkUrl, { color: colors.textSecondary }]}>
                  Chain ID: {network.chainId}
                </Text>
              </View>
            </View>
            {currentNetwork === key && (
              <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {currentNetwork && (
        <>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            NETWORK STATUS
          </Text>
          <View style={[styles.section, { backgroundColor: colors.surface }]}>
            <View style={[styles.statusItem, { borderBottomColor: colors.border }]}>
              <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>
                Block Height
              </Text>
              <Text style={[styles.statusValue, { color: colors.text }]}>
                {blockNumber.toLocaleString()}
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>
                RPC URL
              </Text>
              <Text
                style={[styles.statusValue, { color: colors.text }]}
                numberOfLines={1}
              >
                {networks[currentNetwork]?.rpcUrl}
              </Text>
            </View>
          </View>
        </>
      )}

      <View style={styles.addCustom}>
        <TouchableOpacity
          style={[styles.addButton, { borderColor: colors.border }]}
        >
          <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
          <Text style={[styles.addText, { color: colors.primary }]}>
            Add Custom Network
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 8,
    marginHorizontal: 16,
  },
  section: {
    borderRadius: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  networkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  networkInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  networkDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  networkName: {
    fontSize: 16,
    fontWeight: '500',
  },
  networkUrl: {
    fontSize: 12,
    marginTop: 2,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  statusLabel: {
    fontSize: 14,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '500',
    maxWidth: '60%',
  },
  addCustom: {
    padding: 16,
    marginTop: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
