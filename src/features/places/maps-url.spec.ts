import { describe, expect, it } from "vitest";

import { distanceMeters, isAllowedGoogleMapsUrl, parseMapsCoords } from "./maps-url";

describe("parseMapsCoords", () => {
  it("uses the place pin, not the @ view center", () => {
    expect(
      parseMapsCoords(
        "https://www.google.com/maps/place/The+White+Cafe%E2%80%99/@20.4490034,99.8846161,539m/data=!3m1!1e3!4m14!1m7!3m6!1s0x30d68b83b2efbaa1:0x736f32ffcaa01b7b!2sThe+White+Cafe%E2%80%99!8m2!3d20.4493784!4d99.884606!16s%2Fg%2F11t4y_501p!3m5!1s0x30d68b83b2efbaa1:0x736f32ffcaa01b7b!8m2!3d20.4493784!4d99.884606!16s%2Fg%2F11t4y_501p?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
      ),
    ).toEqual({ latitude: 20.4493784, longitude: 99.884606 });
  });

  it("uses the last !3d!4d pair on a place URL", () => {
    expect(
      parseMapsCoords(
        "https://www.google.com/maps/place/X/@20.44,99.88,17z/data=!3m1!4b1!4m5!3m4!1sabc!8m2!3d20.111!4d99.222!16s%2Fg%2F11",
      ),
    ).toEqual({ latitude: 20.111, longitude: 99.222 });

    expect(
      parseMapsCoords(
        "https://www.google.com/maps/place/X/data=!3d20.111!4d99.222!8m2!3d20.333!4d99.444",
      ),
    ).toEqual({ latitude: 20.333, longitude: 99.444 });
  });

  it("accepts lat,lng in q/query params", () => {
    expect(parseMapsCoords("https://www.google.com/maps?q=20.4493784,99.884606")).toEqual({
      latitude: 20.4493784,
      longitude: 99.884606,
    });
    expect(parseMapsCoords("https://maps.google.com/?query=20.4493784,%2099.884606")).toEqual({
      latitude: 20.4493784,
      longitude: 99.884606,
    });
  });

  it("ignores query coords when query_place_id is present", () => {
    expect(
      parseMapsCoords(
        "https://www.google.com/maps/search/?api=1&query=20.4493784,99.884606&query_place_id=ChIJ",
      ),
    ).toBeNull();
  });

  it("returns null for short links and non-Google hosts", () => {
    expect(parseMapsCoords("https://maps.app.goo.gl/abc123")).toBeNull();
    expect(parseMapsCoords("https://example.com/maps/place/X!3d20!4d99")).toBeNull();
  });

  it("returns null for out-of-range or missing coordinates", () => {
    expect(parseMapsCoords("https://www.google.com/maps?q=91,99.884606")).toBeNull();
    expect(parseMapsCoords("https://www.google.com/maps?q=20.44,181")).toBeNull();
    expect(parseMapsCoords("https://www.google.com/maps/place/X/@20.44,99.88,17z")).toBeNull();
  });
});

describe("isAllowedGoogleMapsUrl", () => {
  it("accepts allowed Google Maps https hosts", () => {
    expect(isAllowedGoogleMapsUrl("https://www.google.com/maps/place/X")).toBe(true);
    expect(isAllowedGoogleMapsUrl("https://maps.app.goo.gl/abc123")).toBe(true);
  });

  it("rejects non-https or non-Google hosts", () => {
    expect(isAllowedGoogleMapsUrl("http://www.google.com/maps/place/X")).toBe(false);
    expect(isAllowedGoogleMapsUrl("https://evil.com/maps/place/X")).toBe(false);
  });
});

describe("distanceMeters", () => {
  it("returns near-zero for identical points and a reasonable distance otherwise", () => {
    expect(
      distanceMeters(
        { latitude: 20.4493784, longitude: 99.884606 },
        { latitude: 20.4493784, longitude: 99.884606 },
      ),
    ).toBe(0);
    const meters = distanceMeters(
      { latitude: 20.4490034, longitude: 99.8846161 },
      { latitude: 20.4493784, longitude: 99.884606 },
    );
    expect(meters).toBeGreaterThan(30);
    expect(meters).toBeLessThan(60);
  });
});
