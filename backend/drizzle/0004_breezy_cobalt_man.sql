CREATE TYPE "public"."automation_log_status" AS ENUM('delivered', 'clicked', 'failed', 'pending');--> statement-breakpoint
CREATE TYPE "public"."automation_match_type" AS ENUM('contains', 'exact');--> statement-breakpoint
CREATE TYPE "public"."automation_post_scope" AS ENUM('all', 'specific');--> statement-breakpoint
CREATE TABLE "automation_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"instagram_account_id" uuid,
	"automation_rule_id" uuid,
	"instagram_comment_id" text,
	"ig_username" text NOT NULL,
	"ig_avatar" text,
	"post_title" text,
	"user_comment" text NOT NULL,
	"matched_keyword" text,
	"reply_dm_sent" text,
	"status" "automation_log_status" DEFAULT 'pending' NOT NULL,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "automation_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"instagram_account_id" uuid NOT NULL,
	"name" text NOT NULL,
	"trigger_keywords" text[] NOT NULL,
	"match_type" "automation_match_type" DEFAULT 'contains' NOT NULL,
	"post_scope" "automation_post_scope" DEFAULT 'all' NOT NULL,
	"post_title" text,
	"reply_dm_message" text NOT NULL,
	"public_comment_reply" text,
	"auto_like_comment" boolean DEFAULT true NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"triggers_count" integer DEFAULT 0 NOT NULL,
	"dms_sent" integer DEFAULT 0 NOT NULL,
	"clicked_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "instagram_accounts" ALTER COLUMN "encrypted_access_token" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "automation_logs" ADD CONSTRAINT "automation_logs_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_logs" ADD CONSTRAINT "automation_logs_instagram_account_id_instagram_accounts_id_fk" FOREIGN KEY ("instagram_account_id") REFERENCES "public"."instagram_accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_logs" ADD CONSTRAINT "automation_logs_automation_rule_id_automation_rules_id_fk" FOREIGN KEY ("automation_rule_id") REFERENCES "public"."automation_rules"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_rules" ADD CONSTRAINT "automation_rules_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_rules" ADD CONSTRAINT "automation_rules_instagram_account_id_instagram_accounts_id_fk" FOREIGN KEY ("instagram_account_id") REFERENCES "public"."instagram_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "automation_logs_user_id_idx" ON "automation_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "automation_logs_created_at_idx" ON "automation_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "automation_logs_rule_id_idx" ON "automation_logs" USING btree ("automation_rule_id");--> statement-breakpoint
CREATE UNIQUE INDEX "automation_logs_comment_id_unique" ON "automation_logs" USING btree ("instagram_comment_id");--> statement-breakpoint
CREATE INDEX "automation_rules_user_id_idx" ON "automation_rules" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "automation_rules_account_id_idx" ON "automation_rules" USING btree ("instagram_account_id");--> statement-breakpoint
CREATE INDEX "automation_rules_active_idx" ON "automation_rules" USING btree ("active");