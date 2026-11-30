import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Resolve the backend base URL dynamically.
 *
 * In Expo Go the Metro bundler address (debuggerHost) already contains the
 * machine's LAN IP — we reuse that IP for the backend instead of hard-coding
 * it. This means you never need to update this file when your IP changes.
 *
 * Fallback order:
 *   1. Android emulator  → 10.0.2.2  (loopback alias)
 *   2. Expo Go physical  → same LAN IP as Metro (from debuggerHost)
 *   3. iOS simulator     → localhost
 */
const getBaseURL = () => {
  // Android emulator always uses this alias for the host machine
  if (Platform.OS === 'android') {
    // Check if running in an emulator (no real network, loopback alias works)
    // expo-constants exposes the Metro host via expoConfig or manifest2
    const debuggerHost =
      Constants.expoConfig?.hostUri ||          // SDK 46+
      Constants.manifest2?.extra?.expoGo?.debuggerHost || // SDK 46 fallback
      Constants.manifest?.debuggerHost;         // older SDKs

    if (debuggerHost) {
      // debuggerHost looks like "10.199.41.216:8081" — extract just the IP
      const ip = debuggerHost.split(':')[0];
      if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
        return `http://${ip}:5000/api`;
      }
    }
    // Emulator fallback
    return 'http://10.0.2.2:5000/api';
  }

  // iOS simulator
  return 'http://localhost:5000/api';
};

const API_BASE_URL = getBaseURL();

if (__DEV__) {
  console.log('[API] Base URL:', API_BASE_URL);
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Log response status in development
if (__DEV__) {
  api.interceptors.response.use(
    (response) => {
      console.log('[API] Response:', response.status, response.config?.url);
      return response;
    },
    (error) => {
      if (error?.response) {
        console.log('[API] Error response:', error.response.status, error.config?.url);
      } else if (error?.request) {
        console.log('[API] No response (network error):', error.config?.url);
      } else {
        console.log('[API] Error:', error?.message);
      }
      return Promise.reject(error);
    }
  );
}

export default api;
export { API_BASE_URL };
