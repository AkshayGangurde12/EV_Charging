import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert, Dimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import api from '../services/api';
import { Colors } from '../theme/colors';
import styles from './StationDetailScreen.styles';

const LATITUDE_DELTA = 0.008;
const LONGITUDE_DELTA = LATITUDE_DELTA * (Dimensions.get('window').width / 220);

// Inline demo data for when backend is unreachable and a demo-* ID is tapped
const DEMO_STATION_MAP = {
  'demo-1': {
    _id: 'demo-1', name: 'Yano Charge – Indiranagar', address: '100 Feet Road, Indiranagar',
    city: 'Bengaluru', totalChargers: 4, availableChargers: 3, amenities: ['Cafe', 'Restroom', 'Parking'],
    location: { type: 'Point', coordinates: [77.6403, 12.9719] },
    chargers: [
      { _id: 'd1c1', chargerId: 'YANO-01-01', type: 'DC', speedKw: 50, pricePerUnit: 18, connectorType: 'CCS2', status: 'available' },
      { _id: 'd1c2', chargerId: 'YANO-01-02', type: 'DC', speedKw: 50, pricePerUnit: 18, connectorType: 'CCS2', status: 'available' },
      { _id: 'd1c3', chargerId: 'YANO-01-03', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'available' },
      { _id: 'd1c4', chargerId: 'YANO-01-04', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied' },
    ],
  },
  'demo-2': {
    _id: 'demo-2', name: 'Yano Charge – Koramangala', address: '80 Feet Road, Koramangala 4th Block',
    city: 'Bengaluru', totalChargers: 4, availableChargers: 2, amenities: ['Restroom', 'Parking', 'EV Lounge'],
    location: { type: 'Point', coordinates: [77.6195, 12.9279] },
    chargers: [
      { _id: 'd2c1', chargerId: 'YANO-02-01', type: 'DC', speedKw: 50, pricePerUnit: 18, connectorType: 'CCS2', status: 'available' },
      { _id: 'd2c2', chargerId: 'YANO-02-02', type: 'DC', speedKw: 50, pricePerUnit: 18, connectorType: 'CCS2', status: 'available' },
      { _id: 'd2c3', chargerId: 'YANO-02-03', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied' },
      { _id: 'd2c4', chargerId: 'YANO-02-04', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied' },
    ],
  },
  'demo-3': {
    _id: 'demo-3', name: 'Yano Charge – Whitefield', address: 'Whitefield Main Road',
    city: 'Bengaluru', totalChargers: 4, availableChargers: 4, amenities: ['Cafe', 'Parking'],
    location: { type: 'Point', coordinates: [77.7498, 12.9698] },
    chargers: [
      { _id: 'd3c1', chargerId: 'YANO-03-01', type: 'DC', speedKw: 50, pricePerUnit: 18, connectorType: 'CCS2', status: 'available' },
      { _id: 'd3c2', chargerId: 'YANO-03-02', type: 'DC', speedKw: 50, pricePerUnit: 18, connectorType: 'CCS2', status: 'available' },
      { _id: 'd3c3', chargerId: 'YANO-03-03', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'available' },
      { _id: 'd3c4', chargerId: 'YANO-03-04', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'available' },
    ],
  },
  'demo-4': {
    _id: 'demo-4', name: 'Yano Charge – HSR Layout', address: 'Sector 7, HSR Layout',
    city: 'Bengaluru', totalChargers: 4, availableChargers: 0, amenities: ['Restroom', 'Parking'],
    location: { type: 'Point', coordinates: [77.6547, 12.9012] },
    chargers: [
      { _id: 'd4c1', chargerId: 'YANO-04-01', type: 'DC', speedKw: 50, pricePerUnit: 18, connectorType: 'CCS2', status: 'occupied' },
      { _id: 'd4c2', chargerId: 'YANO-04-02', type: 'DC', speedKw: 50, pricePerUnit: 18, connectorType: 'CCS2', status: 'occupied' },
      { _id: 'd4c3', chargerId: 'YANO-04-03', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied' },
      { _id: 'd4c4', chargerId: 'YANO-04-04', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied' },
    ],
  },
};

export default function StationDetailScreen({ route, navigation }) {
  const { stationId } = route.params || {};
  const [station, setStation] = useState(null);
  const [chargers, setChargers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStation();
  }, [stationId]);

  const fetchStation = async () => {
    setLoading(true);
    try {
      // Demo IDs (demo-1 … demo-4) are never valid MongoDB ObjectIds —
      // skip the API call and use the local fallback instead.
      if (stationId?.startsWith('demo-')) {
        const demo = DEMO_STATION_MAP[stationId];
        if (demo) {
          setStation(demo);
          setChargers(demo.chargers);
        }
        setLoading(false);
        return;
      }
      const res = await api.get(`/stations/${stationId}`);
      setStation(res.data);
      setChargers(res.data.chargers || []);
    } catch (err) {
      Alert.alert('Error', 'Unable to load station details');
    } finally {
      setLoading(false);
    }
  };

  const statusColor = (status) =>
    status === 'available' ? Colors.available : status === 'occupied' ? Colors.occupied : Colors.faulty;
  const statusLabel = (s) =>
    s === 'available' ? 'Available' : s === 'occupied' ? 'Occupied' : 'Faulty';

  const renderCharger = ({ item }) => (
    <TouchableOpacity
      style={styles.chargerRow}
      onPress={() => navigation.navigate('ChargerDetail', { chargerId: item._id })}
    >
      <View style={styles.chargerBadge}>
        <Text style={styles.badgeText}>{item.chargerId}</Text>
      </View>
      <View style={styles.chargerInfo}>
        <Text style={styles.chargerName}>{item.type} • {item.speedKw} kW</Text>
        <Text style={styles.chargerDetail}>{item.connectorType} • ₹{item.pricePerUnit}/unit</Text>
      </View>
      <View style={styles.statusWrap}>
        <View style={[styles.statusDot, { backgroundColor: statusColor(item.status) }]} />
        <Text style={styles.statusText}>{statusLabel(item.status)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator style={styles.centerLoader} size="large" color={Colors.primary} />;
  if (!station) return <View style={styles.empty}><Text style={styles.emptyText}>Station not found</Text></View>;

  const availableCount = chargers.filter((c) => c.status === 'available').length;
  const hasCoords = station.location?.coordinates?.length === 2;

  const ListHeader = (
    <>
      {/* Back + station info */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.stationName}>{station.name}</Text>
          <Text style={styles.stationAddress}>{station.address}, {station.city}</Text>
          <View style={styles.amenities}>
            {(station.amenities || []).map((a) => (
              <Text key={a} style={styles.chip}>{a}</Text>
            ))}
          </View>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{station.totalChargers}</Text>
          <Text style={styles.statLabel}>Total Chargers</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: availableCount > 0 ? Colors.available : Colors.occupied }]}>
            {availableCount}
          </Text>
          <Text style={styles.statLabel}>Available Now</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>24H</Text>
          <Text style={styles.statLabel}>Open</Text>
        </View>
      </View>

      {/* Map */}
      {hasCoords && (
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: station.location.coordinates[1],
              longitude: station.location.coordinates[0],
              latitudeDelta: LATITUDE_DELTA,
              longitudeDelta: LONGITUDE_DELTA
            }}
            scrollEnabled={false}
            zoomEnabled={false}
            pitchEnabled={false}
            rotateEnabled={false}
            liteMode={true}
          >
            <Marker
              coordinate={{
                latitude: station.location.coordinates[1],
                longitude: station.location.coordinates[0]
              }}
              title={station.name}
              description={station.address}
            />
          </MapView>
          <View style={styles.mapOverlay}>
            <Text style={styles.mapOverlayText}>📍 {station.address}, {station.city}</Text>
          </View>
        </View>
      )}

      {/* Chargers heading */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Chargers</Text>
      </View>
    </>
  );

  const ListFooter = (
    <View style={styles.note}>
      <Text style={styles.noteText}>
        Demo: charger status is simulated. Real hardware status comes via OCPP once integrated.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={chargers}
        renderItem={renderCharger}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No chargers found</Text>
          </View>
        }
      />
    </View>
  );
}
