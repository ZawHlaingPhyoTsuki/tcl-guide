import { describe, expect, it } from "vitest";

import { filterPlaces } from "./filter-places";
import type { Place } from "./types/place";

const base = {
  id: "1",
  slug: "test",
  nameMy: "ရှမ်းခေါက်ဆွဲ",
  nameEn: "Shan Noodle",
  descriptionMy: null,
  descriptionEn: null,
  categoryId: "c1",
  category: {
    id: "c1",
    slug: "cafe",
    nameMy: "ကော်ဖီဆိုင်",
    nameEn: "Cafe",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  areaId: null,
  area: null,
  addressText: null,
  phone: null,
  phoneSecondary: null,
  facebookUrl: null,
  tiktokUrl: null,
  googleMapsUrl: null,
  telegramHandle: null,
  hoursText: null,
  priceMin: null,
  priceMax: null,
  tags: [],
  latitude: null,
  longitude: null,
  logoUrl: null,
  photos: [],
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
} satisfies Place;

const places: Place[] = [
  base,
  {
    ...base,
    id: "2",
    slug: "tea",
    nameMy: "တီး",
    nameEn: "Tea Shop",
    categoryId: "c2",
    category: {
      id: "c2",
      slug: "street_food",
      nameMy: "လမ်းဘေး",
      nameEn: "Street food",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    areaId: "a1",
    area: {
      id: "a1",
      slug: "san-sai",
      nameMy: "ဆန်ဆိုင်း",
      nameEn: "San Sai",
      sortOrder: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
];

describe("filterPlaces", () => {
  it("returns all places without filters", () => {
    expect(filterPlaces(places, {})).toHaveLength(2);
  });

  it("filters by category slug", () => {
    expect(filterPlaces(places, { category: "street_food" }).map((p) => p.id)).toEqual(["2"]);
  });

  it("matches search across names, category, and area case-insensitively", () => {
    expect(filterPlaces(places, { search: "  SHAN " }).map((p) => p.id)).toEqual(["1"]);
    expect(filterPlaces(places, { search: "san sai" }).map((p) => p.id)).toEqual(["2"]);
    expect(filterPlaces(places, { search: "ကော်ဖီ" }).map((p) => p.id)).toEqual(["1"]);
  });

  it("combines search and category", () => {
    expect(filterPlaces(places, { search: "tea", category: "cafe" })).toHaveLength(0);
  });
});
