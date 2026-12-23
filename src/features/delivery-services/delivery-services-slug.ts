// Generates URL slugs from a delivery service name.

const MAX_BASE_LENGTH = 60;

function randomShortId(): string {
  return crypto.randomUUID().slice(0, 6);
}

export function slugifyDeliveryServiceName(name: string): string | null {
  const ascii = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const hyphenated = ascii.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!hyphenated) return null;
  const truncated = hyphenated.slice(0, MAX_BASE_LENGTH).replace(/-+$/g, "");
  return truncated || null;
}

function uniqueSlug(base: string, taken: Set<string>): string {
  if (!taken.has(base)) return base;
  let counter = 2;
  while (taken.has(`${base}-${counter}`)) counter += 1;
  return `${base}-${counter}`;
}

export function buildDeliveryServiceSlug(options: {
  name?: string | null;
  taken?: Set<string> | string[];
  fallbackId?: string;
}): string {
  const taken = new Set(options.taken ?? []);
  const base = options.name?.trim() ? slugifyDeliveryServiceName(options.name) : null;
  if (base) return uniqueSlug(base, taken);
  return uniqueSlug(`delivery-${options.fallbackId ?? randomShortId()}`, taken);
}
