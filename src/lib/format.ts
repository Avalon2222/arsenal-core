/** "Rp 2,500,000" for the English site. */
export function formatIDR(amount: number): string {
  return `Rp ${amount.toLocaleString("en-US")}`;
}

/** "Rp 2,5 jt" or "Rp 350 rb", the way prices are said in Indonesian. */
export function formatIDRShort(amount: number): string {
  if (amount >= 1_000_000) {
    const juta = amount / 1_000_000;
    return `Rp ${String(Number(juta.toFixed(2))).replace(".", ",")} jt`;
  }
  return `Rp ${Math.round(amount / 1000)} rb`;
}

/** "Rp 111,000" in English, "Rp 111.000" in Indonesian. */
export function formatPrice(lang: "en" | "id", amount: number): string {
  return lang === "id" ? `Rp ${amount.toLocaleString("id-ID")}` : formatIDR(amount);
}
