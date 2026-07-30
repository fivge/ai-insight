import { describe, expect, it } from "vitest";
import { DEFAULT_AUTH_REDIRECT, sanitizeAuthRedirect } from "../redirect";

describe("sanitizeAuthRedirect", () => {
	it("should preserve valid internal paths, searches, and hashes", () => {
		expect(sanitizeAuthRedirect("/dashboard?view=recent#idea")).toBe(
			"/dashboard?view=recent#idea",
		);
	});

	it.each([
		undefined,
		null,
		"",
		"dashboard",
		"https://example.com/dashboard",
		"//example.com/dashboard",
		"/\\example.com/dashboard",
	])("should reject unsafe redirect value %s", (redirect) => {
		expect(sanitizeAuthRedirect(redirect)).toBe(DEFAULT_AUTH_REDIRECT);
	});
});
