import { supabase } from '../lib/supabaseClient.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const DEMO_TOKEN_KEY = 'swiggy_sm_token';

export function getDemoToken() {
  return localStorage.getItem(DEMO_TOKEN_KEY) || '';
}

export function setDemoToken(token) {
  if (token) {
    localStorage.setItem(DEMO_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(DEMO_TOKEN_KEY);
  }
}

export async function getAccessToken() {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data?.session?.access_token) {
      return data.session.access_token;
    }
  }
  return getDemoToken();
}

export async function apiRequest(path, options = {}) {
  const token = options.token ?? (await getAccessToken());
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !options.skipAuthEvent) {
      window.dispatchEvent(new CustomEvent('swiggy:unauthorized'));
    }
    throw new Error(data.message || `API request failed (${response.status})`);
  }
  return data;
}
