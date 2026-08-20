const UZ_OPERATOR_PREFIXES = new Set([
  "33",
  "50",
  "55",
  "61",
  "62",
  "65",
  "66",
  "67",
  "69",
  "70",
  "71",
  "72",
  "73",
  "74",
  "75",
  "76",
  "77",
  "78",
  "79",
  "88",
  "90",
  "91",
  "93",
  "94",
  "95",
  "97",
  "98",
  "99",
]);

export function normalizeUzPhone(input: string): string | null {
  if (!input) return null;

  const cleaned = input.replace(/[\s\-().,]/g, "");

  const intl = cleaned.match(/^(?:\+?998)?(\d{9})$/);
  if (!intl) return null;

  const digits = intl[1];
  if (!UZ_OPERATOR_PREFIXES.has(digits.slice(0, 2))) return null;

  return `+998${digits}`;
}

export function formatUzPhoneForDisplay(phone: string): string {
  const match = phone.match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/);
  if (!match) return phone;
  return `+998 (${match[1]}) ${match[2]}-${match[3]}-${match[4]}`;
}
