/** Storefront money. Amounts are already in birr; this only formats them. */
export function formatETB(amount: number | string) {
  const n = typeof amount === "number" ? amount : Number(String(amount).replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n)) return "ETB";
  return `ETB ${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}
