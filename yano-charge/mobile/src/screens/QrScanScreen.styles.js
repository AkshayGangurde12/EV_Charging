import { StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', padding: 16, alignItems: 'center' },
  back: { padding: 8 },
  backText: { fontSize: 24, color: Colors.primary },
  title: { flex: 1, fontSize: 18, fontWeight: '800', color: Colors.text },
  viewfinder: { flex: 1, backgroundColor: '#111', justifyContent: 'center', alignItems: 'center', marginHorizontal: 16, marginTop: 10, borderRadius: 16, overflow: 'hidden', borderWidth: 2, borderColor: '#333' },
  viewfinderText: { color: '#888', fontSize: 14, marginBottom: 16 },
  qrMock: { width: 180, height: 180, backgroundColor: '#000', borderWidth: 4, borderColor: '#0f0', alignItems: 'center', justifyContent: 'center' },
  qrMockText: { color: '#0f0', fontSize: 22, fontWeight: '800', letterSpacing: 4 },
  inputWrap: { marginHorizontal: 24, marginTop: 20 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: Colors.text
  },
  scanButton: {
    marginHorizontal: 24,
    marginTop: 24,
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
  scanButtonText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  manualButton: { marginHorizontal: 24, marginTop: 12, alignItems: 'center' },
  manualButtonText: { fontSize: 13, color: Colors.textLight },
  demoHint: { marginHorizontal: 24, marginTop: 14, alignItems: 'center' },
  demoHintText: { fontSize: 12, color: Colors.textLight, textAlign: 'center', lineHeight: 18 }
});
