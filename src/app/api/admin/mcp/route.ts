import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/server";
import { requireMcpAuth } from "@better-auth/mcp";

import { auth, getAdminMcpResource } from "@/lib/auth";
import {
  actorFromClaims,
  createAdminMcpServer,
  isAdminClaims,
} from "@/features/admin-mcp/mcp-server";

const CORS_HEADERS = {
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, mcp-session-id, mcp-protocol-version",
  "Access-Control-Expose-Headers": "mcp-session-id, mcp-protocol-version, WWW-Authenticate",
};

function cors(res: Response) {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

const handler = async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  const authed = await requireMcpAuth(
    auth,
    async (request, tokenClaims) => {
      const claims = tokenClaims as Record<string, unknown>;
      if (!(await isAdminClaims(claims))) {
        return Response.json({ error: "forbidden" }, { status: 403 });
      }
      const server = createAdminMcpServer(actorFromClaims(claims));
      const transport = new WebStandardStreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });
      await server.connect(transport);
      try {
        return await transport.handleRequest(request);
      } finally {
        await transport.close();
        await server.close();
      }
    },
    { resource: getAdminMcpResource() },
  )(req);
  return cors(authed);
};

export const GET = handler;
export const POST = handler;
export const DELETE = handler;

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
