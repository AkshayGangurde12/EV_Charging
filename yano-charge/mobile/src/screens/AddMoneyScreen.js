import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import styles from './AddMoneyScreen.styles';

const QUICK_AMOUNTS = ['100', '500', '1000', '2000'];

export default function AddMoneyScreen({ navigation }) {
  const [amount, setAmount]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      Alert.alert('Enter amount', 'Please enter a valid amount to add.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/wallet/add-money', { amount: amt });
      Alert.alert('Success ✅', `₹${amt} added to your wallet.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (_) {
      // Offline demo — simulate success locally
      Alert.alert('Success ✅ (Demo)', `₹${amt} added to your wallet (simulated — backend offline).`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Add Money</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Amount (₹)</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          placeholder="Enter amount"
          keyboardType="numeric"
          placeholderTextColor={Colors.textLight}
        />
        <Text style={styles.hint}>Demo: instant credit, no real payment gateway</Text>
      </View>

      <View style={styles.quick}>
        {QUICK_AMOUNTS.map((v) => (
          <TouchableOpacity key={v} style={styles.quickChip} onPress={() => setAmount(v)}>
            <Text style={styles.quickChipText}>₹{v}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={handleAdd} disabled={loading}>
        <Text style={styles.buttonText}>
          {loading ? 'Adding…' : 'Add Money to Wallet'}
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}
