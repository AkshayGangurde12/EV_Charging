import { StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, marginTop: 10 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  card: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    elevation: 3
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: -30
  },
  avatarText: { fontSize: 34, color: '#fff', fontWeight: '800' },
  name: { fontSize: 20, fontWeight: '800', color: Colors.text, textAlign: 'center', marginTop: 8 },
  email: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 2 },
  phone: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 2 },
  walletRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.divider
  },
  walletLabel: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary },
  walletValue: { fontSize: 20, fontWeight: '800', color: Colors.primary },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider
  },
  menuText: { fontSize: 15, fontWeight: '700', color: Colors.text },
  menuChevron: { fontSize: 18, color: Colors.textLight },
  menuLogout: { fontSize: 15, fontWeight: '800', color: Colors.danger },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: 6 },
  footer: { marginHorizontal: 16, marginTop: 30, alignItems: 'center' },
  footerText: { fontSize: 12, color: Colors.textLight, marginTop: 2 }
});
