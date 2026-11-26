import { StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, marginTop: 10 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: Colors.text },
  headerSub: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  balanceCard: {
    marginHorizontal: 16,
    marginTop: 22,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 12,
    elevation: 12
  },
  balanceLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '700', marginBottom: 6 },
  balanceValue: { fontSize: 40, fontWeight: '800', color: '#fff' },
  addButton: {
    marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
    width: 120
  },
  addButtonText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  section: { marginHorizontal: 16, marginTop: 24 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: Colors.text },
  chevron: { fontSize: 20, color: Colors.textLight },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    elevation: 2
  },
  txIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  txIcon: { fontSize: 16, color: Colors.primary },
  txInfo: { flex: 1 },
  txTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  txTime: { fontSize: 12, color: Colors.textLight },
  txAmount: { fontSize: 14, fontWeight: '800' },
  txCredit: { color: Colors.available },
  txDebit: { color: Colors.danger },
  listContent: { paddingBottom: 90 },
  centerLoader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { marginHorizontal: 16, marginTop: 30, alignItems: 'center' },
  emptyText: { fontSize: 14, color: Colors.textSecondary }
});
