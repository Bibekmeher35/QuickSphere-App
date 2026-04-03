import axios from 'axios';
import { Platform } from 'react-native';

// ─── API URL Configuration ───────────────────────────────────────────────────
const PHYSICAL_DEVICE_URL = 'http://172.29.18.94:5001';

const getApiUrl = () => {
  if (__DEV__) {
    return PHYSICAL_DEVICE_URL;
  }
  return 'https://quicksphere-api.onrender.com';
};

const API_BASE_URL = getApiUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// ─── Request/Response Interceptors for Debugging ─────────────────────────────
api.interceptors.request.use(
  (req) => {
    console.log('🚀 API REQUEST:', req.method?.toUpperCase(), req.url);
    if (req.data) console.log('📤 Data:', req.data);
    return req;
  },
  (err) => {
    console.log('❌ REQUEST ERROR:', err.message);
    return Promise.reject(err);
  }
);

api.interceptors.response.use(
  (res) => {
    console.log('✅ API RESPONSE:', res.config.url, '→', res.status);
    return res;
  },
  (err) => {
    if (err.response) {
      console.log('❌ API ERROR:', err.response.status, err.response.data);
    } else if (err.request) {
      console.log('❌ NETWORK ERROR: No response received');
      console.log('Check: Same WiFi? Backend running? Correct IP?');
    } else {
      console.log('❌ ERROR:', err.message);
    }
    return Promise.reject(err);
  }
);

// ─── Test Backend Connection ─────────────────────────────────────────────────
export async function testBackendConnection() {
  try {
    console.log('🔍 Testing backend connection to:', API_BASE_URL);
    const res = await api.get('/api/health');
    console.log('✅ Backend connected:', res.data);
    return { success: true, data: res.data };
  } catch (err) {
    console.log('❌ Backend connection failed:', err.message);
    return { success: false, error: err.message };
  }
}

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

