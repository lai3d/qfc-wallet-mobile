import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { useTheme } from '../src/hooks';
import { Button } from '../src/components/common';
import { isValidAddress } from '../src/utils/validation';

export default function ScannerScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);

    // Check if it's a WalletConnect URI
    if (data.startsWith('wc:')) {
      router.replace(`/walletconnect?uri=${encodeURIComponent(data)}`);
      return;
    }

    // Check if it's an ethereum address or QFC address
    let address = data;
    if (data.startsWith('ethereum:') || data.startsWith('qfc:')) {
      // Parse EIP-681 URI
      const match = data.match(/(?:ethereum|qfc):([0-9a-fA-Fx]+)/);
      if (match) {
        address = match[1];
      }
    }

    if (isValidAddress(address)) {
      router.replace(`/send?address=${address}`);
    } else {
      Alert.alert('Invalid QR Code', 'The scanned QR code is not a valid address', [
        {
          text: 'Scan Again',
          onPress: () => setScanned(false),
        },
        {
          text: 'Cancel',
          onPress: () => router.back(),
          style: 'cancel',
        },
      ]);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.text, { color: colors.text }]}>
          Requesting camera permission...
        </Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.text, { color: colors.text }]}>
          Camera permission is required to scan QR codes
        </Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          style={styles.button}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: '#000' }]}>
      <BarCodeScanner
        onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
        style={StyleSheet.absoluteFillObject}
        barCodeTypes={[BarCodeScanner.Constants.BarCodeType.qr]}
      />

      {/* Scan overlay */}
      <View style={styles.overlay}>
        <View style={[styles.overlayRow, styles.overlayDark]} />
        <View style={styles.overlayCenter}>
          <View style={[styles.overlayColumn, styles.overlayDark]} />
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <View style={[styles.overlayColumn, styles.overlayDark]} />
        </View>
        <View style={[styles.overlayRow, styles.overlayDark]} />
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          Point your camera at a QR code
        </Text>
      </View>
    </View>
  );
}

const SCAN_SIZE = 250;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 32,
  },
  button: {
    marginTop: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  overlayRow: {
    flex: 1,
  },
  overlayCenter: {
    flexDirection: 'row',
    height: SCAN_SIZE,
  },
  overlayColumn: {
    flex: 1,
  },
  overlayDark: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  scanArea: {
    width: SCAN_SIZE,
    height: SCAN_SIZE,
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#fff',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderTopWidth: 0,
    borderRightWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  instructions: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  instructionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
});
