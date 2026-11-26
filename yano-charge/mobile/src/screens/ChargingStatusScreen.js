import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import styles from './ChargingStatusScreen.styles';

const POLL_INTERVAL_MS = 4000;

export default function ChargingStatusScreen({ route, navigation }) {
  const { session: initialSession, charger } = route.params || {};
  const [session, setSession] = useState(initialSession || null);
  const [result, setResult] = useState(null); // stop summary
  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(true);

  useEffect(() => {
    if (!session) return;
    const timer = setInterval(fetchActive, POLL_INTERVAL_MS);
    fetchActive();
    return () => clearInterval(timer);
  }, [session]);

  const fetchActive = async () => {
    if (!polling) return;
    try {
      const res = await api.get('/sessions/active');
      if (res.data.active) {
        setSession(res.data.session);
      } else {
        setPolling(false);
      }
    } catch (e) {
      // ignore poll errors
    }
  };

  const handleStop = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const res = await api.post(`/sessions/${session._id}/stop`);
      setPolling(false);
      setResult(res.data);
    } catch (err) {
      Alert.alert('Stop failed', err.response?.data?.message || 'Unable to stop session');
    } finally {
      setLoading(false);
    }
  };

  const goHome = () => {
    navigation.popToTop();
  };

  const minutes = session ? Math.max(0, Math.round(((new Date() - new Date(session.startedAt)) / 1000 / 60))) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={goHome}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Charging in Progress</Text>
      </View>

      {result ? (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Charging Stopped ✅</Text>
          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Energy Consumed</Text>
            <Text style={styles.resultValue}>{result.session.energyConsumed} kWh</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Cost</Text>
            <Text style={styles.resultValue}>₹{result.session.cost}</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Wallet Balance</Text>
            <Text style={styles.resultValue}>₹{result.walletBalance}</Text>
          </View>
          <TouchableOpacity style={styles.doneButton} onPress={goHome}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.statusChip}>
            <Text style={styles.statusDotText}>●</Text>
            <Text style={styles.statusText}>{session?.statusText || 'Charging…'}</Text>
          </View>

          <View style={styles.meterCard}>
            <View style={styles.meterRow}>
              <Text style={styles.meterLabel}>Energy</Text>
              <Text style={styles.meterValue}>{session ? session.energyConsumed : 0} kWh</Text>
            </View>
            <View style={styles.meterRow}>
              <Text style={styles.meterLabel}>Cost</Text>
              <Text style={styles.meterValue}>₹{session ? session.cost : 0}</Text>
            </View>
            <View style={styles.meterRow}>
              <Text style={styles.meterLabel}>Rate</Text>
              <Text style={styles.meterValue}>{charger ? charger.speedKw : 0} kW</Text>
            </View>
            <View style={styles.meterRow}>
              <Text style={styles.meterLabel}>Elapsed</Text>
              <Text style={styles.meterValue}>{minutes} min</Text>
            </View>
          </View>

          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: Math.min(session ? (session.energyConsumed / 50) * 100 : 0, 100) }]} />
            </View>
            <Text style={styles.progressText}>Simulated session progress (demo)</Text>
          </View>

          <View style={styles.note}>
            <Text style={styles.noteText}>Live values are simulated for the demo. Real sessions stream data from the charger via OCPP.</Text>
          </View>

          <TouchableOpacity style={styles.stopButton} onPress={handleStop} disabled={loading}>
            <Text style={styles.stopButtonText}>{loading ? 'Stopping…' : '⏹ Stop Charging'}</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}
