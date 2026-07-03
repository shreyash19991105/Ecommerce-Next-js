import { describe, expect, it } from "vitest";

import {
  discountPercent,
  formatCurrency,
  fromMinorUnits,
  getInitials,
  slugify,
  toMinorUnits,
  truncate,
} from "./format";

describe("format utils", () => {
  it("formats INR currency", () => {
    // ₹ = ₹. Non-breaking spaces vary by ICU, so assert on digits.
    expect(formatCurrency(1499)).toContain("1,499");
    expect(formatCurrency(1499)).toContain("₹");
  });

  it("converts to and from minor units", () => {
    expect(toMinorUnits(19.99)).toBe(1999);
    expect(fromMinorUnits(1999)).toBeCloseTo(19.99);
  });

  it("computes discount percentage", () => {
    expect(discountPercent(1000, 750)).toBe(25);
    expect(discountPercent(1000, 1000)).toBe(0);
    expect(discountPercent(0, 0)).toBe(0);
  });

  it("slugifies strings", () => {
    expect(slugify("Nike Air Max 270!!")).toBe("nike-air-max-270");
    expect(slugify("  Hello   World  ")).toBe("hello-world");
  });

  it("truncates long text", () => {
    expect(truncate("hello world", 5)).toBe("hello…");
    expect(truncate("hi", 5)).toBe("hi");
  });

  it("derives initials", () => {
    expect(getInitials("John Doe")).toBe("JD");
    expect(getInitials("")).toBe("U");
    expect(getInitials(null)).toBe("U");
  });
});
