import { createClient, type User } from '@supabase/supabase-js'
import { createMiddleware } from 'hono/factory'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase environment variables are missing')
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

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

    const { data, error } = await supabase.auth.getUser(token)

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
