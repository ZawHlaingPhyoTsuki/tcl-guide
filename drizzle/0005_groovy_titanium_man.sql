CREATE TABLE "admin_mcp_audit_log" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"oauth_client_id" text,
	"tool" text NOT NULL,
	"place_id" text,
	"before" jsonb,
	"after" jsonb,
	"created_at" timestamp (3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "admin_mcp_audit_log_place_id_idx" ON "admin_mcp_audit_log" USING btree ("place_id");--> statement-breakpoint
CREATE INDEX "admin_mcp_audit_log_created_at_idx" ON "admin_mcp_audit_log" USING btree ("created_at");