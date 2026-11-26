import { StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', padding: 16, alignItems: 'center' },
  back: { padding: 8 },
  backText: { fontSize: 24, color: Colors.primary },
  title: { flex: 1, fontSize: 18, fontWeight: '800', color: Colors.text },
  card: { marginHorizontal: 16, marginTop: 20 },
  label: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center'
  },
  hint: { fontSize: 12, color: Colors.textLight, marginTop: 6, marginHorizontal: 16 },
  button: {
    marginHorizontal: 24,
    marginTop: 30,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 10
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  quick: { marginHorizontal: 16, marginTop: 24 },
  quickChip: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginRight: 10,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    elevation: 2
  },
  quickChipText: { fontSize: 15, fontWeight: '800', color: Colors.primary }
});
