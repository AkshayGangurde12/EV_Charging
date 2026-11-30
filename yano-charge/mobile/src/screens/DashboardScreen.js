import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import { STATIC_DASHBOARD } from '../data/staticData';
import styles from './DashboardScreen.styles';

export default function DashboardScreen({ navigation }) {
  const [data, setData]     = useState(STATIC_DASHBOARD);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard');
      if (res.data) setData(res.data);
    } catch (_) {
      // Static data already in state
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <ActivityIndicator style={styles.centerLoader} size="large" color={Colors.primary} />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.sub}>Yano Charge • EV Charging</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statBox, styles.statSessions]}>
          <Text style={styles.statValue}>{data.totalSessions}</Text>
          <Text style={styles.statLabel}>Sessions</Text>
        </View>
        <View style={[styles.statBox, styles.statUnits]}>
          <Text style={styles.statValue}>{data.totalUnitsConsumed}</Text>
          <Text style={styles.statLabel}>Units (kWh)</Text>
        </View>
        <View style={[styles.statBox, styles.statSpent]}>
          <Text style={styles.statValue}>₹{data.totalExpenditure}</Text>
          <Text style={styles.statLabel}>Total Spent</Text>
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.sectionRow} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.sectionTitle}>My Profile & Settings</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Sessions</Text>
        <FlatList
          data={data.recentSessions || []}
          renderItem={({ item }) => (
            <View style={styles.sessionRow}>
              <View style={[styles.sessionChip, item.status === 'completed' && styles.sessionChipDone]}>
                <Text style={styles.sessionChipText}>
                  {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </Text>
              </View>
              <View style={styles.sessionInfo}>
                <Text style={styles.sessionTitle}>{item.charger?.chargerId || 'Charger'}</Text>
                <Text style={styles.sessionSub}>{item.station?.name || 'Station'}</Text>
              </View>
              <View style={styles.sessionMeta}>
                <Text style={styles.sessionValue}>
                  {item.status === 'completed' ? item.energyConsumed + ' kWh' : '—'}
                </Text>
                <Text style={styles.sessionValue}>
                  {item.status === 'completed' ? '₹' + item.cost : '—'}
                </Text>
              </View>
            </View>
          )}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={{ padding: 24, alignItems: 'center' }}>
              <Text style={{ color: Colors.textSecondary }}>No sessions yet</Text>
            </View>
          }
        />
      </View>
    </View>
  );
}
