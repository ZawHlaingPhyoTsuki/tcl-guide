export function normalizeEmail(email: string) {
  return email.trim().normalize("NFC").toLowerCase();
}

export function isAdminEmail(email: string, adminEmail: string) {
  return normalizeEmail(email) === normalizeEmail(adminEmail);
}
