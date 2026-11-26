import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ImageBackground } from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import styles from './QrScanScreen.styles';

export default function QrScanScreen({ route, navigation }) {
  const [manualId, setManualId] = useState(route.params?.chargerId || '');
  const [scanning, setScanning] = useState(false);

  const handleSimulateScan = async () => {
    const id = manualId.trim();
    if (!id) {
      Alert.alert('Enter charger ID', 'Type a charger ID like YANO-01-01 or use the prefilled one.');
      return;
    }
    setScanning(true);
    try {
      const res = await api.get(`/chargers/scan/${id}`);
      const { charger } = res.data;
      Alert.alert('Scanned ✅', `Charger ${charger.chargerId} at ${charger.station.name}`);
      navigation.navigate('ChargerDetail', { chargerId: charger._id, scanned: true });
    } catch (err) {
      Alert.alert('Scan failed', err.response?.data?.message || 'Unknown charger ID. Try YANO-01-01');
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
        />
      </View>

      <TouchableOpacity style={styles.scanButton} onPress={handleSimulateScan} disabled={scanning}>
        <Text style={styles.scanButtonText}>{scanning ? 'Scanning...' : 'Simulate Scan'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.manualButton} onPress={handleSimulateScan}>
        <Text style={styles.manualButtonText}>Or enter charger ID above and tap Simulate Scan</Text>
      </TouchableOpacity>
    </View>
  );
}
