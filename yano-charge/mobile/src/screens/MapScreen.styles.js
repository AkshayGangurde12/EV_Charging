import { StyleSheet, Dimensions, Platform } from 'react-native';
import { Colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

export default StyleSheet.create({
  // ── Root ──────────────────────────────────────────────────────────────────
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },

  // ── Map overlays ──────────────────────────────────────────────────────────
  locatingBanner: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }
  },
  locatingText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary
  },
  locationFab: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }
  },
  locationFabIcon: {
    fontSize: 22,
    color: Colors.primary
  },
  mapLoader: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 7,
    elevation: 4
  },

  // ── Markers ───────────────────────────────────────────────────────────────
  markerWrap: {
    alignItems: 'center'
  },
  markerBubble: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 }
  },
  markerBubbleSelected: {
    width: 46,
    height: 46,
    borderRadius: 23
  },
  markerIcon: {
    fontSize: 17
  },
  markerPin: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1
  },

  // ── Bottom sheet ──────────────────────────────────────────────────────────
  sheet: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -4 }
  },
  sheetHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 2
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 8
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.3
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center'
  },
  settingsIcon: {
    fontSize: 20,
    color: Colors.textSecondary
  },

  // ── Search ────────────────────────────────────────────────────────────────
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 }
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 9,
    fontSize: 14,
    color: Colors.text
  },
  searchBtn: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 3
  },
  searchBtnIcon: {
    fontSize: 18
  },

  // ── Type filters ──────────────────────────────────────────────────────────
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: Colors.border
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary
  },
  filterChipTextActive: {
    color: '#fff'
  },

  // ── Radius selector ───────────────────────────────────────────────────────
  radiusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 6,
    marginBottom: 10,
    flexWrap: 'wrap'
  },
  radiusLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginRight: 2
  },
  radiusChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border
  },
  radiusChipActive: {
    backgroundColor: Colors.primary + '1A', // 10% tint
    borderColor: Colors.primary
  },
  radiusChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary
  },
  radiusChipTextActive: {
    color: Colors.primary
  },

  // ── Nearby title row ──────────────────────────────────────────────────────
  nearbyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 18,
    marginBottom: 4
  },
  nearbyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text
  },
  stationCount: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textLight
  },

  // ── Station list ──────────────────────────────────────────────────────────
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20
  },
  stationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider
  },
  stationRowSelected: {
    backgroundColor: '#F0F5FF',
    borderRadius: 10,
    paddingHorizontal: 4
  },
  stationBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.background,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  badgeText: {
    fontSize: 16,
    fontWeight: '800'
  },
  stationInfo: {
    flex: 1
  },
  stationName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text
  },
  stationAddress: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2
  },
  stationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    flexWrap: 'wrap'
  },
  metaDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5
  },
  metaText: {
    fontSize: 12,
    color: Colors.textLight
  },
  distText: {
    color: Colors.primary,
    fontWeight: '600'
  },
  metaSep: {
    marginHorizontal: 5,
    color: Colors.textLight,
    fontSize: 12
  },
  rowChevron: {
    fontSize: 22,
    color: Colors.textLight,
    marginLeft: 8
  },

  // ── Empty state ───────────────────────────────────────────────────────────
  emptyWrap: {
    paddingVertical: 36,
    alignItems: 'center'
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 10
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textSecondary
  },
  emptyHint: {
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 4
  }
});
