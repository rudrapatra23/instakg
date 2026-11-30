import { Hono } from 'hono'
import { eq, and } from 'drizzle-orm'
import { db } from '../db'
import { instagramAccounts, instagramConnections } from '../db/schema'
import { authMiddleware, type AuthEnv } from '../middleware/auth'
import { decryptToken } from '../services/token-encryption'

// ---------------------------------------------------------------------------
// Meta Graph API response shapes
// ---------------------------------------------------------------------------

/** Fields returned by GET /{ig-user-id}?fields=id,username,name,… */
interface MetaProfileResponse {
  id: string
  username?: string
  name?: string
  profile_picture_url?: string
  followers_count?: number
  follows_count?: number
  media_count?: number
}

/** A single media object from the /{ig-user-id}/media edge */
interface MetaMediaItem {
  id: string
  caption?: string
  media_type?: string
  media_url?: string
  thumbnail_url?: string
  permalink?: string
  timestamp?: string
}

/** Paging cursor object returned alongside paginated results */
interface MetaPaging {
  cursors?: { before?: string; after?: string }
  next?: string
  previous?: string
}

/** Error object Meta may return in a non-2xx (or 2xx error) body */
interface MetaErrorBody {
  error?: { message?: string; type?: string; code?: number }
}

/** Response from GET /{ig-user-id}/media */
interface MetaMediaResponse extends MetaErrorBody {
  data?: MetaMediaItem[]
  paging?: MetaPaging
}

// ---------------------------------------------------------------------------
// Type-safe JSON parser for Meta API fetch calls
// ---------------------------------------------------------------------------

/** Parse a fetch Response body and narrow it to T.
 *  Throws if the response body cannot be parsed as JSON.
 *  T must be a plain object type; the caller is responsible for
 *  only passing a T that accurately reflects the expected shape. */
async function parseMetaJson<T extends object>(res: Response): Promise<T> {
  // `Response.json()` returns `unknown` in strict TS — cast via a
  // Record<string, unknown> structural narrowing rather than `as any`.
  const raw: unknown = await res.json()
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new TypeError('Unexpected Meta API response shape')
  }
  return raw as T
}

const instagram = new Hono<AuthEnv>()

// Protect every route in this router
instagram.use('*', authMiddleware)

// Get Instagram accounts belonging to the logged-in user
instagram.get('/', async (c) => {
  const user = c.get('user')

  const accounts = await db
    .select({
      id: instagramAccounts.id,
      connectionId: instagramAccounts.connectionId,
      instagramUserId: instagramAccounts.instagramUserId,
      username: instagramAccounts.username,
      tokenStatus: instagramAccounts.tokenStatus,
      connectedAt: instagramAccounts.connectedAt,
    })
    .from(instagramAccounts)
    .where(eq(instagramAccounts.userId, user.id))

  // Fetch real profile photo and metrics from Meta Graph API
  const enrichedAccounts = await Promise.all(
    accounts.map(async (acc) => {
      let profile_picture_url: string | null = null
      let displayName: string | null = null
      let followers_count: number | null = null
      let follows_count: number | null = null
      let media_count: number | null = null

      try {
        if (acc.connectionId) {
          const [conn] = await db
            .select({
              encryptedAccessToken: instagramConnections.encryptedAccessToken,
            })
            .from(instagramConnections)
            .where(eq(instagramConnections.id, acc.connectionId))
            .limit(1)

          if (conn?.encryptedAccessToken) {
            const token = decryptToken(conn.encryptedAccessToken)
            const metaUrl = new URL(
              `https://graph.facebook.com/v21.0/${acc.instagramUserId}`,
            )
            metaUrl.searchParams.set(
              'fields',
              'id,username,name,profile_picture_url,followers_count,follows_count,media_count',
            )
            metaUrl.searchParams.set('access_token', token)

            const res = await fetch(metaUrl)
            if (res.ok) {
              const metaData = await parseMetaJson<MetaProfileResponse>(res)
              profile_picture_url = metaData.profile_picture_url ?? null
              displayName = metaData.name ?? null
              followers_count = metaData.followers_count ?? null
              follows_count = metaData.follows_count ?? null
              media_count = metaData.media_count ?? null
            }
          }
        }
      } catch (err) {
        console.warn(
          `Failed to fetch Meta profile photo for ${acc.username}:`,
          err,
        )
      }

      return {
        id: acc.id,
        instagramUserId: acc.instagramUserId,
        username: acc.username,
        tokenStatus: acc.tokenStatus,
        connectedAt: acc.connectedAt,
        profile_picture_url,
        displayName,
        followers_count,
        follows_count,
        media_count,
      }
    }),
  )

  return c.json({
    accounts: enrichedAccounts,
  })
})


// Get Instagram posts and reels for a connected account
instagram.get('/:id/media', async (c) => {
  const user = c.get('user')
  const accountId = c.req.param('id')
  const after = c.req.query('after')

  // 1. Find the account and verify ownership
  const [account] = await db
    .select({
      id: instagramAccounts.id,
      instagramUserId: instagramAccounts.instagramUserId,
      connectionId: instagramAccounts.connectionId,
    })
    .from(instagramAccounts)
    .where(
      and(
        eq(instagramAccounts.id, accountId),
        eq(instagramAccounts.userId, user.id)
      )
    )
    .limit(1)

  if (!account) {
    return c.json({ error: 'Instagram account not found' }, 404)
  }

  if (!account.connectionId) {
    return c.json({ error: 'Instagram connection not found' }, 404)
  }

  // 2. Retrieve the encrypted access token
  const [connection] = await db
    .select({
      encryptedAccessToken: instagramConnections.encryptedAccessToken,
    })
    .from(instagramConnections)
    .where(eq(instagramConnections.id, account.connectionId))
    .limit(1)

  if (!connection?.encryptedAccessToken) {
    return c.json({ error: 'Access token not found' }, 401)
  }

  try {
    // 3. Decrypt the token
    const token = decryptToken(connection.encryptedAccessToken)

    // 4. Build the Meta API request
    const metaUrl = new URL(
      `https://graph.facebook.com/v21.0/${account.instagramUserId}/media`
    )

    metaUrl.searchParams.set(
      'fields',
      'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp'
    )
    metaUrl.searchParams.set('limit', '20')
    metaUrl.searchParams.set('access_token', token)

    if (after) {
      metaUrl.searchParams.set('after', after)
    }

    // 5. Request media from Meta
    const response = await fetch(metaUrl)
    const data = await parseMetaJson<MetaMediaResponse>(response)

    if (!response.ok) {
      console.error('Meta media API error:', data)
      return c.json(
        { error: data.error?.message ?? 'Failed to fetch Instagram media' },
        response.status as 400
      )
    }

    return c.json({
      media: data.data ?? [],
      paging: data.paging ?? null,
    })
  } catch (error) {
    console.error('Instagram media fetch error:', error)
    return c.json({ error: 'Failed to fetch Instagram media' }, 500)
  }
})

// Disconnect an Instagram account
instagram.delete('/:id', async (c) => {
  const user = c.get('user')
  const accountId = c.req.param('id')

  const [deleted] = await db
    .delete(instagramAccounts)
    .where(
      and(
        eq(instagramAccounts.id, accountId),
        eq(instagramAccounts.userId, user.id)
      )
    )
    .returning()

  if (!deleted) {
    return c.json({ error: 'Account not found or unauthorized' }, 404)
  }

  return c.json({
    success: true,
    message: 'Instagram account disconnected successfully',
  })
})

export default instagram
