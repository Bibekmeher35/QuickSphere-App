import axios from 'axios';

// ─── API URL Configuration ───────────────────────────────────────────────────
//
// For PHYSICAL devices, use your Mac's LAN IP — "localhost" on a phone
// refers to the phone itself, not your Mac.
//
// Your Mac's current LAN IP: 10.18.189.110
// (Re-run `ipconfig getifaddr en0` if you switch networks)
//
const API_BASE_URL = __DEV__
  ? 'http://10.18.189.110:5001'       // Physical device / dev
  : 'https://your-production-server.com'; // Production

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}
