import { Hono } from "hono";
import { and, desc, eq } from "drizzle-orm";

import { db } from "../db";
import {
  automationLogs,
  automationRules,
  instagramAccounts,
} from "../db/schema";
import { authMiddleware, type AuthEnv } from "../middleware/auth";

const automations = new Hono<AuthEnv>();

automations.use("*", authMiddleware);

async function ownsAccount(accountId: string, userId: string) {
  const [account] = await db
    .select({ id: instagramAccounts.id })
    .from(instagramAccounts)
    .where(
      and(
        eq(instagramAccounts.id, accountId),
        eq(instagramAccounts.userId, userId),
      ),
    )
    .limit(1);

  return Boolean(account);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function formatRule(rule: typeof automationRules.$inferSelect) {
  return {
    id: rule.id,
    name: rule.name,
    triggerKeywords: rule.triggerKeywords,
    matchType: rule.matchType,
    postScope: rule.postScope,
    postTitle: rule.postTitle ?? undefined,
    selectedMediaIds: rule.selectedMediaIds,
    replyDmMessage: rule.replyDmMessage,
    publicCommentReply: rule.publicCommentReply ?? undefined,
    autoLikeComment: rule.autoLikeComment,
    active: rule.active,
    stats: {
      triggersCount: rule.triggersCount,
      dmsSent: rule.dmsSent,
      clickedCount: rule.clickedCount,
    },
    createdAt: rule.createdAt,
  };
}

// List rules for one of the logged-in user's Instagram accounts.
automations.get("/", async (c) => {
  const user = c.get("user");
  const accountId = c.req.query("accountId");

  if (!accountId) {
    return c.json({ error: "accountId is required" }, 400);
  }

  if (!(await ownsAccount(accountId, user.id))) {
    return c.json({ error: "Instagram account not found" }, 404);
  }

  const rules = await db
    .select()
    .from(automationRules)
    .where(
      and(
        eq(automationRules.userId, user.id),
        eq(automationRules.instagramAccountId, accountId),
      ),
    )
    .orderBy(desc(automationRules.createdAt));

  return c.json({ rules: rules.map(formatRule) });
});

// Create a rule.
automations.post("/", async (c) => {
  const user = c.get("user");
  const body: unknown = await c.req.json().catch(() => null);

  if (!isRecord(body)) {
    return c.json({ error: "Invalid request body" }, 400);
  }

  const accountId = body.accountId;
  const name = body.name;
  const keywords = body.triggerKeywords;
  const reply = body.replyDmMessage;
  const matchType = body.matchType;
  const postScope = body.postScope;
  const selectedMediaIds = body.selectedMediaIds ?? [];

if (
  typeof accountId !== "string" ||
  typeof name !== "string" ||
  !name.trim() ||
  name.length > 100 ||
  !Array.isArray(keywords) ||
  keywords.length === 0 ||
  !keywords.every(
    (keyword) => typeof keyword === "string" && keyword.trim(),
  ) ||
  typeof reply !== "string" ||
  !reply.trim() ||
  reply.length > 5000 ||
  (matchType !== "contains" && matchType !== "exact") ||
  (postScope !== "all" && postScope !== "specific")
) {
  return c.json({ error: "Please provide valid rule details" }, 400);
}

if (
  !Array.isArray(selectedMediaIds) ||
  !selectedMediaIds.every(
    (id) => typeof id === "string" && id.trim().length > 0,
  )
) {
  return c.json({ error: "Invalid selected Instagram media IDs" }, 400);
}

if (postScope === "specific" && selectedMediaIds.length === 0) {
  return c.json({ error: "Select at least one Instagram post" }, 400);
}

if (
  !Array.isArray(selectedMediaIds) ||
  !selectedMediaIds.every(
    (id) => typeof id === "string" && id.trim().length > 0,
  )
) {
  return c.json({ error: "Invalid selected Instagram media IDs" }, 400);
}

if (postScope === "specific" && selectedMediaIds.length === 0) {
  return c.json(
    { error: "Select at least one Instagram post" },
    400,
  );
}
  if (
    typeof accountId !== "string" ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 100 ||
    !Array.isArray(keywords) ||
    keywords.length === 0 ||
    !keywords.every(
      (keyword) => typeof keyword === "string" && keyword.trim(),
    ) ||
    typeof reply !== "string" ||
    !reply.trim() ||
    reply.length > 5000 ||
    (matchType !== "contains" && matchType !== "exact") ||
    (postScope !== "all" && postScope !== "specific")
  ) {
    return c.json({ error: "Please provide valid rule details" }, 400);
  }

  if (!(await ownsAccount(accountId, user.id))) {
    return c.json({ error: "Instagram account not found" }, 404);
  }

  const postTitle = typeof body.postTitle === "string" ? body.postTitle : null;
  const publicCommentReply =
    typeof body.publicCommentReply === "string"
      ? body.publicCommentReply
      : null;

  const [created] = await db
    .insert(automationRules)
    .values({
      userId: user.id,
      instagramAccountId: accountId,
      name: name.trim(),
      triggerKeywords: keywords.map((keyword: string) =>
        keyword.trim().toUpperCase(),
      ),
      matchType,
      postScope,
      postTitle: postScope === "specific" ? postTitle : null,
      selectedMediaIds: postScope === "specific" ? selectedMediaIds : [],
      replyDmMessage: reply.trim(),
      publicCommentReply,
      autoLikeComment:
        typeof body.autoLikeComment === "boolean" ? body.autoLikeComment : true,
      active: true,
    })
    .returning();

  if (!created) {
    return c.json({ error: "Failed to create automation rule" }, 500);
  }

  return c.json({ rule: formatRule(created) }, 201);
});

// Toggle a rule on or off.
automations.patch("/:id", async (c) => {
  const user = c.get("user");
  const ruleId = c.req.param("id");
  const body: unknown = await c.req.json().catch(() => null);

  if (!isRecord(body) || typeof body.active !== "boolean") {
    return c.json({ error: "A boolean active value is required" }, 400);
  }

  const [updated] = await db
    .update(automationRules)
    .set({
      active: body.active,
      updatedAt: new Date(),
    })
    .where(
      and(eq(automationRules.id, ruleId), eq(automationRules.userId, user.id)),
    )
    .returning();

  if (!updated) {
    return c.json({ error: "Automation rule not found" }, 404);
  }

  return c.json({ rule: formatRule(updated) });
});

// Delete a rule.
automations.delete("/:id", async (c) => {
  const user = c.get("user");
  const ruleId = c.req.param("id");

  const [deleted] = await db
    .delete(automationRules)
    .where(
      and(eq(automationRules.id, ruleId), eq(automationRules.userId, user.id)),
    )
    .returning({ id: automationRules.id });

  if (!deleted) {
    return c.json({ error: "Automation rule not found" }, 404);
  }

  return c.json({ success: true });
});

// List recent activity for one of the logged-in user's accounts.
automations.get("/logs", async (c) => {
  const user = c.get("user");
  const accountId = c.req.query("accountId");

  if (!accountId) {
    return c.json({ error: "accountId is required" }, 400);
  }

  if (!(await ownsAccount(accountId, user.id))) {
    return c.json({ error: "Instagram account not found" }, 404);
  }

  const logs = await db
    .select()
    .from(automationLogs)
    .where(
      and(
        eq(automationLogs.userId, user.id),
        eq(automationLogs.instagramAccountId, accountId),
      ),
    )
    .orderBy(desc(automationLogs.createdAt))
    .limit(100);

  return c.json({
    logs: logs.map((log) => ({
      id: log.id,
      timestamp: log.createdAt,
      igUsername: log.igUsername,
      igAvatar: log.igAvatar ?? "",
      postTitle: log.postTitle ?? "",
      userComment: log.userComment,
      matchedKeyword: log.matchedKeyword ?? "",
      replyDmSent: log.replyDmSent ?? "",
      status: log.status,
    })),
  });
});

export default automations;
