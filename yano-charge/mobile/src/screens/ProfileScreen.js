import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import styles from './ProfileScreen.styles';

export default function ProfileScreen({ navigation }) {
  const [balance, setBalance] = useState(0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>YC</Text>
        </View>
        <Text style={styles.name}>Demo User</Text>
        <Text style={styles.email}>demo@yanocharge.app</Text>
        <Text style={styles.phone}>9999999999</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.walletRow}>
          <Text style={styles.walletLabel}>Wallet Balance</Text>
          <Text style={styles.walletValue}>₹{balance}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate('Dashboard')}>
          <Text style={styles.menuText}>Dashboard & Sessions</Text>
          <Text style={styles.menuChevron}>›</Text>
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.menuRow}>
          <Text style={styles.menuText}>Settings</Text>
          <Text style={styles.menuChevron}>›</Text>
        </TouchableOpacity>
        <View style={styles.divider} />
        <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate('Settings')}>
          <Text style={styles.menuText}>Settings</Text>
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
