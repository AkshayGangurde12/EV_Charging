/**
 * CompletionScreen — 5th tab.
 *
 * Modes
 * ─────
 * A. Live session from Charge tab:
 *    Shows the real ChargingContext session with live progress.
 *    Provides Pause / Resume / Stop / Complete-Now controls.
 *
 * B. No live session (standalone demo):
 *    Has its own local `demoProgress` (0–100 %).
 *    "Simulate Charging Progress" button runs a 1 %/s ticker.
 *    "Complete Charging Now" jumps to 100 %.
 *    "Reset Demo" resets to 0 %.
 *
 * Both modes share the same progress arc, status badge, and
 * completion overlay.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  StyleSheet,
  StatusBar,
  Share,
  Platform,
} from 'react-native';
import { useCharging, SESSION_STATUS, fmtDuration } from '../context/ChargingContext';
import CircularProgress from '../components/CircularProgress';
import { Colors } from '../theme/colors';

// ── Mock data used in standalone demo mode ────────────────────────────────────
const DEMO_SESSION = {
  vehicle  : 'Tata Nexon EV',
  station  : { name: 'Yano Charge – Indiranagar', address: '100 Feet Road, Indiranagar, Bengaluru' },
  charger  : { chargerId: 'YANO-01-01', type: 'DC', speedKw: 50, pricePerUnit: 18, connectorType: 'CCS2' },
  startBattery  : 20,
  targetBattery : 100,
  startedAt     : new Date().toISOString(),
};

// Cost estimate for demo mode (₹18/kWh, 80% × 60 kWh)
const DEMO_COST_PER_PCT  = (0.6 * 18) / 80; // ~₹0.135 per 1 % charged
const DEMO_ENERGY_PER_PCT = (60 * 0.8) / 80; // 0.6 kWh per 1 %

// ── Animated bolt ─────────────────────────────────────────────────────────────
function PulseBolt({ active }) {
  const scale = useRef(new Animated.Value(1)).current;
  const loop  = useRef(null);
  useEffect(() => {
    if (active) {
      loop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.3, duration: 500, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1,   duration: 500, useNativeDriver: true }),
        ])
      );
      loop.current.start();
    } else {
      loop.current?.stop();
      scale.setValue(1);
    }
    return () => loop.current?.stop();
  }, [active]);
  return <Animated.Text style={[s.bolt, { transform: [{ scale }] }]}>⚡</Animated.Text>;
}

// ── Completion confetti overlay ───────────────────────────────────────────────
function CompletionBanner({ vehicle }) {
  const fade  = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(30)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade,  { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[s.completionBanner, { opacity: fade, transform: [{ translateY: slide }] }]}>
      <Text style={s.completionEmoji}>🎉</Text>
      <Text style={s.completionTitle}>Your EV is Fully Charged!</Text>
      <Text style={s.completionSub}>{vehicle} · 100% battery</Text>
      <Text style={s.completionHint}>You can now safely disconnect your vehicle.</Text>
    </Animated.View>
  );
}

// ── Summary row ───────────────────────────────────────────────────────────────
function SumRow({ label, value, accent }) {
  return (
    <View style={s.sumRow}>
      <Text style={s.sumLabel}>{label}</Text>
      <Text style={[s.sumValue, accent && { color: Colors.primary, fontWeight: '900' }]}>{value}</Text>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function CompletionScreen({ navigation }) {
  const {
    session,
    pauseSession, resumeSession, stopSession, completeNow,
  } = useCharging();

  // ── Standalone demo state (used when no live session) ──────────────────────
  const [demoPct,       setDemoPct]       = useState(0);
  const [demoRunning,   setDemoRunning]   = useState(false);
  const [demoCompleted, setDemoCompleted] = useState(false);
  const [demoElapsed,   setDemoElapsed]   = useState(0); // seconds
  const demoIntervalRef = useRef(null);
  const demoStartedAt   = useRef(DEMO_SESSION.startedAt);

  // Cleanup on unmount
  useEffect(() => () => clearDemoTimer(), []);

  const clearDemoTimer = useCallback(() => {
    if (demoIntervalRef.current) {
      clearInterval(demoIntervalRef.current);
      demoIntervalRef.current = null;
    }
  }, []);

  const startDemoTimer = useCallback(() => {
    clearDemoTimer();
    demoIntervalRef.current = setInterval(() => {
      setDemoPct((prev) => {
        const next = Math.min(prev + 1, 100);
        if (next >= 100) {
          clearDemoTimer();
          setDemoRunning(false);
          setDemoCompleted(true);
        }
        return next;
      });
      setDemoElapsed((e) => e + 1);
    }, 500); // 0.5 s per % → reaches 100 in ~50 s
  }, [clearDemoTimer]);

  const handleDemoSimulate = () => {
    if (demoCompleted) return;
    if (demoRunning) {
      clearDemoTimer();
      setDemoRunning(false);
    } else {
      if (demoPct === 0) demoStartedAt.current = new Date().toISOString();
      setDemoRunning(true);
      startDemoTimer();
    }
  };

  const handleDemoCompleteNow = () => {
    clearDemoTimer();
    setDemoRunning(false);
    setDemoPct(100);
    setDemoCompleted(true);
  };

  const handleDemoReset = () => {
    clearDemoTimer();
    setDemoRunning(false);
    setDemoCompleted(false);
    setDemoPct(0);
    setDemoElapsed(0);
    demoStartedAt.current = new Date().toISOString();
  };

  // ── Decide which data to display ───────────────────────────────────────────
  const hasLiveSession = !!session && session.status !== SESSION_STATUS.STOPPED;
  const isLiveCompleted = session?.status === SESSION_STATUS.COMPLETED;

  // Values shown in the arc / stats
  const displayPct      = hasLiveSession ? session.progressPct    : demoPct;
  const displayBattery  = hasLiveSession ? session.batteryPct     : DEMO_SESSION.startBattery + (demoPct / 100) * (DEMO_SESSION.targetBattery - DEMO_SESSION.startBattery);
  const displayVehicle  = hasLiveSession ? session.vehicle        : DEMO_SESSION.vehicle;
  const displayStation  = hasLiveSession ? session.station?.name  : DEMO_SESSION.station.name;
  const displayCharger  = hasLiveSession ? session.charger?.chargerId : DEMO_SESSION.charger.chargerId;
  const displayEnergy   = hasLiveSession ? session.energyKwh      : parseFloat((demoPct * DEMO_ENERGY_PER_PCT).toFixed(2));
  const displayCost     = hasLiveSession ? session.costRs         : parseFloat((demoPct * DEMO_COST_PER_PCT).toFixed(2));
  const displayElapsed  = hasLiveSession ? session.elapsedSeconds : demoElapsed;
  const displayRemaining = hasLiveSession ? session.secsRemaining  : Math.round(((100 - demoPct) / 100) * 2880); // 48 min total demo
  const isCompleted     = hasLiveSession ? isLiveCompleted        : demoCompleted;
  const isCharging      = hasLiveSession
    ? session.status === SESSION_STATUS.CHARGING
    : demoRunning;
  const isPaused        = hasLiveSession && session.status === SESSION_STATUS.PAUSED;

  const arcColor = isCompleted ? Colors.available
                : isPaused    ? Colors.warning
                : Colors.primary;

  const startBatteryDisplay = hasLiveSession
    ? session.startBattery
    : DEMO_SESSION.startBattery;
  const targetBatteryDisplay = hasLiveSession
    ? session.targetBattery
    : DEMO_SESSION.targetBattery;

  // ── Share summary ──────────────────────────────────────────────────────────
  const handleShare = async () => {
    const text = [
      '=== YANO CHARGE — SESSION SUMMARY ===',
      `Vehicle  : ${displayVehicle}`,
      `Station  : ${displayStation}`,
      `Charger  : ${displayCharger}`,
      `Battery  : ${startBatteryDisplay}% → ${Math.round(displayBattery)}%`,
      `Energy   : ${displayEnergy.toFixed(2)} kWh`,
      `Duration : ${fmtDuration(displayElapsed)}`,
      `Cost     : ₹${displayCost.toFixed(2)}`,
      `Status   : ${isCompleted ? 'Completed ✅' : 'In Progress'}`,
      '=====================================',
    ].join('\n');
    try { await Share.share({ message: text, title: 'Yano Charge Summary' }); } catch (_) {}
  };

  const goHome = () => {
    try { navigation.getParent()?.navigate('HomeTab'); } catch (_) {}
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} translucent={false} />

      {/* ── Header ── */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Charging Progress</Text>
        <View style={[
          s.statusPill,
          { backgroundColor: (isCompleted ? Colors.available : isCharging ? Colors.primary : Colors.warning) + '20' },
        ]}>
          <View style={[
            s.statusDot,
            { backgroundColor: isCompleted ? Colors.available : isCharging ? Colors.primary : Colors.warning },
          ]} />
          <Text style={[
            s.statusLabel,
            { color: isCompleted ? Colors.available : isCharging ? Colors.primary : Colors.warning },
          ]}>
            {isCompleted ? 'Completed' : isCharging ? 'Charging' : isPaused ? 'Paused' : 'Idle'}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Completion banner (auto-appears at 100 %) ── */}
        {isCompleted && <CompletionBanner vehicle={displayVehicle} />}

        {/* ── Circular progress arc ── */}
        <View style={s.arcWrap}>
          <CircularProgress
            percent={displayPct}
            color={arcColor}
            trackColor="#E5E7EB"
          >
            <PulseBolt active={isCharging && !isCompleted} />
            <Text style={s.arcPct}>{Math.round(displayPct)}%</Text>
            <Text style={s.arcSub}>
              {Math.round(displayBattery)}% battery
            </Text>
          </CircularProgress>
        </View>

        {/* ── Status message ── */}
        <View style={s.msgCard}>
          <Text style={s.msgTitle}>
            {isCompleted
              ? '✅ Charging Complete!'
              : isCharging
              ? '⚡ Your EV is charging...'
              : isPaused
              ? '⏸ Charging paused'
              : '🔌 Ready to charge'}
          </Text>
          <Text style={s.msgBody}>
            {isCompleted
              ? 'You can now disconnect your vehicle.'
              : `Charging Progress: ${Math.round(displayPct)}%`
                + (displayPct < 100 ? `  ·  ${Math.round(100 - displayPct)}% remaining` : '')}
          </Text>
        </View>

        {/* ── Vehicle + station info ── */}
        <View style={s.infoGrid}>
          <InfoChip label="Vehicle"   value={displayVehicle} />
          <InfoChip label="Station"   value={displayStation} />
          <InfoChip label="Connector" value={displayCharger} />
          <InfoChip label="Battery"   value={`${startBatteryDisplay}% → ${targetBatteryDisplay}%`} />
        </View>

        {/* ── Live stats ── */}
        <View style={s.statsGrid}>
          <StatBox icon="⚡" label="Delivered" value={`${displayEnergy.toFixed(2)} kWh`} />
          <StatBox icon="⏱" label="Elapsed"   value={fmtDuration(displayElapsed)} />
          <StatBox icon="⏳" label="Remaining" value={isCompleted ? '0s' : fmtDuration(displayRemaining)} />
          <StatBox icon="💰" label="Cost"      value={`₹${displayCost.toFixed(2)}`} accent />
        </View>

        {/* ── Battery progress bar ── */}
        <View style={s.barSection}>
          <View style={s.barLabels}>
            <Text style={s.barLabelL}>{startBatteryDisplay}% start</Text>
            <Text style={s.barLabelR}>{targetBatteryDisplay}% target</Text>
          </View>
          <View style={s.barTrack}>
            <View style={[s.barFill, { width: `${displayPct}%`, backgroundColor: arcColor }]} />
          </View>
        </View>

        {/* ── CONTROLS ── */}
        {!isCompleted && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>
              {hasLiveSession ? 'Session Controls' : '🧪 Demo Controls'}
            </Text>

            {hasLiveSession ? (
              /* ── Live session controls ── */
              <View style={s.btnCol}>
                {session.status === SESSION_STATUS.CHARGING && (
                  <Btn label="⏸  Pause Charging" color={Colors.warning} onPress={pauseSession} />
                )}
                {session.status === SESSION_STATUS.PAUSED && (
                  <Btn label="▶  Resume Charging" color={Colors.available} onPress={resumeSession} />
                )}
                <Btn label="⚡ Complete Charging Now" color={Colors.available} onPress={completeNow} outline />
                <Btn label="⏹  Stop Session"         color={Colors.occupied}  onPress={stopSession}  outline />
              </View>
            ) : (
              /* ── Standalone demo controls ── */
              <View style={s.btnCol}>
                <Btn
                  label={demoRunning ? '⏸  Pause Simulation' : demoPct === 0 ? '▶  Simulate Charging Progress' : '▶  Resume Simulation'}
                  color={demoRunning ? Colors.warning : Colors.primary}
                  onPress={handleDemoSimulate}
                />
                <Btn
                  label="⚡ Complete Charging Now"
                  color={Colors.available}
                  onPress={handleDemoCompleteNow}
                  outline
                />
                <Btn
                  label="🔄 Reset Demo"
                  color={Colors.textSecondary}
                  onPress={handleDemoReset}
                  outline
                />
              </View>
            )}
          </View>
        )}

        {/* ── Completion summary ── */}
        {isCompleted && (
          <View style={s.summaryCard}>
            <Text style={s.summaryTitle}>Charging Session Summary</Text>
            <SumRow label="Vehicle"          value={displayVehicle} />
            <SumRow label="Station"          value={displayStation} />
            <SumRow label="Starting Battery" value={`${startBatteryDisplay}%`} />
            <SumRow label="Final Battery"    value="100%" accent />
            <SumRow label="Energy Delivered" value={`${displayEnergy.toFixed(2)} kWh`} />
            <SumRow label="Duration"         value={fmtDuration(displayElapsed)} />
            <SumRow label="Total Cost"       value={`₹${displayCost.toFixed(2)}`} accent />
            <SumRow label="Payment"          value="Demo Wallet ✓" />
            <SumRow label="Status"           value="Completed ✅" accent />

            <View style={s.summaryActions}>
              <TouchableOpacity style={s.shareBtn} onPress={handleShare} activeOpacity={0.85}>
                <Text style={s.shareBtnText}>📤  Share Summary</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.homeBtn} onPress={goHome} activeOpacity={0.85}>
                <Text style={s.homeBtnText}>🏠  Back to Home</Text>
              </TouchableOpacity>
              {!hasLiveSession && (
                <TouchableOpacity style={s.resetBtn} onPress={handleDemoReset} activeOpacity={0.85}>
                  <Text style={s.resetBtnText}>🔄  Reset Demo</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        <Text style={s.demoNote}>
          {hasLiveSession
            ? 'Session started from the Charge tab · 60× accelerated simulation'
            : 'Standalone demo · no charger connected · mock data only'}
        </Text>

      </ScrollView>
    </View>
  );
}

// ── Small components ──────────────────────────────────────────────────────────
function InfoChip({ label, value }) {
  return (
    <View style={s.infoChip}>
      <Text style={s.infoChipLabel}>{label}</Text>
      <Text style={s.infoChipValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function StatBox({ icon, label, value, accent }) {
  return (
    <View style={[s.statBox, accent && s.statBoxAccent]}>
      <Text style={s.statIcon}>{icon}</Text>
      <Text style={[s.statValue, accent && { color: '#fff' }]}>{value}</Text>
      <Text style={[s.statLabel, accent && { color: 'rgba(255,255,255,0.75)' }]}>{label}</Text>
    </View>
  );
}

function Btn({ label, color, onPress, outline }) {
  return (
    <TouchableOpacity
      style={[
        s.ctrlBtn,
        outline
          ? { backgroundColor: '#fff', borderWidth: 1.5, borderColor: color }
          : { backgroundColor: color },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Text style={[s.ctrlBtnText, outline ? { color } : { color: '#fff' }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root  : { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: 56 },

  // Header
  header     : {
    flexDirection : 'row',
    alignItems    : 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop    : Platform.OS === 'ios' ? 8 : 16,
    paddingBottom : 10,
  },
  headerTitle : { fontSize: 22, fontWeight: '900', color: Colors.text },
  statusPill  : { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  statusDot   : { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
  statusLabel : { fontSize: 12, fontWeight: '700' },

  // Completion banner
  completionBanner: {
    marginHorizontal: 16,
    marginBottom    : 16,
    backgroundColor : Colors.available + '18',
    borderRadius    : 20,
    padding         : 24,
    alignItems      : 'center',
    borderWidth     : 1,
    borderColor     : Colors.available + '44',
  },
  completionEmoji : { fontSize: 52, marginBottom: 8 },
  completionTitle : { fontSize: 22, fontWeight: '900', color: Colors.available, marginBottom: 4 },
  completionSub   : { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  completionHint  : { fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },

  // Arc
  arcWrap: { alignItems: 'center', marginBottom: 16 },
  bolt   : { fontSize: 30, marginBottom: 2 },
  arcPct : { fontSize: 40, fontWeight: '900', color: Colors.text },
  arcSub : { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },

  // Message card
  msgCard : { marginHorizontal: 16, marginBottom: 14, backgroundColor: '#fff', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  msgTitle: { fontSize: 17, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  msgBody : { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },

  // Info grid
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, gap: 10, marginBottom: 14 },
  infoChip: { width: '47%', flexGrow: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.border },
  infoChipLabel: { fontSize: 10, color: Colors.textLight, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 },
  infoChipValue: { fontSize: 13, fontWeight: '800', color: Colors.text },

  // Stats grid
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, gap: 10, marginBottom: 14 },
  statBox  : {
    width        : '22%',
    flexGrow     : 1,
    backgroundColor: '#fff',
    borderRadius : 14,
    padding      : 12,
    alignItems   : 'center',
    borderWidth  : 1,
    borderColor  : Colors.border,
    elevation    : 1,
  },
  statBoxAccent: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  statIcon     : { fontSize: 20, marginBottom: 5 },
  statValue    : { fontSize: 13, fontWeight: '800', color: Colors.text, textAlign: 'center' },
  statLabel    : { fontSize: 10, color: Colors.textLight, marginTop: 2, textAlign: 'center' },

  // Battery bar
  barSection: { marginHorizontal: 16, marginBottom: 20 },
  barLabels : { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  barLabelL : { fontSize: 11, color: Colors.textLight },
  barLabelR : { fontSize: 11, color: Colors.textLight },
  barTrack  : { height: 10, backgroundColor: Colors.divider, borderRadius: 5, overflow: 'hidden' },
  barFill   : { height: '100%', borderRadius: 5 },

  // Section
  section     : { marginHorizontal: 16, marginBottom: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: Colors.text, marginBottom: 10 },
  btnCol      : { gap: 10 },
  ctrlBtn     : { borderRadius: 14, padding: 15, alignItems: 'center' },
  ctrlBtnText : { fontSize: 15, fontWeight: '800' },

  // Summary card
  summaryCard   : { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.border, elevation: 3, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, marginBottom: 20 },
  summaryTitle  : { fontSize: 17, fontWeight: '800', color: Colors.text, marginBottom: 14 },
  sumRow        : { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  sumLabel      : { fontSize: 13, color: Colors.textSecondary },
  sumValue      : { fontSize: 13, fontWeight: '700', color: Colors.text },
  summaryActions: { marginTop: 16, gap: 10 },
  shareBtn      : { backgroundColor: '#fff', borderRadius: 14, padding: 15, alignItems: 'center', borderWidth: 1.5, borderColor: Colors.primary },
  shareBtnText  : { color: Colors.primary, fontSize: 15, fontWeight: '800' },
  homeBtn       : { backgroundColor: Colors.primary, borderRadius: 14, padding: 15, alignItems: 'center' },
  homeBtnText   : { color: '#fff', fontSize: 15, fontWeight: '800' },
  resetBtn      : { backgroundColor: '#fff', borderRadius: 14, padding: 15, alignItems: 'center', borderWidth: 1.5, borderColor: Colors.border },
  resetBtnText  : { color: Colors.textSecondary, fontSize: 15, fontWeight: '700' },

  demoNote: { fontSize: 11, color: Colors.textLight, textAlign: 'center', marginHorizontal: 24, marginBottom: 8 },
});
