import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ToggleButton } from "../ToggleButton";

describe("ToggleButton", () => {
	it("toggles its selected state and reports it", () => {
		const onPressedChange = vi.fn();
		render(
			<ToggleButton onPressedChange={onPressedChange}>Favorite</ToggleButton>,
		);
		const button = screen.getByRole("button", { name: "Favorite" });

		expect(button.getAttribute("aria-pressed")).toBe("false");
		expect(button.hasAttribute("data-pressed")).toBe(false);

		fireEvent.click(button);

		expect(onPressedChange).toHaveBeenCalledWith(true);
		expect(button.getAttribute("aria-pressed")).toBe("true");
		// `data-pressed` drives the selected colours and the shape morph.
		expect(button.hasAttribute("data-pressed")).toBe(true);
	});

	it("respects the controlled state and disabled flag", () => {
		const onPressedChange = vi.fn();
		render(
			<ToggleButton pressed disabled onPressedChange={onPressedChange}>
				Bold
			</ToggleButton>,
		);
		const button = screen.getByRole("button", { name: "Bold" });

		fireEvent.click(button);

		expect(onPressedChange).not.toHaveBeenCalled();
		expect(button.getAttribute("aria-pressed")).toBe("true");
		expect((button as HTMLButtonElement).disabled).toBe(true);
	});
});
