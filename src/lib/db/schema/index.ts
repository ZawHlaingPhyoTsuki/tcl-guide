export * from "./auth";
export * from "./directory";

import { account, session, user, verification } from "./auth";
import { areas, categories, deliveryServices, placeReports, places } from "./directory";

export const schema = {
  user,
  session,
  account,
  verification,
  categories,
  areas,
  places,
  placeReports,
  deliveryServices,
};
