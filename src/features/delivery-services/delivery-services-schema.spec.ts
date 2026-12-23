import { describe, expect, it } from "vitest";

import { buildDeliveryServiceSlug, slugifyDeliveryServiceName } from "./delivery-services-slug";
import { deliveryServiceInputSchema } from "./delivery-services-schema";

describe("slugifyDeliveryServiceName", () => {
  it("creates a url-safe slug", () => {
    expect(slugifyDeliveryServiceName("IU Delivery Service")).toBe("iu-delivery-service");
  });

  it("returns null when no ascii letters or numbers remain", () => {
    expect(slugifyDeliveryServiceName("မြန်မာ")).toBeNull();
  });
});

describe("buildDeliveryServiceSlug", () => {
  it("dedupes against taken slugs", () => {
    expect(
      buildDeliveryServiceSlug({ name: "IU Delivery", taken: ["iu-delivery", "iu-delivery-2"] }),
    ).toBe("iu-delivery-3");
  });
});

describe("deliveryServiceInputSchema", () => {
  it("accepts a valid provider", () => {
    const result = deliveryServiceInputSchema.safeParse({
      name: "IU Delivery Service",
      servicesEn: ["Food delivery"],
      servicesMy: [],
      telegramUrl: "https://t.me/iudeliverytcl",
      phoneNumbers: ["09 254 152 495"],
      isActive: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects non-https urls", () => {
    const result = deliveryServiceInputSchema.safeParse({
      name: "IU Delivery Service",
      servicesEn: ["Food delivery"],
      telegramUrl: "http://t.me/iudeliverytcl",
    });
    expect(result.success).toBe(false);
  });

  it("rejects when both service lists are empty", () => {
    const result = deliveryServiceInputSchema.safeParse({
      name: "IU Delivery Service",
      servicesEn: [],
      servicesMy: [],
    });
    expect(result.success).toBe(false);
  });
});
