export type MapCoords = { latitude: number; longitude: number };

const GOOGLE_HOSTS = new Set(["google.com", "www.google.com", "maps.google.com"]);

export function isAllowedGoogleMapsHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host === "maps.app.goo.gl" || host.endsWith(".google.com") || GOOGLE_HOSTS.has(host);
}

export function isAllowedGoogleMapsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && isAllowedGoogleMapsHost(parsed.hostname);
  } catch {
    return false;
  }
}

function parseCoord(value: string, min: number, max: number): number | null {
  if (!/^-?\d+(?:\.\d+)?$/.test(value)) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

function parseLatLngPair(
  latValue: string | undefined,
  lngValue: string | undefined,
): MapCoords | null {
  if (latValue === undefined || lngValue === undefined) return null;
  const latitude = parseCoord(latValue, -90, 90);
  const longitude = parseCoord(lngValue, -180, 180);
  if (latitude === null || longitude === null) return null;
  return { latitude, longitude };
}

function parseLatLngText(value: string | null): MapCoords | null {
  if (!value) return null;
  const match = value.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  return parseLatLngPair(match[1], match[2]);
}

function lastPlacePin(pathname: string): MapCoords | null {
  // Google encodes place pins as ...!3d<lat>!4d<lng>...; use the last pair.
  const matches = [...pathname.matchAll(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/g)];
  const last = matches.at(-1);
  if (!last) return null;
  return parseLatLngPair(last[1], last[2]);
}

export function parseMapsCoords(url: string): MapCoords | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" || !isAllowedGoogleMapsHost(parsed.hostname)) return null;

  const pathname = parsed.pathname;
  if (pathname.startsWith("/maps/place/")) {
    return lastPlacePin(`${pathname}${parsed.search}`);
  }

  // Query coords are ambiguous when a place id is present, and short links can't be resolved.
  if (parsed.hostname.toLowerCase() === "maps.app.goo.gl") return null;
  if (parsed.searchParams.has("query_place_id")) return null;

  return (
    parseLatLngText(parsed.searchParams.get("q")) ??
    parseLatLngText(parsed.searchParams.get("query"))
  );
}

export function distanceMeters(a: MapCoords, b: MapCoords): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6_371_000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.min(1, Math.sqrt(h)));
}
