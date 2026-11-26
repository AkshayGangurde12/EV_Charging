import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../theme/colors';

// Screens
import MapScreen from '../screens/MapScreen';
import StationDetailScreen from '../screens/StationDetailScreen';
import ChargerDetailScreen from '../screens/ChargerDetailScreen';
import QrScanScreen from '../screens/QrScanScreen';
import ChargingStatusScreen from '../screens/ChargingStatusScreen';
import WalletScreen from '../screens/WalletScreen';
import AddMoneyScreen from '../screens/AddMoneyScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Map" component={MapScreen} />
    <Stack.Screen name="StationDetail" component={StationDetailScreen} />
    <Stack.Screen name="ChargerDetail" component={ChargerDetailScreen} />
    <Stack.Screen name="QrScan" component={QrScanScreen} />
    <Stack.Screen name="ChargingStatus" component={ChargingStatusScreen} />
  </Stack.Navigator>
);

const WalletStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Wallet" component={WalletScreen} />
    <Stack.Screen name="AddMoney" component={AddMoneyScreen} />
    <Stack.Screen name="Transactions" component={TransactionsScreen} />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="Dashboard" component={DashboardScreen} />
  </Stack.Navigator>
);

const AppTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName = '';
        if (route.name === 'Home') iconName = 'map-pin';
        else if (route.name === 'Charging') iconName = 'charging';
        else if (route.name === 'Wallet') iconName = 'wallet';
        else if (route.name === 'Profile') iconName = 'account-circle';
        return (
          <View style={styles.tabIcon}>
            <Text style={[{ color: focused ? Colors.primary : color, fontSize: size, textAlign: 'center' }]}>
              {iconName === 'map-pin' ? '📍' : iconName === 'charging' ? '⚡' : iconName === 'wallet' ? '💳' : '👤'}
            </Text>
          </View>
        );
      },
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.textLight,
      tabBarStyle: { backgroundColor: '#fff', borderTopColor: Colors.border, borderTopWidth: 1 },
      tabBarLabelStyle: { fontSize: 12, fontWeight: '600' }
    })}
  >
    <Tab.Screen name="Home" component={HomeStack} options={{ title: 'Home', tabBarLabel: 'Stations' }} />
    <Tab.Screen name="Charging" component={QrScanScreen} options={{ title: 'Charge', tabBarLabel: 'Charge' }} />
    <Tab.Screen name="Wallet" component={WalletStack} options={{ title: 'Wallet', tabBarLabel: 'Wallet' }} />
    <Tab.Screen name="Profile" component={ProfileStack} options={{ title: 'Profile', tabBarLabel: 'Profile' }} />
  </Tab.Navigator>
);

export default function AppNavigator() {
  return (
    <NavigationContainer independent>
      <AppTabs />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tabIcon: {
    alignItems: 'center',
    marginBottom: 2
  }
});
