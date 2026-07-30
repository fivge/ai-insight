export const DEFAULT_AUTH_REDIRECT = "/dashboard";

const INTERNAL_URL_BASE = "https://ai-insight.local";

export function sanitizeAuthRedirect(value: unknown): string {
	if (typeof value !== "string") {
		return DEFAULT_AUTH_REDIRECT;
	}

	const redirect = value.trim();

	if (
		!redirect.startsWith("/") ||
		redirect.startsWith("//") ||
		redirect.includes("\\")
	) {
		return DEFAULT_AUTH_REDIRECT;
	}

	try {
		const url = new URL(redirect, INTERNAL_URL_BASE);

		if (url.origin !== INTERNAL_URL_BASE) {
			return DEFAULT_AUTH_REDIRECT;
		}

		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return DEFAULT_AUTH_REDIRECT;
	}
}
