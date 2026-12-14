/**
 * ShopNekt — shared utilities.
 *
 * Financial amounts are integer TZS whole units (never floats, never "cents").
 * See docs/SHOPNEKT_PRD.md §6 / TAD §12.
 */

/** Merge class names, dropping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Format an integer amount of Tanzania Shillings for display (e.g. "TZS 20,000").
 * Rejects non-integer or negative amounts to prevent float drift in pricing.
 */
export function formatTZS(amount: number): string {
  if (!Number.isInteger(amount)) {
    throw new Error(`formatTZS: amount must be an integer (got ${amount})`);
  }
  if (amount < 0) {
    // Availability: TZS amounts are non-negative by platform rule.
    throw new Error(`formatTZS: amount must be >= 0 (got ${amount})`);
  }
  return `TZS ${amount.toLocaleString("en-TZ")}`;
}

/** Compact display ("TZS 20k") for tight UI contexts. Returns "" for invalid input. */
export function formatTZSCompact(amount: number): string {
  if (!Number.isInteger(amount) || amount < 0) return "";
  if (amount >= 1_000_000) return `TZS ${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `TZS ${(amount / 1_000).toFixed(amount % 1_000 === 0 ? 0 : 1)}k`;
  return `TZS ${amount}`;
}

/** Safe date formatting — returns an ISO string or fallback when invalid. */
export function formatDate(value: string | Date | null | undefined, fallback = "—"): string {
  if (!value) return fallback;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleDateString("en-TZ", { year: "numeric", month: "short", day: "numeric" });
}

/** Strict integer check shared by all financial code paths. */
export function isValidTZS(amount: unknown): amount is number {
  return typeof amount === "number" && Number.isInteger(amount) && amount >= 0;
}
