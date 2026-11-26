import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import styles from './TransactionsScreen.styles';

export default function TransactionsScreen({ navigation }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/wallet/transactions');
      setTransactions(res.data);
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Transaction History</Text>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.centerLoader} size="large" color={Colors.primary} />
      ) : (
        <FlatList
          data={transactions}
          renderItem={({ item }) => (
            <View style={styles.txRow}>
              <View style={[styles.txIconWrap, item.type === 'credit' ? styles.txIconCredit : styles.txIconDebit]}>
                <Text style={styles.txIcon}>{item.type === 'credit' ? '+' : '−'}</Text>
              </View>
              <View style={styles.txInfo}>
                <Text style={styles.txTitle}>{item.description}</Text>
                <Text style={styles.txSub}>{item.reference || ''}</Text>
                <Text style={styles.txTime}>{new Date(item.createdAt).toLocaleString()}</Text>
              </View>
              <Text style={[styles.txAmount, item.type === 'credit' ? styles.txCredit : styles.txDebit]}>
                {item.type === 'credit' ? '+' : '−'}₹{item.amount}
              </Text>
            </View>
          )}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}
