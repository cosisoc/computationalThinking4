// The logged-in user, as the backend reports it from Supabase Auth.
export interface User {
  id: string
  name: string
  avatarUrl?: string
}
