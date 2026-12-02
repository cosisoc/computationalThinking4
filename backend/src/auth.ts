import { createServerClient } from '@supabase/ssr'
import type { Context } from 'hono'
import { Hono } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'
import { upsertProfile } from './storage.js'

const BACKEND = 'http://localhost:3001'
const FRONTEND = 'http://localhost:3000'

// Login with Google via Supabase Auth. Only the backend sees the tokens:
// they live in httpOnly cookies, so the frontend cannot read them and never talks to Supabase.
export const auth = new Hono()

// One client per request, because it reads and writes the cookies of this request.
// It uses the publishable key, so the secret-key client in storage.ts never holds a user session.
function supabaseFor(c: Context) {
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => Object.entries(getCookie(c)).map(([name, value]) => ({ name, value })),
      setAll: (cookies) => {
        for (const { name, value, options } of cookies) {
          setCookie(c, name, value, { ...options, httpOnly: true, sameSite: 'Lax', path: '/' })
        }
      },
    },
  })
}

// Sends the browser to Google. Supabase stores the PKCE code verifier in a cookie for the callback.
auth.get('/login', async (c) => {
  const { data, error } = await supabaseFor(c).auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${BACKEND}/auth/callback` },
  })
  if (error) return c.json({ error: error.message }, 500)
  return c.redirect(data.url)
})

// Google sends the browser back here with a code, which is exchanged for the session cookies.
auth.get('/callback', async (c) => {
  const code = c.req.query('code')
  if (!code) return c.json({ error: 'Missing code' }, 400)
  const { data, error } = await supabaseFor(c).auth.exchangeCodeForSession(code)
  if (error) return c.json({ error: error.message }, 401)
  // Save the profile (new or updated), so others can find this user by email.
  const { id, email = '', user_metadata: meta } = data.user
  await upsertProfile({ id, email, name: meta.full_name ?? email, avatarUrl: meta.avatar_url })
  return c.redirect(`${FRONTEND}/`)
})

// The user from the cookies, or null when nobody is logged in.
export async function currentUser(c: Context) {
  const { data: { user } } = await supabaseFor(c).auth.getUser()
  return user
}

// Who is logged in. An expired access token is refreshed on the way and the cookies are updated.
auth.get('/me', async (c) => {
  const user = await currentUser(c)
  if (!user) return c.json({ error: 'Not logged in' }, 401)
  return c.json({ id: user.id, name: user.user_metadata.full_name, avatarUrl: user.user_metadata.avatar_url })
})

auth.post('/logout', async (c) => {
  await supabaseFor(c).auth.signOut()
  return c.body(null, 204)
})
