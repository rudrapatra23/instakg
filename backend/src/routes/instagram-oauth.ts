import { Hono } from "hono";
import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";

import { db } from "../db";
import {
  instagramAccounts,
  instagramConnections,
  instagramOauthStates,
} from "../db/schema";

import {
  buildInstagramLoginUrl,
  exchangeInstagramCode,
  getInstagramClientBusiness,
  getAssignedInstagramAccounts,
} from "../services/instagram-oauth";

import { encryptToken } from "../services/token-encryption";
import {
  authMiddleware,
  type AuthEnv,
} from "../middleware/auth";

const instagramOauth = new Hono<AuthEnv>();

const GRANTED_SCOPES = [
  "instagram_basic",
  "instagram_manage_comments",
  "instagram_manage_messages",
];

// Start OAuth. This route requires a logged-in Chatty user.
instagramOauth.get("/connect", authMiddleware, async (c) => {
  const user = c.get("user");

  const state = randomBytes(32).toString("hex");

  const stateHash = createHash("sha256")
    .update(state)
    .digest("hex");

  await db.insert(instagramOauthStates).values({
    userId: user.id,
    stateHash,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  const loginUrl = buildInstagramLoginUrl(state);

  const accept = c.req.header("accept") || c.req.header("Accept") || "";
  // If requested via JSON API (e.g. Axios), return the login URL so the frontend can navigate
  if (
    accept.includes("application/json") ||
    c.req.query("format") === "json" ||
    c.req.query("json") === "true"
  ) {
    return c.json({ url: loginUrl });
  }

  return c.redirect(loginUrl);
});

// Meta redirects here. This route is public because Meta
// does not send our Supabase Bearer token.
instagramOauth.get("/callback", async (c) => {
  const code = c.req.query("code");
  const state = c.req.query("state");
  const metaError = c.req.query("error");

  if (metaError) {
    return c.json(
      { error: "Instagram authorization was cancelled or denied." },
      400,
    );
  }

  if (!code || !state) {
    return c.json(
      { error: "Missing OAuth code or state." },
      400,
    );
  }

  const stateHash = createHash("sha256")
    .update(state)
    .digest("hex");

  // Consume the state exactly once, and only if it hasn't expired.
  const [stateRecord] = await db
    .delete(instagramOauthStates)
    .where(
      eq(instagramOauthStates.stateHash, stateHash),
    )
    .returning({
      userId: instagramOauthStates.userId,
      expiresAt: instagramOauthStates.expiresAt,
    });

  if (!stateRecord || stateRecord.expiresAt <= new Date()) {
    return c.json(
      { error: "Invalid, expired, or already used OAuth state." },
      400,
    );
  }

  try {
    // Exchange authorization code for the business token.
    const tokenData = await exchangeInstagramCode(code);

    if (!tokenData.access_token) {
      throw new Error("Meta did not return an access token");
    }

    // Retrieve the customer's business portfolio.
    const business = await getInstagramClientBusiness(
      tokenData.access_token,
    );

    if (!business.client_business_id) {
      throw new Error("Meta did not return a client business ID");
    }

    // Retrieve Instagram accounts shared with our app.
    const accounts = await getAssignedInstagramAccounts(
      tokenData.access_token,
    );

    if (accounts.length === 0) {
      throw new Error(
        "No Instagram Professional accounts were shared with this app",
      );
    }

    const encryptedToken = encryptToken(tokenData.access_token);

    const tokenExpiresAt = tokenData.expires_in
      ? new Date(Date.now() + tokenData.expires_in * 1000)
      : null;

    // Save the business connection and all its Instagram accounts
    // together, so a failed insert doesn't leave partial data.
    
await db.transaction(async (tx) => {
  const [connection] = await tx
    .insert(instagramConnections)
    .values({
      userId: stateRecord.userId,
      clientBusinessId: business.client_business_id,
      configId: process.env.META_LOGIN_CONFIG_ID!,
      encryptedAccessToken: encryptedToken,
      tokenExpiresAt,
      grantedScopes: GRANTED_SCOPES,
      tokenStatus: "active",
    })
    .returning({
      id: instagramConnections.id,
    });

  if (!connection) {
    throw new Error("Failed to insert Instagram connection — no row returned.");
  }

  for (const account of accounts) {
    const [existing] = await tx
      .select({
        id: instagramAccounts.id,
        userId: instagramAccounts.userId,
      })
      .from(instagramAccounts)
      .where(eq(instagramAccounts.instagramUserId, account.id))
      .limit(1);

    if (existing) {
      if (existing.userId !== stateRecord.userId) {
        throw new Error(
          "This Instagram account is already connected to another user.",
        );
      }

      await tx
        .update(instagramAccounts)
        .set({
          connectionId: connection.id,
          username: account.username,
          encryptedAccessToken: null,
          grantedScopes: GRANTED_SCOPES,
          tokenStatus: "active",
          disconnectedAt: null,
          updatedAt: new Date(),
        })
        .where(eq(instagramAccounts.id, existing.id));
    } else {
      await tx.insert(instagramAccounts).values({
        userId: stateRecord.userId,
        connectionId: connection.id,
        instagramUserId: account.id,
        username: account.username,
        encryptedAccessToken: null,
        grantedScopes: GRANTED_SCOPES,
        tokenStatus: "active",
      });
    }
  }
});


    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

    if (c.req.header("Accept")?.includes("application/json")) {
      return c.json({
        success: true,
        message: "Instagram connected successfully!",
        accounts: accounts.map((account) => ({
          instagramUserId: account.id,
          username: account.username,
        })),
      });
    }

    return c.redirect(`${frontendUrl}?instagram_connected=true`);
  } catch (error) {
    console.error(
      "Instagram OAuth callback failed:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return c.json(
      {
        error: "Instagram connection failed. Please try connecting again.",
      },
      400,
    );
  }
});

export default instagramOauth;
