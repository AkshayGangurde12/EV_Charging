import React, { useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  Share, StyleSheet, StatusBar,
} from 'react-native';
import { useCharging, fmtDuration } from '../context/ChargingContext';
import { Colors } from '../theme/colors';

// ── Helpers ───────────────────────────────────────────────────────────────────
const pad2 = (n) => String(n).padStart(2, '0');

const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}  ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const invoiceNo = (id) =>
  'INV-' + (id ?? '').replace(/-/g, '').slice(0, 8).toUpperCase();

// ── Sub-components ────────────────────────────────────────────────────────────
function SummaryCard({ icon, value, label, color }) {
  return (
    <View style={[s.summaryCard, { borderTopColor: color }]}>
      <Text style={s.summaryIcon}>{icon}</Text>
      <Text style={[s.summaryValue, { color }]}>{value}</Text>
      <Text style={s.summaryLabel}>{label}</Text>
    </View>
  );
}

function IRow({ label, value }) {
  return (
    <View style={s.iRow}>
      <Text style={s.iLabel}>{label}</Text>
      <Text style={s.iValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function ChargingCompleteScreen({ navigation }) {
  const { session, clearSession } = useCharging();
  const clearedRef = useRef(false);

  if (!session) {
    return (
      <View style={s.noSession}>
        <Text style={s.noSessionText}>Session data unavailable.</Text>
        <TouchableOpacity
          style={s.noSessionBtn}
          onPress={() => navigation.navigate('HomeTab')}
        >
          <Text style={s.noSessionBtnText}>Go to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isCompleted = session.status === 'Completed';
  const invNo       = invoiceNo(session.id);
  const duration    = fmtDuration(session.elapsedSeconds);
  const finalBat    = session.batteryPct?.toFixed(0) ?? session.targetBattery;
  const energy      = session.energyKwh?.toFixed(2)  ?? '0.00';
  const cost        = session.costRs?.toFixed(2)      ?? '0.00';

  const invoiceText = [
    '=== YANO CHARGE — DEMO INVOICE ===',
    `Invoice No : ${invNo}`,
    `Date       : ${fmtDate(session.startedAt)}`,
    '',
    `VEHICLE    : ${session.vehicle}`,
    `STATION    : ${session.station?.name ?? '—'}`,
    `ADDRESS    : ${session.station?.address ?? '—'}`,
    `CONNECTOR  : ${session.charger?.chargerId} (${session.charger?.type} · ${session.charger?.connectorType})`,
    '',
    `Battery    : ${session.startBattery}% → ${finalBat}%`,
    `Energy     : ${energy} kWh`,
    `Power      : ${session.charger?.speedKw} kW`,
    `Duration   : ${duration}`,
    `Rate       : ₹${session.charger?.pricePerUnit}/kWh`,
    '',
    `AMOUNT     : ₹${cost}`,
    `Payment    : Demo Wallet (Paid)`,
    `Status     : ${session.status}`,
    '',
    'Thank you for charging with Yano Charge!',
    '=================================',
  ].join('\n');

  const handleShare = async () => {
    try {
      await Share.share({ message: invoiceText, title: `Yano Charge Invoice ${invNo}` });
    } catch (_) {}
  };

  const doHome = () => {
    if (!clearedRef.current) { clearedRef.current = true; clearSession(); }
    // Navigate to the HomeTab tab — works from any stack
    navigation.getParent()?.navigate('HomeTab');
  };

  const doHistory = () => {
    if (!clearedRef.current) { clearedRef.current = true; clearSession(); }
    navigation.replace('ChargingHistory');
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Banner ── */}
        <View style={[s.banner, { backgroundColor: isCompleted ? Colors.available + '18' : Colors.warning + '18' }]}>
          <Text style={s.bannerEmoji}>{isCompleted ? '✅' : '🛑'}</Text>
          <Text style={[s.bannerTitle, { color: isCompleted ? Colors.available : Colors.occupied }]}>
            {isCompleted ? 'Charging Complete!' : 'Session Stopped'}
          </Text>
          <Text style={s.bannerSub}>
            {isCompleted
              ? `Battery reached ${session.targetBattery}%`
              : `Stopped at ${finalBat}%`}
          </Text>
        </View>

        {/* ── Summary cards ── */}
        <View style={s.summaryRow}>
          <SummaryCard icon="🔋" label="Final Battery"  value={`${finalBat}%`}   color={Colors.primary}   />
          <SummaryCard icon="⚡" label="kWh Delivered"  value={energy}            color={Colors.available} />
          <SummaryCard icon="⏱" label="Duration"        value={duration}          color={Colors.warning}   />
        </View>

        {/* ── Invoice ── */}
        <View style={s.invoice}>
          {/* Invoice header */}
          <View style={s.invHeader}>
            <Text style={s.invBrand}>⚡ Yano Charge</Text>
            <Text style={s.invNo}>{invNo}</Text>
          </View>
          <Text style={s.invDate}>{fmtDate(session.startedAt)}</Text>

          <View style={s.divider} />

          <IRow label="Vehicle"   value={session.vehicle} />
          <IRow label="Station"   value={session.station?.name  ?? '—'} />
          <IRow label="Address"   value={session.station?.address ?? '—'} />
          <IRow label="Connector" value={`${session.charger?.chargerId} · ${session.charger?.type} · ${session.charger?.connectorType}`} />
          <IRow label="Battery"   value={`${session.startBattery}% → ${finalBat}%`} />

          <View style={s.divider} />

          <IRow label="Energy Delivered" value={`${energy} kWh`} />
          <IRow label="Charging Power"   value={`${session.charger?.speedKw} kW`} />
          <IRow label="Rate"             value={`₹${session.charger?.pricePerUnit}/kWh`} />
          <IRow label="Duration"         value={duration} />

          <View style={s.divider} />

          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Total Amount</Text>
            <Text style={s.totalValue}>₹{cost}</Text>
          </View>

          <View style={s.payBadgeWrap}>
            <View style={[s.payBadge, { backgroundColor: Colors.available + '22' }]}>
              <Text style={[s.payBadgeText, { color: Colors.available }]}>
                ✓ PAID — Demo Wallet
              </Text>
            </View>
          </View>
        </View>

        {/* ── Buttons ── */}
        <View style={s.buttons}>
          <TouchableOpacity style={s.btnShare} onPress={handleShare} activeOpacity={0.85}>
            <Text style={s.btnShareText}>📤  Share / Download Invoice</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.btnHistory} onPress={doHistory} activeOpacity={0.85}>
            <Text style={s.btnHistoryText}>📋  View Charging History</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.btnHome} onPress={doHome} activeOpacity={0.85}>
            <Text style={s.btnHomeText}>🏠  Back to Home</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root  : { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: 56 },

  // No session
  noSession     : { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  noSessionText : { fontSize: 15, color: Colors.textSecondary, marginBottom: 20 },
  noSessionBtn  : { backgroundColor: Colors.primary, borderRadius: 14, paddingHorizontal: 28, paddingVertical: 14 },
  noSessionBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  // Banner
  banner     : { margin: 16, borderRadius: 20, padding: 28, alignItems: 'center' },
  bannerEmoji: { fontSize: 52, marginBottom: 10 },
  bannerTitle: { fontSize: 24, fontWeight: '900', marginBottom: 4 },
  bannerSub  : { fontSize: 14, color: Colors.textSecondary },

  // Summary row
  summaryRow : { flexDirection: 'row', marginHorizontal: 16, gap: 10, marginBottom: 16 },
  summaryCard: {
    flex           : 1,
    backgroundColor: '#fff',
    borderRadius   : 14,
    padding        : 14,
    alignItems     : 'center',
    borderTopWidth : 3,
    borderWidth    : 1,
    borderColor    : Colors.border,
    elevation      : 2,
    shadowColor    : '#000',
    shadowOpacity  : 0.05,
    shadowRadius   : 4,
    shadowOffset   : { width: 0, height: 1 },
  },
  summaryIcon : { fontSize: 22, marginBottom: 6 },
  summaryValue: { fontSize: 17, fontWeight: '900' },
  summaryLabel: { fontSize: 11, color: Colors.textLight, marginTop: 3, textAlign: 'center' },

  // Invoice card
  invoice   : { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.border, elevation: 3, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, marginBottom: 20 },
  invHeader : { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  invBrand  : { fontSize: 18, fontWeight: '800', color: Colors.primary },
  invNo     : { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },
  invDate   : { fontSize: 12, color: Colors.textLight, marginBottom: 12 },
  divider   : { height: 1, backgroundColor: Colors.divider, marginVertical: 10 },
  iRow      : { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  iLabel    : { fontSize: 13, color: Colors.textSecondary, flex: 1 },
  iValue    : { fontSize: 13, fontWeight: '700', color: Colors.text, maxWidth: '58%', textAlign: 'right' },
  totalRow  : { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '800', color: Colors.text },
  totalValue: { fontSize: 24, fontWeight: '900', color: Colors.primary },
  payBadgeWrap: { alignItems: 'center', marginTop: 12 },
  payBadge  : { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20 },
  payBadgeText: { fontSize: 13, fontWeight: '700' },

  // Buttons
  buttons    : { marginHorizontal: 16, gap: 12 },
  btnShare   : { backgroundColor: '#fff', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1.5, borderColor: Colors.primary },
  btnShareText: { color: Colors.primary, fontSize: 15, fontWeight: '800' },
  btnHistory : { backgroundColor: '#fff', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1.5, borderColor: Colors.border },
  btnHistoryText: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  btnHome    : { backgroundColor: Colors.primary, borderRadius: 14, padding: 16, alignItems: 'center' },
  btnHomeText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
