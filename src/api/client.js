import { mock } from './mock'

// خليها false لما الـ Backend يشتغل
const USE_MOCK = true

export const getSession = () => {
  const session = JSON.parse(localStorage.getItem('session') || 'null')
  return session && new Date(session.expiresAt) > new Date() ? session : null
}

export async function api(path, { body, ...options } = {}) {
  if (USE_MOCK) return mock(path, { body, ...options })

  const token = getSession()?.accessToken
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  })

  if (res.status === 401 && token) {
    localStorage.removeItem('session')
    window.location.assign('/')
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`)
  return data
}