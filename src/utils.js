export function formatMoney(value, currency = "EGP", locale = "ar-EG") {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  const n = Number(value);
  const hasDecimals = Math.abs(n % 1) > 1e-9;
  const digits = hasDecimals ? 3 : 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(n);
}

export function normalizeText(s) {
  return (s ?? "")
    .toString()
    .toLowerCase()
    .replace(/[\u064B-\u065F]/g, "") // tashkeel
    .replace(/\s+/g, " ")
    .trim();
}
