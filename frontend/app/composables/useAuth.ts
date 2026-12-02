import type { User } from '~/types/user'

// Who is logged in. The login itself happens in the backend; the browser only carries its cookies,
// so every request here sends them along (credentials: 'include').
export function useAuth() {
  const apiBase = useRuntimeConfig().public.apiBase
  const api = $fetch.create({ baseURL: apiBase, credentials: 'include' })
  const user = useState<User | null>('user', () => null)

  // The login is a full page visit: backend → Google → backend → back to the overview.
  const loginUrl = `${apiBase}/auth/login`

  async function load() {
    try {
      user.value = await api<User>('/auth/me')
    }
    catch (error) {
      if ((error as { statusCode?: number }).statusCode !== 401) throw error
      user.value = null
    }
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' })
    user.value = null
  }

  return { user: readonly(user), loginUrl, load, logout }
}
