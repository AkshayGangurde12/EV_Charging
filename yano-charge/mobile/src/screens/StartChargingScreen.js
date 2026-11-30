/**
 * StartChargingScreen
 * Shown before the live session begins. User confirms:
 *  - Vehicle name
 *  - Current battery %
 *  - Target battery %
 * Then taps "Start" which calls ChargingContext.startSession and navigates to LiveCharging.
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useCharging, SESSION_STATUS } from '../context/ChargingContext';
import { Colors } from '../theme/colors';

const VEHICLES = ['My EV', 'Tata Nexon EV', 'MG ZS EV', 'Hyundai Ioniq 5', 'Ather 450X', 'Ola S1 Pro'];
const TARGETS  = [60, 70, 80, 90, 100];

export default function StartChargingScreen({ route, navigation }) {
  const { charger, station } = route.params || {};
  const { session, startSession } = useCharging();

  const [vehicle,       setVehicle]       = useState('My EV');
  const [customVehicle, setCustomVehicle] = useState('');
  const [startBattery,  setStartBattery]  = useState(20);
  const [targetBattery, setTargetBattery] = useState(80);

  // Block if already active
  if (
    session &&
    session.status !== SESSION_STATUS.COMPLETED &&
    session.status !== SESSION_STATUS.STOPPED
  ) {
    return (
      <View style={styles.block}>
        <Text style={styles.blockIcon}>⚡</Text>
        <Text style={styles.blockTitle}>Session already active</Text>
        <Text style={styles.blockSub}>Stop or complete the current session first.</Text>
        <TouchableOpacity
          style={styles.blockBtn}
          onPress={() => navigation.navigate('LiveCharging')}
        >
          <Text style={styles.blockBtnText}>View Active Session</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleStart = () => {
    if (!charger || !station) {
      Alert.alert('Error', 'Missing charger or station data.');
      return;
    }
    if (targetBattery <= startBattery) {
      Alert.alert('Invalid', 'Target battery must be higher than current battery.');
      return;
    }

    const vehicleName = vehicle === 'custom' ? customVehicle.trim() || 'My EV' : vehicle;

    startSession({
      charger,
      station,
      vehicle      : vehicleName,
      startBattery,
      targetBattery,
    });

    navigation.replace('LiveCharging');
  };

  const batteryRange = targetBattery - startBattery;
  const estimatedKwh = ((batteryRange / 100) * 60).toFixed(1);
  const estimatedMins = Math.round((estimatedKwh / charger?.speedKw) * 60);
  const estimatedCost = (estimatedKwh * (charger?.pricePerUnit ?? 0)).toFixed(2);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Start Charging</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Charger info */}
        <View style={styles.chargerCard}>
          <View style={[styles.typeBadge, { backgroundColor: charger?.type === 'DC' ? Colors.occupied : Colors.primary }]}>
            <Text style={styles.typeBadgeText}>{charger?.type ?? '—'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.chargerId}>{charger?.chargerId ?? '—'}</Text>
            <Text style={styles.chargerDetail}>{charger?.speedKw} kW · ₹{charger?.pricePerUnit}/kWh · {charger?.connectorType}</Text>
            <Text style={styles.stationName} numberOfLines={1}>{station?.name ?? '—'}</Text>
          </View>
        </View>

        {/* Vehicle selector */}
        <Text style={styles.sectionLabel}>Select Vehicle</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
          {VEHICLES.map((v) => (
            <TouchableOpacity
              key={v}
              style={[styles.vehicleChip, vehicle === v && styles.vehicleChipActive]}
              onPress={() => setVehicle(v)}
            >
              <Text style={[styles.vehicleChipText, vehicle === v && styles.vehicleChipTextActive]}>
                {v}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.vehicleChip, vehicle === 'custom' && styles.vehicleChipActive]}
            onPress={() => setVehicle('custom')}
          >
            <Text style={[styles.vehicleChipText, vehicle === 'custom' && styles.vehicleChipTextActive]}>
              Other…
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {vehicle === 'custom' && (
          <TextInput
            style={styles.customInput}
            value={customVehicle}
            onChangeText={setCustomVehicle}
            placeholder="Enter vehicle name"
            placeholderTextColor={Colors.textLight}
          />
        )}

        {/* Current battery */}
        <Text style={styles.sectionLabel}>Current Battery %</Text>
        <View style={styles.sliderRow}>
          {[10, 20, 30, 40, 50].map((v) => (
            <TouchableOpacity
              key={v}
              style={[styles.pctChip, startBattery === v && styles.pctChipActive]}
              onPress={() => setStartBattery(v)}
            >
              <Text style={[styles.pctChipText, startBattery === v && styles.pctChipTextActive]}>
                {v}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Target battery */}
        <Text style={styles.sectionLabel}>Target Battery %</Text>
        <View style={styles.sliderRow}>
          {TARGETS.map((v) => (
            <TouchableOpacity
              key={v}
              style={[styles.pctChip, targetBattery === v && styles.pctChipActive]}
              onPress={() => setTargetBattery(v)}
            >
              <Text style={[styles.pctChipText, targetBattery === v && styles.pctChipTextActive]}>
                {v}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Estimates */}
        <View style={styles.estimateCard}>
          <Text style={styles.estimateTitle}>Session Estimate</Text>
          <View style={styles.estimateRow}>
            <EstItem icon="⚡" label="Energy" value={`~${estimatedKwh} kWh`} />
            <EstItem icon="⏱" label="Time"   value={`~${estimatedMins} min`} />
            <EstItem icon="💰" label="Cost"   value={`~₹${estimatedCost}`} highlight />
          </View>
          <Text style={styles.estimateNote}>
            Assumes 60 kWh battery. Actual values depend on your vehicle.
          </Text>
        </View>

        {/* Start button */}
        <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
          <Text style={styles.startBtnText}>⚡ Start Charging</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

function EstItem({ icon, label, value, highlight }) {
  return (
    <View style={styles.estItem}>
      <Text style={styles.estIcon}>{icon}</Text>
      <Text style={[styles.estValue, highlight && { color: Colors.primary }]}>{value}</Text>
      <Text style={styles.estLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container : { flex: 1, backgroundColor: Colors.background },
  scroll    : { paddingBottom: 48 },

  // Block screen
  block      : { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  blockIcon  : { fontSize: 48, marginBottom: 12 },
  blockTitle : { fontSize: 18, fontWeight: '800', color: Colors.text, marginBottom: 6 },
  blockSub   : { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  blockBtn   : { backgroundColor: Colors.primary, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 14 },
  blockBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },

  header      : { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  back        : { padding: 6, marginRight: 8 },
  backText    : { fontSize: 26, color: Colors.primary },
  headerTitle : { fontSize: 20, fontWeight: '800', color: Colors.text },

  // Charger card
  chargerCard : { flexDirection: 'row', alignItems: 'center', margin: 16, backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.border, gap: 12, elevation: 2 },
  typeBadge   : { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  typeBadgeText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  chargerId   : { fontSize: 16, fontWeight: '800', color: Colors.text },
  chargerDetail: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  stationName : { fontSize: 12, color: Colors.primary, fontWeight: '600', marginTop: 3 },

  sectionLabel : { marginHorizontal: 16, marginTop: 16, marginBottom: 8, fontSize: 13, fontWeight: '800', color: Colors.textSecondary },

  // Vehicle chips
  hScroll     : { paddingHorizontal: 16, marginBottom: 4 },
  vehicleChip : { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1.5, borderColor: Colors.border, marginRight: 8 },
  vehicleChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  vehicleChipText  : { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },
  vehicleChipTextActive: { color: '#fff' },
  customInput : { marginHorizontal: 16, marginTop: 8, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: Colors.text },

  // Battery %  chips
  sliderRow : { flexDirection: 'row', marginHorizontal: 16, gap: 8, flexWrap: 'wrap' },
  pctChip   : { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1.5, borderColor: Colors.border },
  pctChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pctChipText  : { fontSize: 14, fontWeight: '700', color: Colors.textSecondary },
  pctChipTextActive: { color: '#fff' },

  // Estimates
  estimateCard  : { margin: 16, backgroundColor: '#fff', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border, elevation: 2 },
  estimateTitle : { fontSize: 14, fontWeight: '800', color: Colors.textSecondary, marginBottom: 12 },
  estimateRow   : { flexDirection: 'row', justifyContent: 'space-around' },
  estimateNote  : { fontSize: 11, color: Colors.textLight, textAlign: 'center', marginTop: 12 },
  estItem       : { alignItems: 'center' },
  estIcon       : { fontSize: 22, marginBottom: 4 },
  estValue      : { fontSize: 15, fontWeight: '800', color: Colors.text },
  estLabel      : { fontSize: 11, color: Colors.textLight, marginTop: 2 },

  // Start button
  startBtn     : { marginHorizontal: 16, marginTop: 8, backgroundColor: Colors.primary, borderRadius: 16, padding: 18, alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  startBtnText : { color: '#fff', fontSize: 18, fontWeight: '900' },
});
