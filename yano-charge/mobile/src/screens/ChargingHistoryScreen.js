import React from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  Alert, StyleSheet, StatusBar,
} from 'react-native';
import { useCharging, fmtDuration } from '../context/ChargingContext';
import { Colors } from '../theme/colors';

// ── Helpers ───────────────────────────────────────────────────────────────────
const pad2 = (n) => String(n).padStart(2, '0');

const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return (
    `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`
    + `  ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  );
};

const statusColor = (status) =>
  status === 'Completed' ? Colors.available : Colors.occupied;

// ── Sub-components ────────────────────────────────────────────────────────────
function StatChip({ label, value, accent }) {
  return (
    <View style={[s.chip, accent && s.chipAccent]}>
      <Text style={[s.chipValue, accent && s.chipValueAccent]}>{value}</Text>
      <Text style={[s.chipLabel, accent && s.chipLabelAccent]}>{label}</Text>
    </View>
  );
}

function HistoryCard({ item }) {
  const color    = statusColor(item.status);
  const battery  = item.batteryPct != null ? `${item.startBattery}% → ${item.batteryPct.toFixed(0)}%` : '—';
  const energy   = item.energyKwh  != null ? `${item.energyKwh.toFixed(2)} kWh` : '—';
  const cost     = item.costRs     != null ? `₹${item.costRs.toFixed(2)}` : '—';
  const duration = item.durationLabel ?? fmtDuration(item.elapsedSeconds ?? 0);

  return (
    <View style={s.card}>
      {/* Top row */}
      <View style={s.cardTop}>
        <View style={[s.badge, { backgroundColor: color + '20' }]}>
          <Text style={[s.badgeText, { color }]}>{item.status}</Text>
        </View>
        <Text style={s.dateText}>{fmtDate(item.startedAt)}</Text>
      </View>

      {/* Station */}
      <Text style={s.stationName} numberOfLines={1}>
        ⚡ {item.station?.name ?? 'Unknown Station'}
      </Text>
      <Text style={s.stationAddr} numberOfLines={1}>
        {item.station?.address ?? ''}
      </Text>

      {/* Stats */}
      <View style={s.chips}>
        <StatChip label="Vehicle"  value={item.vehicle ?? '—'} />
        <StatChip label="Battery"  value={battery} />
        <StatChip label="Energy"   value={energy} />
        <StatChip label="Duration" value={duration} />
        <StatChip label="Cost"     value={cost} accent />
      </View>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function ChargingHistoryScreen({ navigation }) {
  const { history, historyLoaded, clearHistory } = useCharging();

  const handleClear = () => {
    Alert.alert(
      'Clear History',
      'Delete all charging history? This cannot be undone.',
      [
        { text: 'Cancel',     style: 'cancel' },
        { text: 'Delete All', style: 'destructive', onPress: clearHistory },
      ]
    );
  };

  const goToStations = () => {
    // Works whether we're inside HomeStack or ChargingStack
    try { navigation.getParent()?.navigate('HomeTab'); } catch (_) {}
    try { navigation.navigate('HomeTab'); } catch (_) {}
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.back} onPress={() => navigation.goBack()}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.title}>Charging History</Text>
        {history.length > 0 && (
          <TouchableOpacity style={s.clearBtn} onPress={handleClear}>
            <Text style={s.clearBtnText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {!historyLoaded ? (
        <View style={s.centre}>
          <Text style={s.centreText}>Loading…</Text>
        </View>
      ) : history.length === 0 ? (
        <View style={s.centre}>
          <Text style={s.emptyIcon}>🔌</Text>
          <Text style={s.emptyTitle}>No sessions yet</Text>
          <Text style={s.emptyText}>
            Complete a charging session and it will appear here.
          </Text>
          <TouchableOpacity style={s.findBtn} onPress={goToStations}>
            <Text style={s.findBtnText}>Find a Station</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={({ item }) => <HistoryCard item={item} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={s.countLabel}>
              {history.length} session{history.length !== 1 ? 's' : ''}
            </Text>
          }
        />
      )}
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },

  // Header
  header  : { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  back    : { padding: 6, marginRight: 6 },
  backText: { fontSize: 28, color: Colors.primary, lineHeight: 32 },
  title   : { flex: 1, fontSize: 20, fontWeight: '800', color: Colors.text },
  clearBtn    : { paddingHorizontal: 10, paddingVertical: 6 },
  clearBtnText: { fontSize: 13, color: Colors.occupied, fontWeight: '700' },

  // List
  list      : { paddingHorizontal: 16, paddingBottom: 40 },
  countLabel: { fontSize: 13, color: Colors.textLight, marginBottom: 10, fontWeight: '600' },

  // Card
  card: {
    backgroundColor: '#fff',
    borderRadius   : 16,
    padding        : 16,
    marginBottom   : 12,
    borderWidth    : 1,
    borderColor    : Colors.border,
    elevation      : 2,
    shadowColor    : '#000',
    shadowOpacity  : 0.05,
    shadowRadius   : 4,
    shadowOffset   : { width: 0, height: 1 },
  },
  cardTop     : { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  badge       : { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeText   : { fontSize: 12, fontWeight: '700' },
  dateText    : { fontSize: 12, color: Colors.textLight },
  stationName : { fontSize: 15, fontWeight: '800', color: Colors.text, marginBottom: 2 },
  stationAddr : { fontSize: 12, color: Colors.textSecondary, marginBottom: 10 },

  // Stat chips
  chips          : { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip           : { backgroundColor: Colors.background, borderRadius: 10, padding: 9, minWidth: '28%', flexGrow: 1, alignItems: 'center' },
  chipAccent     : { backgroundColor: Colors.primary + '15' },
  chipValue      : { fontSize: 13, fontWeight: '800', color: Colors.text },
  chipValueAccent: { color: Colors.primary },
  chipLabel      : { fontSize: 10, color: Colors.textLight, marginTop: 2 },
  chipLabelAccent: { color: Colors.primary + 'AA' },

  // Empty / loading
  centre    : { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  centreText: { fontSize: 15, color: Colors.textSecondary },
  emptyIcon : { fontSize: 52, marginBottom: 14 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: Colors.text, marginBottom: 6 },
  emptyText : { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 },
  findBtn   : { backgroundColor: Colors.primary, borderRadius: 14, paddingHorizontal: 28, paddingVertical: 14 },
  findBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
