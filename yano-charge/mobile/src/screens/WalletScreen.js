import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import api from '../services/api';
import { Colors } from '../theme/colors';
import { STATIC_WALLET_BALANCE, STATIC_TRANSACTIONS } from '../data/staticData';
import styles from './WalletScreen.styles';

export default function WalletScreen({ navigation }) {
  const [balance, setBalance]           = useState(STATIC_WALLET_BALANCE);
  const [transactions, setTransactions] = useState(STATIC_TRANSACTIONS);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [balRes, txRes] = await Promise.all([
        api.get('/wallet/balance'),
        api.get('/wallet/transactions'),
      ]);
      setBalance(balRes.data.balance ?? STATIC_WALLET_BALANCE);
      setTransactions(txRes.data.length ? txRes.data : STATIC_TRANSACTIONS);
    } catch (_) {
      // Backend unreachable — static data already set as default state
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wallet</Text>
        <Text style={styles.headerSub}>Yano Charge Wallet</Text>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.centerLoader} size="large" color={Colors.primary} />
      ) : (
        <>
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <Text style={styles.balanceValue}>₹{balance}</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddMoney')}>
              <Text style={styles.addButtonText}>+ Add Money</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <TouchableOpacity style={styles.sectionRow} onPress={() => navigation.navigate('Transactions')}>
              <Text style={styles.sectionTitle}>Transaction History</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={transactions.slice(0, 5)}
            renderItem={({ item }) => (
              <View style={styles.txRow}>
                <View style={styles.txIconWrap}>
                  <Text style={styles.txIcon}>{item.type === 'credit' ? '↑' : '↓'}</Text>
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txTitle}>{item.description}</Text>
                  <Text style={styles.txTime}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
                <Text style={[styles.txAmount, item.type === 'credit' ? styles.txCredit : styles.txDebit]}>
                  {item.type === 'credit' ? '+' : '−'}₹{item.amount}
                </Text>
              </View>
            )}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No transactions yet</Text>
              </View>
            }
          />
        </>
      )}
    </View>
  );
}
