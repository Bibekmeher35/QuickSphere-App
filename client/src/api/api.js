import axios from 'axios';
import { Platform } from 'react-native';

// ─── API URL Configuration ───────────────────────────────────────────────────
//
// For PHYSICAL devices (iOS & Android), the server must be reachable via your
// Mac's local network IP — "localhost" on a phone refers to the phone itself.
//
// Your Mac's current LAN IP: 10.18.189.110
// (Re-run `ipconfig getifaddr en0` if you switch networks)
//
// Options:
//   Physical device  → http://10.18.189.110:5001   (default below)
//   Android emulator → http://10.0.2.2:5001
//   iOS simulator    → http://localhost:5001
//
const PHYSICAL_DEVICE_URL = 'http://10.18.189.110:5001';

const getApiUrl = () => {
  if (__DEV__) {
    // Change this line when switching between emulator / physical device:
    return PHYSICAL_DEVICE_URL;

    // Uncomment for Android emulator:
    // if (Platform.OS === 'android') return 'http://10.0.2.2:5001';
    // return 'http://localhost:5001'; // iOS simulator
  }
  // Production: replace with your deployed server URL
  return 'https://your-production-server.com';
};

const API_BASE_URL = getApiUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

