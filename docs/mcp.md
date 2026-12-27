# MCP servers

TCL Guide exposes two MCP endpoints.

## Public MCP (read-only)

- Endpoint: `/api/mcp`
- Auth: none
- Transport: MCP Streamable HTTP, stateless JSON responses (`@modelcontextprotocol/server` v2). Legacy protocol clients are supported (no `legacy: "reject"`).

Tools:

- `list_places` — list active places. Args: `category?`, `area?`, `limit?` (default 20, max 100), `offset?`
- `search_places` — search active places. Args: `query`, `category?`, `area?`, `limit?` (default 20, max 100), `offset?`
- `get_place` — get one active place. Args: `id` (UUID)
- `list_categories` — list categories
- `list_areas` — list areas

Example (Cursor/Claude Desktop style):

```json
{
  "mcpServers": {
    "tcl-guide": { "url": "https://<your-domain>/api/mcp" }
  }
}
```

## Admin MCP (private)

- Endpoint: `/api/admin/mcp`
- Auth: Better Auth MCP plugin (OAuth 2.1 + JWT access tokens, `/.well-known/oauth-protected-resource` metadata). Every request must resolve to the configured `ADMIN_EMAIL`; valid tokens for other users are rejected.
- Transport: MCP Streamable HTTP, stateless JSON responses. Legacy protocol clients are supported (no `legacy: "reject"`).
- Consent/login: `/login` (existing admin login) and `/oauth/consent` (admin-only approval page).

Tools:

- `list_places` — list places including hidden by default. Args: `category?`, `area?`, `search?`, `includeHidden?` (default true)
- `get_place` — get one place (including hidden). Args: `id` (UUID)
- `create_place` — create a place. New places always start hidden (`isActive=false`). Args: place fields (same schema as admin create)
- `update_place` — update a place. Args: `id` + partial place fields
- `set_place_visibility` — show/hide a place. Args: `id`, `isActive`
- `list_categories` — list categories
- `list_areas` — list areas

No delete tool. Writes revalidate the `places` cache.

### Client notes (ChatGPT / Claude / OpenCode)

- Prefer CIMD (Client ID Metadata Document) when the client supports it. Better Auth CIMD is enabled (`metadataProfile: "mcp-2026-07-28"`).
- OpenCode supports CIMD and can fall back to DCR; its MCP protocol probes 2026-07-28 then falls back to legacy automatically.
- ChatGPT/Claude remote MCP connectors use OAuth; exact registration mode can vary by product/version. Do not assume DCR is required.
- DCR (dynamic client registration) is **not** enabled by default because it lets unauthenticated clients register OAuth metadata (phishing/consent confusion/junk registrations). Enable only if a target client cannot use CIMD/pre-registration, and scope it tightly.
- `legacy: "reject"` is intentionally not used so older-protocol clients can still connect.

### DB migration

Better Auth MCP/OAuth tables are added by Drizzle migration (`drizzle/0004_clear_legion.sql`). Review it before applying. Do not apply against production without review; apply locally with `pnpm db:migrate` only after confirmation.
