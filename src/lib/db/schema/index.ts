export * from "./admin-mcp-audit";
export * from "./auth";
export * from "./directory";

import {
  account,
  jwks,
  oauthAccessToken,
  oauthClient,
  oauthClientAssertion,
  oauthClientResource,
  oauthConsent,
  oauthRefreshToken,
  oauthResource,
  session,
  user,
  verification,
} from "./auth";
import { adminMcpAuditLog } from "./admin-mcp-audit";
import { areas, categories, deliveryServices, placeReports, places } from "./directory";

export const schema = {
  user,
  session,
  account,
  verification,
  jwks,
  oauthClient,
  oauthResource,
  oauthClientResource,
  oauthRefreshToken,
  oauthAccessToken,
  oauthConsent,
  oauthClientAssertion,
  categories,
  areas,
  places,
  placeReports,
  deliveryServices,
  adminMcpAuditLog,
};
