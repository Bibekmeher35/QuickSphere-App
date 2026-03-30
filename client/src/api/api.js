import axios from 'axios';
import { Platform } from 'react-native';

// For physical device: use your computer's IP address
// For Android emulator: use 10.0.2.2
// For iOS simulator: use localhost
const API_BASE_URL = 'http://10.168.65.110:5001';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

