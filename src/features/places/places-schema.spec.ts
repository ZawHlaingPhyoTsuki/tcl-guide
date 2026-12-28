import { describe, expect, it } from "vitest";

import { placeFormSchema, placeInputSchema, placeUpdateSchema } from "./places-schema";

const validForm = {
  nameMy: "စမ်းသပ်",
  nameEn: "",
  slug: "",
  descriptionMy: "",
  descriptionEn: "",
  categoryId: "category-1",
  areaId: "",
  addressText: "",
  phone: "",
  phoneSecondary: "",
  facebookUrl: "",
  tiktokUrl: "",
  googleMapsUrl: "",
  telegramHandle: "",
  hoursText: "",
  priceMin: "",
  priceMax: "",
  latitude: "",
  longitude: "",
  tags: [],
  isActive: true,
} as const;

describe("placeFormSchema coordinates", () => {
  it("accepts empty or valid coordinate pairs", () => {
    expect(placeFormSchema.safeParse(validForm).success).toBe(true);
    expect(
      placeFormSchema.safeParse({ ...validForm, latitude: "20.4448", longitude: "99.8796" })
        .success,
    ).toBe(true);
  });

  it("rejects half pairs", () => {
    expect(placeFormSchema.safeParse({ ...validForm, latitude: "20.4448" }).success).toBe(false);
    expect(placeFormSchema.safeParse({ ...validForm, longitude: "99.8796" }).success).toBe(false);
  });

  it("rejects non-numeric and out-of-range coordinates", () => {
    expect(
      placeFormSchema.safeParse({ ...validForm, latitude: "abc", longitude: "99.8796" }).success,
    ).toBe(false);
    expect(
      placeFormSchema.safeParse({ ...validForm, latitude: "91", longitude: "99.8796" }).success,
    ).toBe(false);
    expect(
      placeFormSchema.safeParse({ ...validForm, latitude: "20.4448", longitude: "181" }).success,
    ).toBe(false);
  });

  it("accepts null to clear optional fields on update", () => {
    const cleared = placeUpdateSchema.parse({
      nameEn: null,
      descriptionMy: null,
      descriptionEn: null,
      areaId: null,
      addressText: null,
      phone: null,
      phoneSecondary: null,
      facebookUrl: null,
      tiktokUrl: null,
      telegramHandle: null,
      hoursText: null,
    });
    expect(cleared).toEqual({
      nameEn: null,
      descriptionMy: null,
      descriptionEn: null,
      areaId: null,
      addressText: null,
      phone: null,
      phoneSecondary: null,
      facebookUrl: null,
      tiktokUrl: null,
      telegramHandle: null,
      hoursText: null,
    });
  });

  it("accepts https Google Maps URLs and rejects non-https ones", () => {
    const base = { nameMy: "စမ်းသပ်", categoryId: "category-1" };
    expect(
      placeInputSchema.safeParse({
        ...base,
        googleMapsUrl: "https://www.google.com/maps/place/The+White+Cafe/@20.4477122,99.8836385",
      }).success,
    ).toBe(true);
    expect(
      placeInputSchema.safeParse({
        ...base,
        googleMapsUrl: "https://maps.app.goo.gl/abc123",
      }).success,
    ).toBe(true);
    expect(
      placeInputSchema.safeParse({
        ...base,
        googleMapsUrl: "http://www.google.com/maps/place/The+White+Cafe",
      }).success,
    ).toBe(false);
    expect(
      placeInputSchema.safeParse({
        ...base,
        googleMapsUrl: "https://evil.com/maps/place/The+White+Cafe",
      }).success,
    ).toBe(false);
  });

  it("keeps partial updates to only the fields sent", () => {
    expect(placeUpdateSchema.parse({ nameEn: "New name" })).toEqual({ nameEn: "New name" });
    expect(placeUpdateSchema.parse({ isActive: false })).toEqual({ isActive: false });
    expect(placeUpdateSchema.parse({ tags: ["wifi"] })).toEqual({ tags: ["wifi"] });
    expect(placeUpdateSchema.parse({ photos: ["https://example.com/a.webp"] })).toEqual({
      photos: ["https://example.com/a.webp"],
    });
  });
});
