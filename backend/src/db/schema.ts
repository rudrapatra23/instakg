import {
  pgTable,
  pgEnum,
  uuid,
  text,
  timestamp,
  index,
  uniqueIndex,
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
