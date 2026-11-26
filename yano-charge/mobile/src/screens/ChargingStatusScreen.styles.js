import { StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', padding: 16, alignItems: 'center' },
  back: { padding: 8 },
  backText: { fontSize: 24, color: Colors.primary },
  title: { flex: 1, fontSize: 18, fontWeight: '800', color: Colors.text },
  statusChip: { alignSelf: 'center', marginTop: 26, flexDirection: 'row', alignItems: 'center' },
  statusDotText: { fontSize: 16, color: Colors.available, marginRight: 8 },
  statusText: { fontSize: 16, fontWeight: '800', color: Colors.text },
  meterCard: { marginHorizontal: 16, marginTop: 24, backgroundColor: '#fff', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.border, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 6 },
  meterRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  meterRowLast: { borderBottomWidth: 0 },
  meterLabel: { fontSize: 13, color: Colors.textSecondary },
  meterValue: { fontSize: 20, fontWeight: '800', color: Colors.text },
  progressWrap: { marginHorizontal: 16, marginTop: 20 },
  progressTrack: { height: 8, backgroundColor: Colors.divider, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary },
  progressText: { fontSize: 12, color: Colors.textLight, marginTop: 6 },
  note: { marginHorizontal: 16, marginTop: 14 },
  noteText: { fontSize: 12, color: Colors.textLight, textAlign: 'center' },
  stopButton: {
    marginHorizontal: 24,
    marginTop: 30,
    backgroundColor: Colors.danger,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 10
  },
  stopButtonText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  resultCard: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: Colors.background
  },
  resultTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, textAlign: 'center', marginBottom: 24 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  resultLabel: { fontSize: 14, color: Colors.textSecondary },
  resultValue: { fontSize: 16, fontWeight: '800', color: Colors.text },
  doneButton: {
    marginTop: 30,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center'
  },
  doneButtonText: { color: '#fff', fontSize: 17, fontWeight: '800' }
});
