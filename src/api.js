async function request(path = '', options = {}) {
  const res = await fetch(`/api/notes${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed (${res.status})`)
  }
  return res.status === 204 ? null : res.json()
}

export const getNotes = () => request()
export const createNote = (note) => request('', { method: 'POST', body: JSON.stringify(note) })
export const updateNote = (id, note) => request(`/${id}`, { method: 'PUT', body: JSON.stringify(note) })
export const deleteNote = (id) => request(`/${id}`, { method: 'DELETE' })
