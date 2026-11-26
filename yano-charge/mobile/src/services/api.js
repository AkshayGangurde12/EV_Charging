import axios from 'axios';
import { Platform } from 'react-native';

// Backend base URL. For Android emulator use 10.0.2.2, for physical device use your PC's LAN IP.
const API_BASE_URL =
  Platform.OS === 'android' ? 'http://10.135.112.216:5000/api' : 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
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
        console.log('[API] No response received (network error):', error.config?.url);
      } else {
        console.log('[API] Error:', error?.message);
      }
      return Promise.reject(error);
    }
  );
}

export default api;
export { API_BASE_URL };
