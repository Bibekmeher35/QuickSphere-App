import axios from 'axios';

// ─── API URL Configuration ───────────────────────────────────────────────────
// Using deployed Render backend
const API_BASE_URL = 'https://quicksphere-api.onrender.com';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}
