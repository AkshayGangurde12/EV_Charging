import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Dimensions,
  ActivityIndicator,
  Platform,
  StatusBar
} from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import api from '../services/api';
import { Colors } from '../theme/colors';
import styles from './MapScreen.styles';

const { width, height } = Dimensions.get('window');
const MAP_HEIGHT = height * 0.42;
const LATITUDE_DELTA = 0.12;
const LONGITUDE_DELTA = LATITUDE_DELTA * (width / height);

const DEFAULT_REGION = {
  latitude: 12.9716,
  longitude: 77.5946,
  latitudeDelta: LATITUDE_DELTA,
  longitudeDelta: LONGITUDE_DELTA
};

// Radius options in metres
const RADIUS_OPTIONS = [
  { label: '1 km',  value: 1000 },
  { label: '3 km',  value: 3000 },
  { label: '5 km',  value: 5000 },
  { label: '10 km', value: 10000 }
];

const DEMO_STATIONS = [
  {
    _id: 'demo-1',
    name: 'Yano Charge – Indiranagar',
    address: '100 Feet Road, Indiranagar',
    city: 'Bengaluru',
    totalChargers: 4,
    availableChargers: 3,
    location: { type: 'Point', coordinates: [77.6403, 12.9719] }
  },
  {
    _id: 'demo-2',
    name: 'Yano Charge – Koramangala',
    address: '80 Feet Road, Koramangala 4th Block',
    city: 'Bengaluru',
    totalChargers: 4,
    availableChargers: 2,
    location: { type: 'Point', coordinates: [77.6195, 12.9279] }
  },
  {
    _id: 'demo-3',
    name: 'Yano Charge – Whitefield',
    address: 'Whitefield Main Road',
    city: 'Bengaluru',
    totalChargers: 4,
    availableChargers: 4,
    location: { type: 'Point', coordinates: [77.7498, 12.9698] }
  },
  {
    _id: 'demo-4',
    name: 'Yano Charge – HSR Layout',
    address: 'Sector 7, HSR Layout',
    city: 'Bengaluru',
    totalChargers: 4,
    availableChargers: 0,
    location: { type: 'Point', coordinates: [77.6547, 12.9012] }
  }
];

// ── Helpers ────────────────────────────────────────────────────────────────

const statusColor = (available, total) => {
  if (available === 0) return Colors.occupied;
  if (available === total) return Colors.available;
  return Colors.warning;
};

/** Haversine distance in km between two lat/lng points */
const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const fmtDistance = (km) => {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
};

// ── Component ──────────────────────────────────────────────────────────────

export default function MapScreen({ navigation }) {
  const mapRef = useRef(null);

  const [region, setRegion]             = useState(DEFAULT_REGION);
  const [userLocation, setUserLocation] = useState(null); // { latitude, longitude }
  const [locating, setLocating]         = useState(false);
  const [stations, setStations]         = useState(DEMO_STATIONS);
  const [loading, setLoading]           = useState(false);
  const [query, setQuery]               = useState('');
  const [filter, setFilter]             = useState('all');
  const [radius, setRadius]             = useState(5000); // metres
  const [selectedId, setSelectedId]     = useState(null);
  const [nearbyMode, setNearbyMode]     = useState(false);

  // On mount: request location, then fetch nearby
  useEffect(() => {
    initLocation();
  }, []);

  const initLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // No location — fall back to demo data centred on Bengaluru
        fetchStations({ loc: null, activeFilter: 'all', activeRadius: 5000 });
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });
      const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      const newRegion = { ...coords, latitudeDelta: LATITUDE_DELTA, longitudeDelta: LONGITUDE_DELTA };

      setUserLocation(coords);
      setRegion(newRegion);
      setNearbyMode(true);
      mapRef.current?.animateToRegion(newRegion, 800);

      // Fetch nearby stations using real location
      fetchStations({ loc: coords, activeFilter: 'all', activeRadius: 5000 });
    } catch (_) {
      fetchStations({ loc: null, activeFilter: 'all', activeRadius: 5000 });
    } finally {
      setLocating(false);
    }
  };

  const recenterLocation = async () => {
    if (userLocation) {
      const newRegion = { ...userLocation, latitudeDelta: LATITUDE_DELTA, longitudeDelta: LONGITUDE_DELTA };
      mapRef.current?.animateToRegion(newRegion, 500);
    } else {
      await initLocation();
    }
  };

  const fetchStations = useCallback(async ({
    loc         = userLocation,
    activeFilter = filter,
    activeRadius = radius,
    activeQuery  = query
  } = {}) => {
    setLoading(true);
    try {
      const params = {};

      // Always pass location when available → backend sorts by proximity
      if (loc?.latitude && loc?.longitude) {
        params.lat         = loc.latitude;
        params.lng         = loc.longitude;
        params.maxDistance = activeRadius;
      }

      if (activeQuery)            params.search    = activeQuery;
      if (activeFilter === 'ac')  params.type      = 'AC';
      if (activeFilter === 'dc')  params.type      = 'DC';
      if (activeFilter === 'available') params.available = 'true';

      const res = await api.get('/stations', { params });
      setStations(res.data.length ? res.data : DEMO_STATIONS);
    } catch (_) {
      setStations(DEMO_STATIONS);
    } finally {
      setLoading(false);
    }
  }, [userLocation, filter, radius, query]);

  const handleFilterChange = (value) => {
    setFilter(value);
    fetchStations({ activeFilter: value });
  };

  const handleRadiusChange = (value) => {
    setRadius(value);
    // Zoom map to show the selected radius
    if (userLocation) {
      const delta = (value / 111000) * 2.5; // rough deg per metre
      mapRef.current?.animateToRegion(
        { ...userLocation, latitudeDelta: delta, longitudeDelta: delta * (width / height) },
        400
      );
    }
    fetchStations({ activeRadius: value });
  };

  const handleMarkerPress = (station) => {
    setSelectedId(station._id);
    const coords = station.location.coordinates;
    mapRef.current?.animateToRegion(
      {
        latitude:      coords[1],
        longitude:     coords[0],
        latitudeDelta: 0.025,
        longitudeDelta: 0.025 * (width / height)
      },
      400
    );
  };

  // ── Marker ────────────────────────────────────────────────────────────────
  const renderMarker = (station) => {
    const coords = station.location?.coordinates;
    if (!coords || coords.length < 2) return null;
    const available  = station.availableChargers ?? 0;
    const color      = statusColor(available, station.totalChargers);
    const isSelected = selectedId === station._id;

    return (
      <Marker
        key={station._id}
        coordinate={{ latitude: coords[1], longitude: coords[0] }}
        onPress={() => handleMarkerPress(station)}
        tracksViewChanges={false}
      >
        <View style={styles.markerWrap}>
          <View style={[
            styles.markerBubble,
            { backgroundColor: color },
            isSelected && styles.markerBubbleSelected
          ]}>
            <Text style={styles.markerIcon}>⚡</Text>
          </View>
          <View style={[styles.markerPin, { borderTopColor: color }]} />
        </View>
      </Marker>
    );
  };

  // ── Station row ───────────────────────────────────────────────────────────
  const renderItem = ({ item }) => {
    const available  = item.availableChargers ?? 0;
    const color      = statusColor(available, item.totalChargers);
    const isSelected = selectedId === item._id;

    // Compute distance from user if location is known
    let distLabel = null;
    if (userLocation && item.location?.coordinates?.length === 2) {
      const km = haversineKm(
        userLocation.latitude,
        userLocation.longitude,
        item.location.coordinates[1],
        item.location.coordinates[0]
      );
      distLabel = fmtDistance(km);
    }

    return (
      <TouchableOpacity
        style={[styles.stationRow, isSelected && styles.stationRowSelected]}
        onPress={() => navigation.navigate('StationDetail', { stationId: item._id })}
        activeOpacity={0.75}
      >
        {/* Availability badge */}
        <View style={[styles.stationBadge, { borderColor: color }]}>
          <Text style={[styles.badgeText, { color }]}>{available}</Text>
        </View>

        <View style={styles.stationInfo}>
          <Text style={styles.stationName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.stationAddress} numberOfLines={1}>{item.address}</Text>

          <View style={styles.stationMeta}>
            <View style={[styles.metaDot, { backgroundColor: color }]} />
            <Text style={styles.metaText}>{available}/{item.totalChargers} available</Text>
            <Text style={styles.metaSep}>·</Text>
            <Text style={styles.metaText}>{item.city}</Text>
            {distLabel && (
              <>
                <Text style={styles.metaSep}>·</Text>
                <Text style={[styles.metaText, styles.distText]}>📍 {distLabel}</Text>
              </>
            )}
          </View>
        </View>

        <Text style={styles.rowChevron}>›</Text>
      </TouchableOpacity>
    );
  };

  // ── Filter chip ───────────────────────────────────────────────────────────
  const FilterChip = ({ label, value }) => (
    <TouchableOpacity
      style={[styles.filterChip, filter === value && styles.filterChipActive]}
      onPress={() => handleFilterChange(value)}
      activeOpacity={0.8}
    >
      <Text style={[styles.filterChipText, filter === value && styles.filterChipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  // ── Radius chip ───────────────────────────────────────────────────────────
  const RadiusChip = ({ label, value }) => (
    <TouchableOpacity
      style={[styles.radiusChip, radius === value && styles.radiusChipActive]}
      onPress={() => handleRadiusChange(value)}
      activeOpacity={0.8}
    >
      <Text style={[styles.radiusChipText, radius === value && styles.radiusChipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" translucent={false} />

      {/* ── MAP ── */}
      <View style={{ width, height: MAP_HEIGHT }}>
        <MapView
          ref={mapRef}
          style={{ width, height: MAP_HEIGHT }}
          initialRegion={region}
          showsUserLocation
          showsMyLocationButton={false}
          showsCompass={false}
          moveOnMarkerPress={false}
          loadingEnabled
          loadingIndicatorColor={Colors.primary}
          loadingBackgroundColor={Colors.background}
        >
          {/* Nearby radius circle */}
          {userLocation && nearbyMode && (
            <Circle
              center={userLocation}
              radius={radius}
              strokeColor={Colors.primary + '99'}
              fillColor={Colors.primary + '18'}
              strokeWidth={1.5}
            />
          )}

          {stations.map(renderMarker)}
        </MapView>

        {/* Locating banner */}
        {locating && (
          <View style={styles.locatingBanner}>
            <ActivityIndicator size="small" color={Colors.primary} style={{ marginRight: 6 }} />
            <Text style={styles.locatingText}>Getting your location…</Text>
          </View>
        )}

        {/* Loading spinner (station fetch) */}
        {loading && !locating && (
          <View style={styles.mapLoader}>
            <ActivityIndicator size="small" color={Colors.primary} />
          </View>
        )}

        {/* Re-center FAB */}
        <TouchableOpacity style={styles.locationFab} onPress={recenterLocation} activeOpacity={0.85}>
          <Text style={styles.locationFabIcon}>◎</Text>
        </TouchableOpacity>
      </View>

      {/* ── BOTTOM SHEET ── */}
      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />

        {/* Title */}
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Home</Text>
          <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.8}>
            <Text style={styles.settingsIcon}>⚙</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search stations (e.g. Indiranagar)..."
            placeholderTextColor={Colors.textLight}
            returnKeyType="search"
            onSubmitEditing={() => fetchStations({ activeQuery: query })}
          />
          <TouchableOpacity
            style={styles.searchBtn}
            onPress={() => fetchStations({ activeQuery: query })}
            activeOpacity={0.85}
          >
            <Text style={styles.searchBtnIcon}>🔍</Text>
          </TouchableOpacity>
        </View>

        {/* Type filters */}
        <View style={styles.filterRow}>
          <FilterChip label="All"       value="all"       />
          <FilterChip label="Available" value="available" />
          <FilterChip label="AC"        value="ac"        />
          <FilterChip label="DC Fast"   value="dc"        />
        </View>

        {/* Radius selector — only shown when location is available */}
        {nearbyMode && (
          <View style={styles.radiusRow}>
            <Text style={styles.radiusLabel}>📍 Nearby radius:</Text>
            {RADIUS_OPTIONS.map((opt) => (
              <RadiusChip key={opt.value} label={opt.label} value={opt.value} />
            ))}
          </View>
        )}

        {/* Nearby title */}
        <View style={styles.nearbyTitleRow}>
          <Text style={styles.nearbyTitle}>
            {nearbyMode ? 'Nearby Stations' : 'All Stations'}
          </Text>
          {stations.length > 0 && (
            <Text style={styles.stationCount}>{stations.length} found</Text>
          )}
        </View>

        <FlatList
          data={stations}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyIcon}>🔌</Text>
                <Text style={styles.emptyText}>No stations found nearby</Text>
                <Text style={styles.emptyHint}>Try increasing the radius</Text>
              </View>
            ) : null
          }
        />
      </View>
    </View>
  );
}
