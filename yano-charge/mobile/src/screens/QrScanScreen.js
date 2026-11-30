import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import { getStaticChargerByCode } from '../data/staticData';
import styles from './QrScanScreen.styles';

export default function QrScanScreen({ route, navigation }) {
  const [manualId, setManualId] = useState(route.params?.chargerId || '');
  const [scanning, setScanning] = useState(false);

  const handleSimulateScan = async () => {
    const id = manualId.trim().toUpperCase();
    if (!id) {
      Alert.alert('Enter charger ID', 'Type a charger ID like YANO-01-01 or use the prefilled one.');
      return;
    }
    setScanning(true);
    try {
      // Try the backend first
      const res = await api.get(`/chargers/scan/${id}`);
      const { charger } = res.data;
      Alert.alert('Scanned ✅', `Charger ${charger.chargerId} at ${charger.station?.name ?? 'station'}`);
      navigation.navigate('ChargerDetail', { chargerId: charger._id, scanned: true });
    } catch (_) {
      // Backend unreachable — resolve from static data
      const charger = getStaticChargerByCode(id);
      if (charger) {
        Alert.alert('Scanned ✅ (Demo)', `Charger ${charger.chargerId} at ${charger.station?.name ?? 'station'}`);
        navigation.navigate('ChargerDetail', { chargerId: charger._id, scanned: true, staticCharger: charger });
      } else {
        Alert.alert(
          'Not Found',
          'Unknown charger ID.\n\nTry one of:\nYANO-01-01, YANO-02-01, YANO-03-01, YANO-04-01',
        );
      }
    } finally {
      setScanning(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Scan QR Code</Text>
      </View>

      <View style={styles.viewfinder}>
        <Text style={styles.viewfinderText}>Point scanner at charger QR code</Text>
        <View style={styles.qrMock}>
          <Text style={styles.qrMockText}>YANO QR</Text>
        </View>
      </View>

      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          value={manualId}
          onChangeText={setManualId}
          placeholder="Charger ID (e.g. YANO-01-01)"
          autoCapitalize="characters"
          placeholderTextColor={Colors.textLight}
        />
      </View>

      <TouchableOpacity style={styles.scanButton} onPress={handleSimulateScan} disabled={scanning}>
        <Text style={styles.scanButtonText}>
          {scanning ? 'Scanning...' : 'Simulate Scan'}
        </Text>
      </TouchableOpacity>

      <View style={styles.demoHint}>
        <Text style={styles.demoHintText}>
          Demo charger IDs: YANO-01-01 · YANO-02-01 · YANO-03-01 · YANO-04-01
        </Text>
      </View>
    </View>
  );
}
