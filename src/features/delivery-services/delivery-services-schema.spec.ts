import { describe, expect, it } from "vitest";

import { buildDeliveryServiceSlug, slugifyDeliveryServiceName } from "./delivery-services-slug";
import {
  deliveryServiceInputSchema,
  formatOperatingHours,
  resolveDeliveryServiceServices,
  timeToInputValue,
} from "./delivery-services-schema";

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

describe("time formatting", () => {
  it("converts legacy AM/PM values to time input values", () => {
    expect(timeToInputValue("7:00 AM")).toBe("07:00");
    expect(timeToInputValue("7:00 PM")).toBe("19:00");
    expect(timeToInputValue("12:30 AM")).toBe("00:30");
    expect(timeToInputValue("12:30 PM")).toBe("12:30");
    expect(timeToInputValue("19:00")).toBe("19:00");
  });

  it("formats 24-hour values for display and leaves legacy values unchanged", () => {
    expect(formatOperatingHours({ days: "Daily", open: "07:00", close: "19:00" })).toBe(
      "Daily, 7:00 AM – 7:00 PM",
    );
    expect(formatOperatingHours({ days: "Daily", open: "7:00 AM", close: "7:00 PM" })).toBe(
      "Daily, 7:00 AM – 7:00 PM",
    );
  });
});

describe("resolveDeliveryServiceServices", () => {
  const existing = { servicesMy: ["မြန်မာ"], servicesEn: ["English"] };

  it("keeps the existing list when the patch omits it", () => {
    expect(resolveDeliveryServiceServices(existing, { servicesEn: [] })).toEqual({
      servicesMy: ["မြန်မာ"],
      servicesEn: [],
    });
  });

  it("returns empty lists when the patch clears both", () => {
    expect(resolveDeliveryServiceServices(existing, { servicesMy: [], servicesEn: [] })).toEqual({
      servicesMy: [],
      servicesEn: [],
    });
  });
});
