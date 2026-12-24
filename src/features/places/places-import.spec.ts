import { describe, expect, it } from "vitest";

import { parseImportRows, previewPlaceImportRows } from "./places-import";

const categories = [{ id: "cat-1", slug: "cafe", nameMy: "ကဖေး", nameEn: "Cafe" }];
const areas = [{ id: "area-1", slug: "downtown", nameMy: "မြို့လယ်", nameEn: "Downtown" }];

describe("parseImportRows", () => {
  it("rejects non-array and empty/too-large payloads", () => {
    expect(parseImportRows({})).toEqual({ error: "JSON file must contain an array of places" });
    expect(parseImportRows([])).toEqual({ error: "JSON file contains no places" });
    expect(parseImportRows(Array.from({ length: 201 }, () => ({})))).toEqual({
      error: "Import is limited to 200 places at a time",
    });
  });
});

describe("previewPlaceImportRows", () => {
  it("resolves slugs, validates, and forces hidden status", () => {
    const [row] = previewPlaceImportRows(
      [
        {
          nameMy: "နေရာ",
          nameEn: "Place",
          categorySlug: "cafe",
          areaSlug: "downtown",
          phone: " 123 ",
          unknownField: "ignored",
        },
      ],
      { categories, areas, existingPlaces: [] },
    );

    expect(row.status).toBe("valid");
    expect(row.errors).toEqual([]);
    expect(row.category).toBe("Cafe");
    expect(row.area).toBe("Downtown");
    expect(row.input?.categoryId).toBe("cat-1");
    expect(row.input?.areaId).toBe("area-1");
    expect(row.input?.phone).toBe("123");
    expect(row.input?.isActive).toBe(false);
  });

  it("reports missing category/area refs and schema errors", () => {
    const rows = previewPlaceImportRows(
      [
        { nameMy: "A", categorySlug: "missing" },
        { nameMy: "B", categorySlug: "cafe", areaSlug: "nope" },
        { nameMy: "C", categorySlug: "cafe", googleMapsUrl: "https://evil.com/x" },
      ],
      { categories, areas, existingPlaces: [] },
    );

    expect(rows[0].status).toBe("invalid");
    expect(rows[0].errors.join()).toMatch(/Category slug "missing" not found/);
    expect(rows[1].status).toBe("invalid");
    expect(rows[1].errors.join()).toMatch(/Area slug "nope" not found/);
    expect(rows[2].status).toBe("invalid");
    expect(rows[2].errors.join()).toMatch(/Google Maps/);
  });

  it("detects duplicates against db and inside file", () => {
    const rows = previewPlaceImportRows(
      [
        { nameMy: "Same", categorySlug: "cafe", areaSlug: "downtown" },
        { nameMy: "New", categorySlug: "cafe", areaSlug: "downtown" },
        { nameMy: "New", categorySlug: "cafe", areaSlug: "downtown" },
        { nameMy: "Other", slug: "taken-slug", categorySlug: "cafe" },
      ],
      {
        categories,
        areas,
        existingPlaces: [
          { id: "p1", slug: "taken-slug", nameMy: "Old", areaId: null },
          { id: "p2", slug: "x", nameMy: "Same", areaId: "area-1" },
        ],
      },
    );

    expect(rows[0].status).toBe("duplicate");
    expect(rows[0].duplicateReason).toMatch(/already exists/);
    expect(rows[1].status).toBe("valid");
    expect(rows[2].status).toBe("duplicate");
    expect(rows[2].duplicateReason).toMatch(/Duplicate name and area in file/);
    expect(rows[3].status).toBe("duplicate");
    expect(rows[3].duplicateReason).toMatch(/Slug "taken-slug" already exists/);
  });
});
