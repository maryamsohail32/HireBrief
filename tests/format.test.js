import { describe, expect, it } from "vitest";
import { formatDate, slugify } from "../src/lib/format.js";

describe("slugify", () => {
	it("lowercases and hyphenates a role title", () => {
		expect(slugify("Senior React Developer!")).toBe("senior-react-developer");
	});

	it("collapses repeated separators and trims edge hyphens", () => {
		expect(slugify("  Product -- Manager  ")).toBe("product-manager");
	});

	it("falls back to hirebrief when nothing slug-safe remains", () => {
		expect(slugify("!!!")).toBe("hirebrief");
		expect(slugify("")).toBe("hirebrief");
	});
});

describe("formatDate", () => {
	it("formats a valid date for display", () => {
		expect(formatDate("2026-12-29T12:00:00")).toContain("2026");
	});

	it("returns an empty string for missing or invalid dates", () => {
		expect(formatDate("")).toBe("");
		expect(formatDate("not-a-date")).toBe("");
	});
});
