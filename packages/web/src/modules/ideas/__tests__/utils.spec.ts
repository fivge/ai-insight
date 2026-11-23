import { describe, expect, it } from "vitest";
import {
	getIdeaTagsValidationError,
	getIdeaValidationError,
	MAX_IDEA_LENGTH,
	MAX_IDEA_TAG_LENGTH,
	MAX_IDEA_TAGS,
	summarizeIdea,
} from "../utils";

describe("idea utilities", () => {
	it("validates optional tags at the API boundaries", () => {
		expect(getIdeaTagsValidationError([])).toBeNull();
		expect(
			getIdeaTagsValidationError(
				Array.from({ length: MAX_IDEA_TAGS }, () =>
					"a".repeat(MAX_IDEA_TAG_LENGTH),
				),
			),
		).toBeNull();
		expect(
			getIdeaTagsValidationError(
				Array.from({ length: MAX_IDEA_TAGS + 1 }, () => "tag"),
			),
		).not.toBeNull();
		expect(
			getIdeaTagsValidationError(["a".repeat(MAX_IDEA_TAG_LENGTH + 1)]),
		).not.toBeNull();
		expect(getIdeaTagsValidationError([" "])).not.toBeNull();
		expect(getIdeaTagsValidationError(["one, two", "中文标签"])).toBeNull();
	});
	it("rejects empty and whitespace-only content", () => {
		expect(getIdeaValidationError("")).toBe("Idea content cannot be empty.");
		expect(getIdeaValidationError(" \n\t ")).toBe(
			"Idea content cannot be empty.",
		);
	});

	it("accepts content up to the API limit", () => {
		expect(getIdeaValidationError("a".repeat(MAX_IDEA_LENGTH))).toBeNull();
		expect(getIdeaValidationError("a".repeat(MAX_IDEA_LENGTH + 1))).toBe(
			`Idea content cannot exceed ${MAX_IDEA_LENGTH} characters.`,
		);
	});

	it("normalizes whitespace in list summaries", () => {
		expect(summarizeIdea("  First line\n\nSecond   line  ")).toBe(
			"First line Second line",
		);
	});

	it("truncates long summaries", () => {
		const summary = summarizeIdea("a".repeat(200));

		expect(summary).toHaveLength(140);
		expect(summary.endsWith("…")).toBe(true);
	});
});
