export function normalizePakistaniPhone(raw: string): string {
  return raw.replace(/[\s()-]/g, "").trim();
}

export function isValidPakistaniMobile(raw: string): boolean {
  const cleaned = normalizePakistaniPhone(raw);
  return /^(?:\+?92|0)?3\d{9}$/.test(cleaned);
}
