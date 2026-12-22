import { describe, expect, it } from "vitest";

import { createPlaceIssueSchema, createPublicSubmissionSchema } from "./reports-schema";

describe("createPlaceIssueSchema", () => {
  it("requires placeId and reason", () => {
    expect(
      createPlaceIssueSchema.safeParse({
        placeId: "p1",
        reason: "wrong_info",
        details: "This place moved to a new location.",
      }).success,
    ).toBe(true);

    expect(
      createPlaceIssueSchema.safeParse({
        reason: "wrong_info",
        details: "This place moved to a new location.",
      }).success,
    ).toBe(false);
  });
});

describe("createPublicSubmissionSchema", () => {
  it("accepts a new place suggestion with a place name", () => {
    expect(
      createPublicSubmissionSchema.safeParse({
        kind: "new_place",
        placeName: "Sunrise Cafe",
        details: "Near the market, open mornings. Google Maps: https://maps.example",
      }).success,
    ).toBe(true);
  });

  it("rejects a new place suggestion without a place name", () => {
    const result = createPublicSubmissionSchema.safeParse({
      kind: "new_place",
      details: "Near the market, open mornings.",
    });
    expect(result.success).toBe(false);
  });

  it("accepts an other message without placeId or reason", () => {
    expect(
      createPublicSubmissionSchema.safeParse({
        kind: "other",
        details: "Please add more cafes in this area.",
      }).success,
    ).toBe(true);
  });
});
