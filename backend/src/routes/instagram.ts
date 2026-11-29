import { Hono } from 'hono'
import { eq, and } from 'drizzle-orm'

import { db } from '../db'
import { instagramAccounts, instagramConnections } from '../db/schema'
import { authMiddleware, type AuthEnv } from '../middleware/auth'
import { decryptToken } from '../services/token-encryption'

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
              const metaData = await res.json()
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
