import { StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', padding: 16, alignItems: 'center' },
  back: { padding: 8 },
  backText: { fontSize: 24, color: Colors.primary },
  titleWrap: { flex: 1 },
  title: { fontSize: 20, fontWeight: '800', color: Colors.text },
  typeChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: 4
  },
  typeChipText: { fontSize: 12, fontWeight: '800', color: '#fff' },
  card: { marginHorizontal: 16, marginTop: 16, backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border, shadowColor: '#000', shadowOpacity: 0.05, elevation: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  rowLabel: { fontSize: 13, color: Colors.textSecondary },
  rowValue: { fontSize: 14, fontWeight: '700', color: Colors.text },
  qrCard: { marginHorizontal: 16, marginTop: 20, backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border, shadowColor: '#000', shadowOpacity: 0.05, elevation: 3 },
  qrTitle: { fontSize: 13, fontWeight: '800', color: Colors.textSecondary, marginBottom: 10 },
  qrBox: {
    width: '100%',
    height: 140,
    backgroundColor: '#000',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#111'
  },
  qrData: { color: '#0f0', fontSize: 14, fontFamily: 'monospace', textAlign: 'center', paddingHorizontal: 12 },
  qrHint: { fontSize: 12, color: Colors.textLight, textAlign: 'center' },
  scanButton: {
    marginHorizontal: 24,
    marginTop: 24,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    elevation: 3
  },
  scanButtonText: { fontSize: 16, fontWeight: '800', color: Colors.textSecondary },
  startButton: {
    marginHorizontal: 24,
    marginTop: 16,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 8
  },
  startButtonText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  hint: { marginHorizontal: 24, marginTop: 10, alignItems: 'center' },
  hintText: { fontSize: 13, color: Colors.textLight },
  centerLoader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText: { fontSize: 15, color: Colors.textSecondary }
});
