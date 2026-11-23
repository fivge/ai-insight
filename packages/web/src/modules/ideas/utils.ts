export const MAX_IDEA_LENGTH = 5000;
export const MAX_IDEA_TAGS = 10;
export const MAX_IDEA_TAG_LENGTH = 50;
const IDEA_SUMMARY_LENGTH = 140;

export function getIdeaTagsValidationError(tags: string[]): string | null {
	if (tags.length > MAX_IDEA_TAGS) {
		return `An idea can have at most ${MAX_IDEA_TAGS} tags.`;
	}
	if (tags.some((tag) => !tag.trim())) {
		return "Tags cannot be empty.";
	}
	if (tags.some((tag) => tag.length > MAX_IDEA_TAG_LENGTH)) {
		return `Each tag must be at most ${MAX_IDEA_TAG_LENGTH} characters.`;
	}
	return null;
}

export function getIdeaValidationError(content: string): string | null {
	if (!content.trim()) {
		return "Idea content cannot be empty.";
	}

	if (content.length > MAX_IDEA_LENGTH) {
		return `Idea content cannot exceed ${MAX_IDEA_LENGTH} characters.`;
	}

	return null;
}

export function summarizeIdea(content: string): string {
	const summary = content.trim().replaceAll(/\s+/g, " ");

	if (summary.length <= IDEA_SUMMARY_LENGTH) {
		return summary;
	}

	return `${summary.slice(0, IDEA_SUMMARY_LENGTH - 1).trimEnd()}…`;
}

export function toDate(value: Date | string): Date {
	return value instanceof Date ? value : new Date(value);
}

export function formatIdeaDate(value: Date | string): string {
	return new Intl.DateTimeFormat(undefined, {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(toDate(value));
}
