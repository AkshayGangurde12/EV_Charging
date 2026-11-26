import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert, Dimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import api from '../services/api';
import { Colors } from '../theme/colors';
import styles from './StationDetailScreen.styles';

const LATITUDE_DELTA = 0.008;
const LONGITUDE_DELTA = LATITUDE_DELTA * (Dimensions.get('window').width / 220);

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
