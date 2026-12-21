import { describe, expect, it } from "vitest";

import { placeFormSchema } from "./places-schema";

const validForm = {
  nameMy: "စမ်းသပ်",
  nameEn: "",
  slug: "",
  descriptionMy: "",
  categoryId: "category-1",
  areaId: "",
  addressText: "",
  phone: "",
  phoneSecondary: "",
  facebookUrl: "",
  tiktokUrl: "",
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
});
