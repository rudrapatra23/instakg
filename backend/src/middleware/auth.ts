import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import { createMiddleware } from 'hono/factory'

let supabase: SupabaseClient | undefined

function getSupabase(): SupabaseClient {
  if (supabase) return supabase

  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase environment variables are missing')
  }

  supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return supabase
}

export type AuthEnv = {
  Variables: {
    user: User
  }
}

export const authMiddleware = createMiddleware<AuthEnv>(
  async (c, next) => {
    const authHeader = c.req.header('Authorization')

    if (!authHeader?.startsWith('Bearer ')) {
      return c.json(
        { error: 'Missing or invalid authorization header' },
        401,
      )
    }

    const token = authHeader.slice(7)

    const { data, error } = await getSupabase().auth.getUser(token)

    if (error || !data.user) {
      return c.json(
        { error: 'Invalid or expired access token' },
        401,
      )
    }

    c.set('user', data.user)

    await next()
  },
)
