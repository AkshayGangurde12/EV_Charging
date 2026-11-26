import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import styles from './AddMoneyScreen.styles';

export default function AddMoneyScreen({ navigation }) {
  const [amount, setAmount] = useState('');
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
      Alert.alert('Success', '₹' + amt + ' added to your wallet (demo).');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Failed', err.response?.data?.message || 'Unable to add money');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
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
          placeholder="100"
          keyboardType="numeric"
        />
        <Text style={styles.hint}>Demo: instant credit, no real payment gateway</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleAdd} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Adding…' : 'Add Money to Wallet'}</Text>
      </TouchableOpacity>

      <View style={styles.quick}>
        {['100', '500', '1000', '2000'].map((v) => (
          <TouchableOpacity key={v} style={styles.quickChip} onPress={() => setAmount(v)}>
            <Text style={styles.quickChipText}>₹{v}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </KeyboardAvoidingView>
  );
}
