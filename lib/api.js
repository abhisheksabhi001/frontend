const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// ── Generic fetcher ───────────────────────────────────────────────────────────
const apiFetch = async (endpoint, options = {}) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'API Error');
    return data;
};

// ── District APIs ─────────────────────────────────────────────────────────────
export const getAllDistricts = (search = '') =>
    apiFetch(`/districts${search ? `?search=${encodeURIComponent(search)}` : ''}`);

export const getDistrict = (id) => apiFetch(`/districts/${id}`);

export const createDistrict = (body) =>
    apiFetch('/districts', { method: 'POST', body: JSON.stringify(body) });

export const updateDistrict = (id, body) =>
    apiFetch(`/districts/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const deleteDistrict = (id) =>
    apiFetch(`/districts/${id}`, { method: 'DELETE' });

// ── Place APIs ────────────────────────────────────────────────────────────────
export const getAllPlaces = (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/places${qs ? `?${qs}` : ''}`);
};

export const getPlacesByDistrict = (districtId, category = '') =>
    apiFetch(`/places/district/${districtId}${category ? `?category=${category}` : ''}`);

export const getPlace = (id) => apiFetch(`/places/${id}`);

export const createPlace = (body) =>
    apiFetch('/places', { method: 'POST', body: JSON.stringify(body) });

export const updatePlace = (id, body) =>
    apiFetch(`/places/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const deletePlace = (id) =>
    apiFetch(`/places/${id}`, { method: 'DELETE' });

export const getCategoryStats = (districtId) =>
    apiFetch(`/places/categories/${districtId}`);

// ── Review APIs ───────────────────────────────────────────────────────────────
export const getReviews = (placeId) => apiFetch(`/reviews/${placeId}`);
export const addReview = (placeId, data) => apiFetch(`/reviews/${placeId}`, { method: 'POST', body: JSON.stringify(data) });

// Admin
export const getAdminStats = () => apiFetch('/admin/stats');
export const togglePlaceActive = (id) =>
    apiFetch(`/admin/places/${id}/toggle`, { method: 'PATCH' });
export const togglePlaceFeature = (id) =>
    apiFetch(`/admin/places/${id}/feature`, { method: 'PATCH' });
export const approveReview = (id, is_approved) => apiFetch(`/admin/reviews/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ is_approved }) });

// Auth
export const registerUser = (userData) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(userData) });
export const loginUser = (userData) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(userData) });
export const getMe = (token) => apiFetch('/auth/me', { headers: { Authorization: `Bearer ${token}` }});

export const uploadPlacePhoto = async (placeId, formData) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/places/${placeId}/photos`, {
        method: 'POST',
        body: formData,
        headers,
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'API Error');
    return data;
};

export const searchGoogleImages = (query, limit = 10) =>
    apiFetch(`/images/search?q=${encodeURIComponent(query)}&limit=${limit}`);
