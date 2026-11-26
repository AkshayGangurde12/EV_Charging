import { StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', padding: 16, alignItems: 'center' },
  back: { padding: 8 },
  backText: { fontSize: 24, color: Colors.primary },
  title: { flex: 1, fontSize: 18, fontWeight: '800', color: Colors.text },
  centerLoader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { paddingBottom: 90 },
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
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  txIconCredit: { backgroundColor: '#E7F7EE' },
  txIconDebit: { backgroundColor: '#FDECEA' },
  txIcon: { fontSize: 18 },
  txInfo: { flex: 1 },
  txTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  txSub: { fontSize: 12, color: Colors.textSecondary },
  txTime: { fontSize: 12, color: Colors.textLight },
  txAmount: { fontSize: 14, fontWeight: '800' },
  txCredit: { color: Colors.available },
  txDebit: { color: Colors.danger }
});
