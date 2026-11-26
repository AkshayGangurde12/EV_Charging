import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import styles from './ChargerDetailScreen.styles';

export default function ChargerDetailScreen({ route, navigation }) {
  const { chargerId } = route.params || {};
  const [charger, setCharger] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scanned, setScanned] = useState(route.params?.scanned === true);

  useEffect(() => {
    fetchCharger();
  }, [chargerId]);

  const fetchCharger = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/chargers/${chargerId}`);
      setCharger(res.data);
    } catch (err) {
      Alert.alert('Error', 'Unable to load charger details');
    } finally {
      setLoading(false);
    }
  };

  const handleScan = () => {
    navigation.navigate('QrScan', { chargerId: charger.chargerId, onScanned: (id) => {
      setScanned(true);
      navigation.goBack();
    }});
  };

  const handleStart = async () => {
    if (charger.status !== 'available') {
      Alert.alert('Unavailable', 'This charger is not available right now');
      return;
    }
    try {
      const res = await api.post('/sessions/start', { chargerId: charger._id });
      navigation.navigate('ChargingStatus', { session: res.data.session, charger });
    } catch (err) {
      Alert.alert('Start failed', err.response?.data?.message || 'Unable to start session');
    }
  };

  if (loading) return <ActivityIndicator style={styles.centerLoader} size="large" color={Colors.primary} />;
  if (!charger) return <View style={styles.empty}><Text style={styles.emptyText}>Charger not found</Text></View>;

  const typeColor = charger.type === 'DC' ? Colors.danger : Colors.primary;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>{charger.chargerId}</Text>
          <View style={[styles.typeChip, { backgroundColor: typeColor }]}>
            <Text style={styles.typeChipText}>{charger.type}</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Charging Speed</Text>
          <Text style={styles.rowValue}>{charger.speedKw} kW {charger.type === 'DC' ? '(Fast)' : '(Standard)'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Price per Unit</Text>
          <Text style={styles.rowValue}>₹{charger.pricePerUnit} / kWh</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Connector</Text>
          <Text style={styles.rowValue}>{charger.connectorType}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Status</Text>
          <Text style={[styles.rowValue, { fontWeight: '800', color: charger.status === 'available' ? Colors.available : charger.status === 'occupied' ? Colors.occupied : Colors.faulty }]}>
            {charger.status.charAt(0).toUpperCase() + charger.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.qrCard}>
        <Text style={styles.qrTitle}>QR Code (Demo)</Text>
        <View style={styles.qrBox}>
          <Text style={styles.qrData}>{charger.qrData || `YANO_CHARGER_${charger.chargerId}`}</Text>
        </View>
        <Text style={styles.qrHint}>Scan this code at the charger or tap below to simulate</Text>
      </View>

      {!scanned ? (
        <TouchableOpacity style={styles.scanButton} onPress={handleScan}>
          <Text style={styles.scanButtonText}>📷 Scan QR Code at Charger</Text>
        </TouchableOpacity>
      ) : (
        <>
          <TouchableOpacity style={styles.startButton} onPress={handleStart} disabled={charger.status !== 'available'}>
            <Text style={styles.startButtonText}>⚡ Start Charging Session</Text>
          </TouchableOpacity>
          <View style={styles.hint}>
            <Text style={styles.hintText}>Charger {charger.status}</Text>
          </View>
        </>
      )}
    </View>
  );
}
