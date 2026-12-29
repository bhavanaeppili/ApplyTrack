const API_BASE = import.meta.env.VITE_API_URL || '/api';

const TOKEN_STORAGE_KEY = 'queueless_auth_token';

export const getStoredToken = () => localStorage.getItem(TOKEN_STORAGE_KEY);
export const setStoredToken = (token) => {
  if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
  else localStorage.removeItem(TOKEN_STORAGE_KEY);
};

let onDemoModeDetected = null;
export const registerDemoModeListener = (cb) => {
  onDemoModeDetected = cb;
};

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (data && typeof data.demoMode === 'boolean' && onDemoModeDetected) {
    onDemoModeDetected(data.demoMode);
  }

  if (!response.ok) {
    const err = new Error(data?.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  // System
  health: () => request('/health'),

  // Auth
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Clinics (Public)
  getClinics: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const query = qs.toString();
    return request(`/clinics${query ? `?${query}` : ''}`);
  },
  getClinicById: (id) => request(`/clinics/${id}`),

  // Tokens (Patient)
  bookToken: (payload) =>
    request('/tokens', { method: 'POST', body: JSON.stringify(payload) }),
  getMyBookings: () => request('/tokens/my'),
  getTokenById: (id) => request(`/tokens/${id}`),
  cancelToken: (id) => request(`/tokens/${id}/cancel`, { method: 'PATCH' }),

  // Admin
  getAdminDashboard: () => request('/admin/dashboard'),
  getAdminQueue: () => request('/admin/queue'),
  callNextPatient: () => request('/admin/queue/call-next', { method: 'POST' }),
  updateTokenStatus: (tokenId, status) =>
    request(`/admin/queue/${tokenId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  togglePauseQueue: (paused, reason = '') =>
    request('/admin/queue/pause', {
      method: 'PATCH',
      body: JSON.stringify({ paused, reason }),
    }),
  updateClinicSettings: (payload) =>
    request('/admin/clinic', { method: 'PUT', body: JSON.stringify(payload) }),
  addService: (payload) =>
    request('/admin/services', { method: 'POST', body: JSON.stringify(payload) }),
  updateService: (serviceId, payload) =>
    request(`/admin/services/${serviceId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteService: (serviceId) =>
    request(`/admin/services/${serviceId}`, { method: 'DELETE' }),
  getAnalytics: () => request('/admin/analytics'),
};
