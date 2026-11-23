import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// JSDOM does not implement the layout APIs used by S2's responsive fields.
vi.stubGlobal(
	"ResizeObserver",
	class {
		observe() {}
		unobserve() {}
		disconnect() {}
	},
);

Object.defineProperty(window, "matchMedia", {
	writable: true,
	value: (media: string) => ({
		matches: false,
		media,
		onchange: null,
		addListener() {},
		removeListener() {},
		addEventListener() {},
		removeEventListener() {},
		dispatchEvent: () => false,
	}),
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});
