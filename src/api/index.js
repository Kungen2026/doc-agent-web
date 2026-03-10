const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || res.statusText)
  }
  return res.json()
}

export const api = {
  health: () => request('/health'),

  chat: (session_id, message) =>
    request('/chat', {
      method: 'POST',
      body: JSON.stringify({ session_id, message })
    }),

  ingest: (directory) =>
    request('/ingest', {
      method: 'POST',
      body: JSON.stringify({ directory })
    }),

  uploadFiles: (files) => {
    const form = new FormData()
    files.forEach(f => form.append('files', f))
    return request('/ingest/upload', {
      method: 'POST',
      headers: {},
      body: form
    })
  },

  listDocuments: () => request('/documents'),

  deleteDocument: (source) =>
    request(`/documents/${encodeURIComponent(source)}`, { method: 'DELETE' })
}
