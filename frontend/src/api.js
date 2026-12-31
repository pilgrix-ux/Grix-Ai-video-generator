const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) {
    const message = typeof payload === 'object' && payload?.error ? payload.error : `Request failed (${response.status})`;
    throw new Error(message);
  }
  return payload;
}

export const api = {
  health: () => request('/api/health'),
  listGenerations: () => request('/api/generations'),
  createGeneration: (input) => request('/api/generations', { method: 'POST', body: JSON.stringify(input) }),
  getGeneration: (id) => request(`/api/generations/${encodeURIComponent(id)}`),
  retryGeneration: (id) => request(`/api/generations/${encodeURIComponent(id)}/retry`, { method: 'POST' }),
  deleteGeneration: (id) => request(`/api/generations/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  videoUrl: (id) => `${API_BASE}/api/generations/${encodeURIComponent(id)}/video`,
};
