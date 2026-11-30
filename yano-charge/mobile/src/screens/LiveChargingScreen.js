import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { useCharging, SESSION_STATUS, fmtDuration } from '../context/ChargingContext';
import CircularProgress from '../components/CircularProgress';
import { Colors } from '../theme/colors';

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_CFG = {
  [SESSION_STATUS.PREPARING]: { color: Colors.warning,   label: 'Preparing'  },
  [SESSION_STATUS.CHARGING] : { color: Colors.available, label: 'Charging'   },
  [SESSION_STATUS.PAUSED]   : { color: Colors.warning,   label: 'Paused'     },
  [SESSION_STATUS.COMPLETED]: { color: Colors.available, label: 'Completed'  },
  [SESSION_STATUS.STOPPED]  : { color: Colors.occupied,  label: 'Stopped'    },
};

// ── Pulse animation for the charging lightning bolt ──────────────────────────
function PulseBolt({ active }) {
  const scale = useRef(new Animated.Value(1)).current;
  const loopRef = useRef(null);

  useEffect(() => {
    if (active) {
      loopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.25, duration: 550, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1,    duration: 550, useNativeDriver: true }),
        ])
      );
      loopRef.current.start();
    } else {
      loopRef.current?.stop();
      scale.setValue(1);
    }
    return () => loopRef.current?.stop();
  }, [active]);

  return (
    <Animated.Text style={[s.bolt, { transform: [{ scale }] }]}>⚡</Animated.Text>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, accent }) {
  return (
    <View style={[s.statCard, accent && s.statCardAccent]}>
      <Text style={s.statIcon}>{icon}</Text>
      <Text style={[s.statValue, accent && s.statValueAccent]}>{value}</Text>
      <Text style={[s.statLabel, accent && s.statLabelAccent]}>{label}</Text>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function LiveChargingScreen({ navigation }) {
  const { session, pauseSession, resumeSession, stopSession } = useCharging();
  const didNavigateRef = useRef(false);

  // Navigate to complete screen exactly once when the session ends
  useEffect(() => {
    if (!didNavigateRef.current && (
      session?.status === SESSION_STATUS.COMPLETED ||
      session?.status === SESSION_STATUS.STOPPED
    )) {
      didNavigateRef.current = true;
      // Small delay so the state is fully committed before navigating
      setTimeout(() => navigation.replace('ChargingComplete'), 300);
    }
  }, [session?.status]);

  const handleStop = useCallback(() => {
    Alert.alert(
      'Stop Charging',
      'Are you sure you want to stop the session early?',
      [
        { text: 'Cancel',  style: 'cancel' },
        { text: 'Stop',    style: 'destructive', onPress: stopSession },
      ]
    );
  }, [stopSession]);

  // ── No session guard ──────────────────────────────────────────────────────
  if (!session) {
    return (
      <View style={s.noSession}>
        <Text style={s.noSessionIcon}>🔌</Text>
        <Text style={s.noSessionTitle}>No active session</Text>
        <TouchableOpacity style={s.noSessionBtn} onPress={() => navigation.navigate('HomeTab')}>
          <Text style={s.noSessionBtnText}>Find a Station</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const cfg         = STATUS_CFG[session.status] ?? STATUS_CFG[SESSION_STATUS.CHARGING];
  const isCharging  = session.status === SESSION_STATUS.CHARGING;
  const isPaused    = session.status === SESSION_STATUS.PAUSED;
  const isPreparing = session.status === SESSION_STATUS.PREPARING;
  const isActive    = isCharging || isPaused || isPreparing;

  const arcColor    = isPaused    ? Colors.warning
                    : isPreparing ? '#9CA3AF'
                    : Colors.primary;

  const pctDisplay  = Math.round(session.progressPct);

  return (
    <View style={s.root}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Colors.background}
        translucent={false}
      />

      {/* ── Header ── */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Live Charging</Text>
        <View style={[s.pill, { backgroundColor: cfg.color + '20' }]}>
          <View style={[s.pillDot, { backgroundColor: cfg.color }]} />
          <Text style={[s.pillText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Circular arc ── */}
        <View style={s.arcWrap}>
          <CircularProgress
            percent={session.progressPct}
            color={arcColor}
            trackColor="#E5E7EB"
          >
            <PulseBolt active={isCharging} />
            <Text style={s.arcPct}>{pctDisplay}%</Text>
            <Text style={s.arcSub}>
              {session.batteryPct.toFixed(0)}% → {session.targetBattery}%
            </Text>
          </CircularProgress>
        </View>

        {/* ── Station + connector chips ── */}
        <View style={s.chipRow}>
          <InfoChip label="Station"   value={session.station?.name  ?? '—'} />
          <InfoChip label="Connector" value={session.charger?.chargerId ?? '—'} />
        </View>
        <View style={s.chipRow}>
          <InfoChip label="Vehicle" value={session.vehicle ?? '—'} />
          <InfoChip label="Type"    value={`${session.charger?.type} · ${session.charger?.connectorType}`} />
        </View>

        {/* ── Stats grid ── */}
        <View style={s.grid}>
          <StatCard icon="⚡" label="Delivered"  value={`${session.energyKwh.toFixed(2)} kWh`} />
          <StatCard icon="🔋" label="Power"       value={`${session.charger?.speedKw} kW`} />
          <StatCard icon="⏱" label="Elapsed"     value={fmtDuration(session.elapsedSeconds)} />
          <StatCard icon="⏳" label="Remaining"   value={fmtDuration(session.secsRemaining)} />
          <StatCard icon="🔌" label="Rate"        value={`₹${session.charger?.pricePerUnit}/kWh`} />
          <StatCard icon="💰" label="Cost so far" value={`₹${session.costRs.toFixed(2)}`} accent />
        </View>

        {/* ── Battery progress bar ── */}
        <View style={s.barSection}>
          <View style={s.barLabels}>
            <Text style={s.barLabelL}>{session.startBattery}% start</Text>
            <Text style={s.barLabelR}>{session.targetBattery}% target</Text>
          </View>
          <View style={s.barTrack}>
            <View
              style={[
                s.barFill,
                {
                  width          : `${Math.min(session.progressPct, 100)}%`,
                  backgroundColor: arcColor,
                },
              ]}
            />
          </View>
          <Text style={s.barNote}>
            {isPreparing
              ? 'Connecting to charger…'
              : isPaused
              ? 'Charging paused'
              : `Charging at ${session.charger?.speedKw} kW`}
          </Text>
        </View>

        {/* ── Action buttons ── */}
        {isActive && (
          <View style={s.actions}>
            {isCharging && (
              <TouchableOpacity style={s.btnPause} onPress={pauseSession} activeOpacity={0.85}>
                <Text style={s.btnPauseText}>⏸  Pause</Text>
              </TouchableOpacity>
            )}
            {isPaused && (
              <TouchableOpacity style={s.btnResume} onPress={resumeSession} activeOpacity={0.85}>
                <Text style={s.btnResumeText}>▶  Resume</Text>
              </TouchableOpacity>
            )}
            {(isCharging || isPaused) && (
              <TouchableOpacity style={s.btnStop} onPress={handleStop} activeOpacity={0.85}>
                <Text style={s.btnStopText}>⏹  Stop Charging</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <Text style={s.demoNote}>
          Demo mode — 1 real second = 60 simulated seconds of charging
        </Text>
      </ScrollView>
    </View>
  );
}

function InfoChip({ label, value }) {
  return (
    <View style={s.chip}>
      <Text style={s.chipLabel}>{label}</Text>
      <Text style={s.chipValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root   : { flex: 1, backgroundColor: Colors.background },
  scroll : { paddingBottom: 48 },

  // No session
  noSession     : { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  noSessionIcon : { fontSize: 56, marginBottom: 14 },
  noSessionTitle: { fontSize: 18, fontWeight: '800', color: Colors.text, marginBottom: 20 },
  noSessionBtn  : { backgroundColor: Colors.primary, borderRadius: 14, paddingHorizontal: 28, paddingVertical: 14 },
  noSessionBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  // Header
  header     : {
    flexDirection : 'row',
    alignItems    : 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop    : Platform.OS === 'ios' ? 8 : 16,
    paddingBottom : 8,
  },
  headerTitle: { fontSize: 22, fontWeight: '900', color: Colors.text },
  pill       : { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  pillDot    : { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
  pillText   : { fontSize: 12, fontWeight: '700' },

  // Arc
  arcWrap: { alignItems: 'center', marginVertical: 20 },
  bolt   : { fontSize: 30, marginBottom: 2 },
  arcPct : { fontSize: 38, fontWeight: '900', color: Colors.text },
  arcSub : { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },

  // Info chips
  chipRow: { flexDirection: 'row', marginHorizontal: 16, gap: 10, marginBottom: 8 },
  chip   : { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.border },
  chipLabel: { fontSize: 10, color: Colors.textLight, fontWeight: '700', marginBottom: 3, textTransform: 'uppercase', letterSpacing: 0.5 },
  chipValue: { fontSize: 13, fontWeight: '800', color: Colors.text },

  // Stats grid
  grid    : { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, gap: 10, marginTop: 8, marginBottom: 16 },
  statCard: {
    width        : '30%',
    flexGrow     : 1,
    backgroundColor: '#fff',
    borderRadius : 14,
    padding      : 14,
    alignItems   : 'center',
    borderWidth  : 1,
    borderColor  : Colors.border,
    elevation    : 2,
    shadowColor  : '#000',
    shadowOpacity: 0.04,
    shadowRadius : 4,
    shadowOffset : { width: 0, height: 1 },
  },
  statCardAccent  : { backgroundColor: Colors.primary, borderColor: Colors.primary },
  statIcon        : { fontSize: 22, marginBottom: 6 },
  statValue       : { fontSize: 14, fontWeight: '800', color: Colors.text, textAlign: 'center' },
  statValueAccent : { color: '#fff' },
  statLabel       : { fontSize: 10, color: Colors.textLight, marginTop: 3, textAlign: 'center' },
  statLabelAccent : { color: 'rgba(255,255,255,0.7)' },

  // Progress bar
  barSection: { marginHorizontal: 16, marginBottom: 20 },
  barLabels : { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  barLabelL : { fontSize: 11, color: Colors.textLight },
  barLabelR : { fontSize: 11, color: Colors.textLight },
  barTrack  : { height: 10, backgroundColor: Colors.divider, borderRadius: 5, overflow: 'hidden' },
  barFill   : { height: '100%', borderRadius: 5 },
  barNote   : { fontSize: 11, color: Colors.textSecondary, textAlign: 'center', marginTop: 6 },

  // Buttons
  actions    : { marginHorizontal: 16, gap: 12, marginBottom: 16 },
  btnPause   : { backgroundColor: Colors.warning,   borderRadius: 14, padding: 16, alignItems: 'center' },
  btnPauseText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  btnResume  : { backgroundColor: Colors.available, borderRadius: 14, padding: 16, alignItems: 'center' },
  btnResumeText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  btnStop    : { backgroundColor: Colors.occupied,  borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: Colors.occupied },
  btnStopText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  demoNote: { fontSize: 11, color: Colors.textLight, textAlign: 'center', marginHorizontal: 24 },
});
