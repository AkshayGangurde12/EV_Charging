import { StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export default StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', padding: 16, alignItems: 'center' },
  back: { padding: 8 },
  backText: { fontSize: 24, color: Colors.primary },
  headerInfo: { flex: 1 },
  stationName: { fontSize: 18, fontWeight: '800', color: Colors.text },
  stationAddress: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  amenities: { flexDirection: 'row', marginTop: 8 },
  chip: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    backgroundColor: '#EAF2FD',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 8
  },
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 12 },
  statBox: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 14,
    marginRight: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    elevation: 2
  },
  statValue: { fontSize: 18, fontWeight: '800', color: Colors.text },
  statLabel: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  section: { paddingHorizontal: 16, marginTop: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: Colors.text },
  listContent: { paddingBottom: 20 },
  chargerRow: {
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
  chargerBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14
  },
  badgeText: { fontSize: 13, fontWeight: '800', color: Colors.primary },
  chargerInfo: { flex: 1 },
  chargerName: { fontSize: 14, fontWeight: '700', color: Colors.text },
  chargerDetail: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  statusWrap: { flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  statusText: { fontSize: 12, fontWeight: '700' },
  centerLoader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText: { fontSize: 15, color: Colors.textSecondary },
  note: {
    padding: 16,
    backgroundColor: '#FFF9E6',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12
  },
  noteText: { fontSize: 12, color: '#8A5A00', textAlign: 'center' },
  mapContainer: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    height: 180
  },
  map: {
    flex: 1
  },
  mapOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  mapOverlayText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  }
});
