/** The sums behind the calculators and documents. Plain numbers in, plain numbers out. */

/* ---------- cost and selling price ---------- */

export type Ingredient = { price: number; pack: number; used: number };

export type CostInput = {
  ingredients: Ingredient[];
  /** How many portions the amounts above make. */
  yield: number;
  /** Rent, wages and power in a month, and the portions sold in it. */
  monthly: number;
  sold: number;
  /** Share of the selling price that should be left over, 0 to 95. */
  margin: number;
  /** Share of the selling price a delivery app keeps, 0 to 60. */
  commission: number;
  /** Prices go up to the next multiple of this. */
  step: number;
};

export type Cost = {
  ingredient: number;
  overhead: number;
  full: number;
  /** Null when margin and commission leave nothing to cover the cost with. */
  shop: Price | null;
  app: Price | null;
  /** Portions a month at which the monthly costs are covered, at the shop price. */
  breakEven: number | null;
};

export type Price = { exact: number; rounded: number; profit: number; margin: number };

export const ingredientCost = ({ price, pack, used }: Ingredient) => (pack > 0 ? (price / pack) * used : 0);

/** Up to the next step. A cent of floating point dust does not count as being over. */
export const roundUp = (value: number, step: number) => (step > 0 ? Math.ceil(Math.round((value / step) * 1e6) / 1e6) * step : value);

export function costPrice(input: CostInput): Cost {
  const ingredient = input.ingredients.reduce((sum, item) => sum + ingredientCost(item), 0) / Math.max(input.yield, 1);
  const overhead = input.sold > 0 ? input.monthly / input.sold : 0;
  const full = ingredient + overhead;
  const price = (commission: number): Price | null => {
    const left = 1 - input.margin / 100 - commission / 100;
    if (left <= 0.001 || full <= 0) return null;
    const exact = full / left;
    const rounded = roundUp(exact, input.step);
    const profit = rounded * (1 - commission / 100) - full;
    return { exact, rounded, profit, margin: (profit / rounded) * 100 };
  };
  const shop = price(0);
  const perPortion = shop ? shop.rounded - ingredient : 0;
  return {
    ingredient,
    overhead,
    full,
    shop,
    app: input.commission > 0 ? price(input.commission) : null,
    breakEven: shop && input.monthly > 0 && perPortion > 0 ? Math.ceil(Math.round((input.monthly / perPortion) * 1e6) / 1e6) : null,
  };
}

/* ---------- discount ---------- */

/** VAT as it is charged in Indonesia on ordinary goods: 12% of eleven twelfths of the price. */
export const PPN = 11;

export type Discounted = { off: number; net: number; tax: number; total: number; percent: number };

/** One discount after the other, then tax on what is left. */
export function discounted(price: number, percents: number[], tax = 0): Discounted {
  const net = percents.reduce((value, percent) => value * (1 - Math.min(Math.max(percent, 0), 100) / 100), price);
  const added = (net * tax) / 100;
  return { off: price - net, net, tax: added, total: net + added, percent: price > 0 ? (1 - net / price) * 100 : 0 };
}

/** How large the discount was. Negative when the price went up. */
export const percentOff = (before: number, after: number) => (before > 0 ? (1 - after / before) * 100 : 0);

/** The price before a discount, from the price that was paid. */
export const priceBefore = (paid: number, percent: number) => (percent < 100 ? paid / (1 - percent / 100) : 0);

/* ---------- invoice ---------- */

export type Line = { text: string; quantity: number; price: number };

export type Totals = { subtotal: number; discount: number; tax: number; total: number; due: number };

/** Every amount is rounded the way it is printed, so the lines on paper always add up. */
export function invoiceTotals(lines: Line[], { discount = 0, tax = 0, paid = 0, decimals = 0 }: { discount?: number; tax?: number; paid?: number; decimals?: number }): Totals {
  const round = (value: number) => Math.round((value + Number.EPSILON) * 10 ** decimals) / 10 ** decimals;
  const subtotal = round(lines.reduce((sum, line) => sum + round(line.quantity * line.price), 0));
  const off = round((subtotal * Math.min(discount, 100)) / 100);
  const added = round(((subtotal - off) * tax) / 100);
  const total = round(subtotal - off + added);
  return { subtotal, discount: off, tax: added, total, due: round(total - paid) };
}

/** INV/2027/01/001: year, month and a running number. */
export const documentNumber = (prefix: string, date: string, count = 1) => `${prefix}/${date.slice(0, 4)}/${date.slice(5, 7)}/${String(count).padStart(3, "0")}`;

/** An ISO date some days later. */
export function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}
