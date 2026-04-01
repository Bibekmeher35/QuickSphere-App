import axios from 'axios';

const API_BASE = 'https://quicksphere-api.onrender.com';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
});

const TOKEN_KEY = 'qs_admin_token';

// Always attach the latest token (avoids missing Authorization on some requests).
api.interceptors.request.use((config) => {
  const t = localStorage.getItem(TOKEN_KEY);
  if (t) {
    config.headers.Authorization = `Bearer ${t}`;
  } else {
    delete config.headers.Authorization;
  }
  return config;
});

export function setToken(t) {
  if (t) {
    localStorage.setItem(TOKEN_KEY, t);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function loadStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}
