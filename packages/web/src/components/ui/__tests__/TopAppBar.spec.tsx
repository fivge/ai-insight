import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TopAppBar } from "../TopAppBar";

function scrollWindowTo(y: number) {
	Object.defineProperty(window, "scrollY", { value: y, configurable: true });
	act(() => {
		window.dispatchEvent(new Event("scroll"));
	});
}

describe("TopAppBar", () => {
	afterEach(() => scrollWindowTo(0));

	it("renders the title as the page heading with slots", () => {
		render(
			<TopAppBar
				title="Ideas"
				navigation={<button type="button">Back</button>}
				actions={<button type="button">Sign out</button>}
			/>,
		);

		expect(
			screen.getByRole("heading", { level: 1, name: "Ideas" }),
		).toBeTruthy();
		expect(screen.getByRole("button", { name: "Back" })).toBeTruthy();
		expect(screen.getByRole("button", { name: "Sign out" })).toBeTruthy();
	});

	it("switches to the scrolled container colour once the page scrolls", () => {
		render(<TopAppBar title="Ideas" />);
		const bar = screen.getByRole("banner");
		expect(bar.hasAttribute("data-scrolled")).toBe(false);

		scrollWindowTo(120);
		expect(bar.hasAttribute("data-scrolled")).toBe(true);

		scrollWindowTo(0);
		expect(bar.hasAttribute("data-scrolled")).toBe(false);
	});

	it("lets the caller force the scrolled state", () => {
		render(<TopAppBar title="Ideas" scrolled />);

		expect(screen.getByRole("banner").hasAttribute("data-scrolled")).toBe(true);
	});
});
