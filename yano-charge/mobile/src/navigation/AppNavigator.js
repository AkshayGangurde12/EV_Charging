import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { ChargingProvider } from '../context/ChargingContext';

// ── Screens ──────────────────────────────────────────────────────────────────
import MapScreen             from '../screens/MapScreen';
import StationDetailScreen   from '../screens/StationDetailScreen';
import ChargerDetailScreen   from '../screens/ChargerDetailScreen';
import QrScanScreen          from '../screens/QrScanScreen';
import ChargingStatusScreen  from '../screens/ChargingStatusScreen';   // legacy (kept)
import WalletScreen          from '../screens/WalletScreen';
import AddMoneyScreen        from '../screens/AddMoneyScreen';
import TransactionsScreen    from '../screens/TransactionsScreen';
import DashboardScreen       from '../screens/DashboardScreen';
import ProfileScreen         from '../screens/ProfileScreen';

// ── New charging screens ──────────────────────────────────────────────────────
import StartChargingScreen   from '../screens/StartChargingScreen';
import LiveChargingScreen    from '../screens/LiveChargingScreen';
import ChargingCompleteScreen from '../screens/ChargingCompleteScreen';
import ChargingHistoryScreen from '../screens/ChargingHistoryScreen';
import CompletionScreen      from '../screens/CompletionScreen';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

// ── Stacks ────────────────────────────────────────────────────────────────────

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Map"            component={MapScreen} />
    <Stack.Screen name="StationDetail"  component={StationDetailScreen} />
    <Stack.Screen name="ChargerDetail"  component={ChargerDetailScreen} />
    <Stack.Screen name="QrScan"         component={QrScanScreen} />
    <Stack.Screen name="ChargingStatus" component={ChargingStatusScreen} />
    {/* New flow — reachable from ChargerDetail */}
    <Stack.Screen name="StartCharging"      component={StartChargingScreen} />
    <Stack.Screen name="LiveCharging"       component={LiveChargingScreen} />
    <Stack.Screen name="ChargingComplete"   component={ChargingCompleteScreen} />
  </Stack.Navigator>
);

/** Charging tab: QR scan entry → charging flow → history */
const ChargingStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="QrScanEntry"        component={QrScanScreen} />
    <Stack.Screen name="ChargerDetail"      component={ChargerDetailScreen} />
    <Stack.Screen name="StartCharging"      component={StartChargingScreen} />
    <Stack.Screen name="LiveCharging"       component={LiveChargingScreen} />
    <Stack.Screen name="ChargingComplete"   component={ChargingCompleteScreen} />
    <Stack.Screen name="ChargingHistory"    component={ChargingHistoryScreen} />
  </Stack.Navigator>
);

const WalletStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Wallet"       component={WalletScreen} />
    <Stack.Screen name="AddMoney"     component={AddMoneyScreen} />
    <Stack.Screen name="Transactions" component={TransactionsScreen} />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Profile"   component={ProfileScreen} />
    <Stack.Screen name="Dashboard" component={DashboardScreen} />
    <Stack.Screen name="ChargingHistory" component={ChargingHistoryScreen} />
  </Stack.Navigator>
);

/** Completion tab — 5th tab, standalone or tied to live session */
const CompletionStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Completion" component={CompletionScreen} />
  </Stack.Navigator>
);

// ── Tab icons ─────────────────────────────────────────────────────────────────
const TAB_ICONS = {
  HomeTab      : '📍',
  ChargingTab  : '⚡',
  WalletTab    : '💳',
  ProfileTab   : '👤',
  CompletionTab: '🔋',
};

// ── Root tabs ─────────────────────────────────────────────────────────────────
const AppTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => (
        <View style={styles.tabIcon}>
          <Text style={{ color: focused ? Colors.primary : color, fontSize: size }}>
            {TAB_ICONS[route.name] ?? '●'}
          </Text>
        </View>
      ),
      tabBarActiveTintColor  : Colors.primary,
      tabBarInactiveTintColor: Colors.textLight,
      tabBarStyle            : { backgroundColor: '#fff', borderTopColor: Colors.border, borderTopWidth: 1 },
      tabBarLabelStyle       : { fontSize: 12, fontWeight: '600' },
    })}
  >
    <Tab.Screen name="HomeTab"      component={HomeStack}       options={{ tabBarLabel: 'Stations'   }} />
    <Tab.Screen name="ChargingTab"  component={ChargingStack}   options={{ tabBarLabel: 'Charge'     }} />
    <Tab.Screen name="WalletTab"    component={WalletStack}     options={{ tabBarLabel: 'Wallet'     }} />
    <Tab.Screen name="ProfileTab"   component={ProfileStack}    options={{ tabBarLabel: 'Profile'    }} />
    <Tab.Screen name="CompletionTab" component={CompletionStack} options={{ tabBarLabel: 'Progress'  }} />
  </Tab.Navigator>
);

// ── Root navigator (wraps everything in ChargingProvider) ─────────────────────
export default function AppNavigator() {
  return (
    <ChargingProvider>
      <NavigationContainer independent>
        <AppTabs />
      </NavigationContainer>
    </ChargingProvider>
  );
}

const styles = StyleSheet.create({
  tabIcon: { alignItems: 'center', marginBottom: 2 },
});
