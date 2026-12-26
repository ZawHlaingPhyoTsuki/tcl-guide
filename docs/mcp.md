# MCP Server

TCL Guide exposes a **public, read-only** MCP server (Streamable HTTP) from the same Next.js app.

- Endpoint: `/api/mcp`
- Local URL: `http://localhost:3000/api/mcp`
- Transport: MCP Streamable HTTP (stateless JSON responses)

The server only returns published (`isActive`) places and public directory data. It exposes no admin, auth, or write tools.

## Tools

| Tool              | Purpose                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| `search_places`   | Search published places by name/keyword (Burmese or English), with optional `category`/`area` slug filters. |
| `list_places`     | Browse published places with optional `category`/`area` slug filters and pagination.                        |
| `get_place`       | Get full public details for a place by `id`.                                                                |
| `list_categories` | List categories (slug + Burmese/English names) for use as filters.                                          |
| `list_areas`      | List areas (slug + Burmese/English names) for use as filters.                                               |

`search_places` / `list_places` accept `limit` (1-50, default 20) and `offset` for pagination.

## Test with MCP Inspector

1. Start the app (needs `DATABASE_URL`):

   ```bash
   pnpm dev
   ```

2. Run MCP Inspector and connect to the local endpoint:

   ```bash
   npx @modelcontextprotocol/inspector@latest http://localhost:3000/api/mcp
   ```

   Or open the Inspector UI and enter `http://localhost:3000/api/mcp` as the Streamable HTTP URL.

3. Use **List Tools**, then call a tool. Example inputs:

   - `search_places`: `{ "query": "ကဖေး" }` or `{ "query": "coffee" }`
   - `list_places`: `{ "category": "food-drink" }`
   - `list_categories`: `{}`
   - `get_place`: `{ "id": "<place id from search/list>" }`

## Quick smoke test (curl)

```bash
curl -X POST http://localhost:3000/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```
