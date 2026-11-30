import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import { getStaticCharger } from '../data/staticData';
import styles from './ChargerDetailScreen.styles';

export default function ChargerDetailScreen({ route, navigation }) {
  const { chargerId, scanned: initScanned, staticCharger } = route.params || {};
  const [charger, setCharger] = useState(staticCharger ?? null);
  const [loading, setLoading] = useState(!staticCharger);
  const [scanned, setScanned] = useState(initScanned === true);

  useEffect(() => {
    if (!staticCharger) fetchCharger();
  }, [chargerId]);

  const fetchCharger = async () => {
    setLoading(true);
    try {
      // Static / demo charger IDs are short strings — not MongoDB ObjectIds
      const isStaticId = !chargerId || chargerId.length <= 6;
      if (isStaticId) {
        const demo = getStaticCharger(chargerId);
        setCharger(demo);
        setLoading(false);
        return;
      }
      const res = await api.get(`/chargers/${chargerId}`);
      setCharger(res.data);
    } catch (_) {
      // Try static fallback before giving up
      const demo = getStaticCharger(chargerId);
      if (demo) {
        setCharger(demo);
      } else {
        Alert.alert('Error', 'Unable to load charger details');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleScan = () => {
    // Don't pass functions as nav params — use the scanned flag on return instead
    navigation.navigate('QrScan', { chargerId: charger.chargerId });
  };

  const handleStart = () => {
    if (charger.status !== 'available') {
      Alert.alert('Unavailable', 'This charger is not available right now.');
      return;
    }
    navigation.navigate('StartCharging', {
      charger: {
        _id          : charger._id,
        chargerId    : charger.chargerId,
        type         : charger.type,
        speedKw      : charger.speedKw,
        pricePerUnit : charger.pricePerUnit,
        connectorType: charger.connectorType,
      },
      station: charger.station ?? { name: 'Yano Charge Station', address: '' },
    });
  };

  if (loading) return <ActivityIndicator style={styles.centerLoader} size="large" color={Colors.primary} />;
  if (!charger) return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>Charger not found</Text>
    </View>
  );

  const typeColor = charger.type === 'DC' ? Colors.occupied : Colors.primary;
  const statusColor =
    charger.status === 'available' ? Colors.available :
    charger.status === 'occupied'  ? Colors.occupied  : Colors.faulty;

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
          <Text style={styles.rowValue}>
            {charger.speedKw} kW {charger.type === 'DC' ? '(Fast DC)' : '(AC)'}
          </Text>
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
          <Text style={[styles.rowValue, { fontWeight: '800', color: statusColor }]}>
            {charger.status.charAt(0).toUpperCase() + charger.status.slice(1)}
          </Text>
        </View>
        {charger.station?.name && (
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Station</Text>
            <Text style={styles.rowValue} numberOfLines={1}>{charger.station.name}</Text>
          </View>
        )}
      </View>

      <View style={styles.qrCard}>
        <Text style={styles.qrTitle}>QR Code (Demo)</Text>
        <View style={styles.qrBox}>
          <Text style={styles.qrData}>
            {charger.qrData ?? `YANO_CHARGER_${charger.chargerId}`}
          </Text>
        </View>
        <Text style={styles.qrHint}>Scan this code at the charger or tap below to simulate</Text>
      </View>

      {!scanned ? (
        <TouchableOpacity style={styles.scanButton} onPress={handleScan}>
          <Text style={styles.scanButtonText}>📷 Scan QR Code at Charger</Text>
        </TouchableOpacity>
      ) : (
        <>
          <TouchableOpacity
            style={[styles.startButton, charger.status !== 'available' && { opacity: 0.5 }]}
            onPress={handleStart}
            disabled={charger.status !== 'available'}
          >
            <Text style={styles.startButtonText}>⚡ Start Charging Session</Text>
          </TouchableOpacity>
          <View style={styles.hint}>
            <Text style={[styles.hintText, { color: statusColor }]}>
              {charger.status.charAt(0).toUpperCase() + charger.status.slice(1)}
            </Text>
          </View>
        </>
      )}
    </View>
  );
}
