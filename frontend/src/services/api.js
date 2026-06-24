const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getConfig: () => request('/config'),

  createSession: (userProfile) =>
    request('/chat/sessions', { method: 'POST', body: JSON.stringify({ userProfile }) }),

  getSession: (sessionId) => request(`/chat/sessions/${sessionId}`),

  sendMessage: (sessionId, message, userProfile) =>
    request('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ sessionId, message, userProfile }),
    }),

  streamMessage: async (sessionId, message, userProfile, onEvent) => {
    const res = await fetch(`${API_BASE}/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, message, userProfile }),
    });

    if (!res.ok) throw new Error('Stream request failed');

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') return;
          try {
            onEvent(JSON.parse(data));
          } catch {
            /* skip malformed */
          }
        }
      }
    }
  },

  getSlots: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/appointments/slots${qs ? `?${qs}` : ''}`);
  },

  bookAppointment: (data) =>
    request('/appointments/book', { method: 'POST', body: JSON.stringify(data) }),

  getRecommendations: (userProfile) =>
    request('/recommendations/courses', {
      method: 'POST',
      body: JSON.stringify({ userProfile }),
    }),

  searchKnowledge: (q) => request(`/knowledge/search?q=${encodeURIComponent(q)}`),

  getDashboard: () => request('/analytics/dashboard'),
};
