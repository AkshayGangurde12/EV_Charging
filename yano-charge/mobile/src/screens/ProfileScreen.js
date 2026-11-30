import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Colors } from '../theme/colors';
import { STATIC_USER } from '../data/staticData';
import styles from './ProfileScreen.styles';

export default function ProfileScreen({ navigation }) {
  const user = STATIC_USER;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.initials}</Text>
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.phone}>{user.phone}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.walletRow}>
          <Text style={styles.walletLabel}>Wallet Balance</Text>
          <Text style={styles.walletValue}>₹{user.walletBalance}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate('Dashboard')}>
          <Text style={styles.menuText}>📊 Dashboard & Sessions</Text>
          <Text style={styles.menuChevron}>›</Text>
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate('ChargingHistory')}>
          <Text style={styles.menuText}>⚡ Charging History</Text>
          <Text style={styles.menuChevron}>›</Text>
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate('Wallet')}>
          <Text style={styles.menuText}>💳 Wallet & Transactions</Text>
          <Text style={styles.menuChevron}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Yano Charge — Demo v1.0</Text>
        <Text style={styles.footerText}>Charging sessions & wallet are simulated</Text>
      </View>
    </View>
  );
}
