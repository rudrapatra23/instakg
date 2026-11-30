import {
  pgTable,
  pgEnum,
  uuid,
  text,
  timestamp,
  index,
  uniqueIndex,
  boolean,
  integer,
} from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  email: text("email"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Instagram token status
export const instagramTokenStatus = pgEnum("instagram_token_status", [
  "active",
  "expired",
  "revoked",
  "error",
]);

// One connection represents one customer's business portfolio.
export const instagramConnections = pgTable(
  "instagram_connections",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    clientBusinessId: text("client_business_id").notNull(),

    configId: text("config_id").notNull(),

    encryptedAccessToken: text("encrypted_access_token"),

    tokenExpiresAt: timestamp("token_expires_at", {
      withTimezone: true,
    }),

    grantedScopes: text("granted_scopes").array().notNull().default([]),

    tokenStatus: instagramTokenStatus("token_status")
      .notNull()
      .default("active"),

    connectedAt: timestamp("connected_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    disconnectedAt: timestamp("disconnected_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("instagram_connections_user_id_idx").on(table.userId),
    index("instagram_connections_business_id_idx").on(
      table.clientBusinessId,
    ),
  ],
);

// Instagram accounts shared through a business connection.
export const instagramAccounts = pgTable(
  "instagram_accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    connectionId: uuid("connection_id").references(
      () => instagramConnections.id,
      { onDelete: "cascade" },
    ),

    instagramUserId: text("instagram_user_id").notNull(),

    username: text("username").notNull(),

    // New OAuth tokens will be stored in instagram_connections.
    encryptedAccessToken: text("encrypted_access_token"),

    tokenExpiresAt: timestamp("token_expires_at", {
      withTimezone: true,
    }),

    lastRefreshedAt: timestamp("last_refreshed_at", {
      withTimezone: true,
    }),

    grantedScopes: text("granted_scopes").array().notNull().default([]),

    tokenStatus: instagramTokenStatus("token_status")
      .notNull()
      .default("active"),

    connectedAt: timestamp("connected_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    disconnectedAt: timestamp("disconnected_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("instagram_accounts_instagram_user_id_unique").on(
      table.instagramUserId,
    ),
    index("instagram_accounts_user_id_idx").on(table.userId),
    index("instagram_accounts_connection_id_idx").on(table.connectionId),
  ],
);

// Short-lived OAuth state records.
export const instagramOauthStates = pgTable(
  "instagram_oauth_states",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    stateHash: text("state_hash").notNull().unique(),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("instagram_oauth_states_user_id_idx").on(table.userId),
    index("instagram_oauth_states_expires_at_idx").on(table.expiresAt),
  ],
);


// Automation rule configuration
export const automationMatchType = pgEnum("automation_match_type", [
  "contains",
  "exact",
]);

export const automationPostScope = pgEnum("automation_post_scope", [
  "all",
  "specific",
]);

export const automationLogStatus = pgEnum("automation_log_status", [
  "delivered",
  "clicked",
  "failed",
  "pending",
]);

export const automationRules = pgTable(
  "automation_rules",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    instagramAccountId: uuid("instagram_account_id")
      .notNull()
      .references(() => instagramAccounts.id, { onDelete: "cascade" }),

    name: text("name").notNull(),

    triggerKeywords: text("trigger_keywords").array().notNull(),

    matchType: automationMatchType("match_type")
      .notNull()
      .default("contains"),

    postScope: automationPostScope("post_scope")
      .notNull()
      .default("all"),

    postTitle: text("post_title"),
    
    selectedMediaIds: text("selected_media_ids").array().notNull().default([]),

    replyDmMessage: text("reply_dm_message").notNull(),

    publicCommentReply: text("public_comment_reply"),

    autoLikeComment: boolean("auto_like_comment")
      .notNull()
      .default(true),

    active: boolean("active").notNull().default(true),

    triggersCount: integer("triggers_count").notNull().default(0),

    dmsSent: integer("dms_sent").notNull().default(0),

    clickedCount: integer("clicked_count").notNull().default(0),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("automation_rules_user_id_idx").on(table.userId),
    index("automation_rules_account_id_idx").on(table.instagramAccountId),
    index("automation_rules_active_idx").on(table.active),
  ],
);

// Persistent history of comments and automation activity
export const automationLogs = pgTable(
  "automation_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),

    instagramAccountId: uuid("instagram_account_id").references(
      () => instagramAccounts.id,
      { onDelete: "set null" },
    ),

    automationRuleId: uuid("automation_rule_id").references(
      () => automationRules.id,
      { onDelete: "set null" },
    ),

    // Used later to prevent processing the same Instagram comment twice.
    instagramCommentId: text("instagram_comment_id"),

    igUsername: text("ig_username").notNull(),

    igAvatar: text("ig_avatar"),

    postTitle: text("post_title"),

    userComment: text("user_comment").notNull(),

    matchedKeyword: text("matched_keyword"),

    replyDmSent: text("reply_dm_sent"),

    status: automationLogStatus("status")
      .notNull()
      .default("pending"),

    errorMessage: text("error_message"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("automation_logs_user_id_idx").on(table.userId),
    index("automation_logs_created_at_idx").on(table.createdAt),
    index("automation_logs_rule_id_idx").on(table.automationRuleId),
    uniqueIndex("automation_logs_comment_id_unique").on(
      table.instagramCommentId,
    ),
  ],
);
