import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FilterChip } from "../FilterChip";
import { conflictsInTree } from "./atomic-classes";

describe("FilterChip", () => {
	it("toggles selection and exposes it to assistive tech", () => {
		const onPressedChange = vi.fn();
		render(<FilterChip onPressedChange={onPressedChange}>roadmap</FilterChip>);
		const chip = screen.getByRole("button", { name: "roadmap" });

		expect(chip.getAttribute("aria-pressed")).toBe("false");

		fireEvent.click(chip);

		expect(onPressedChange).toHaveBeenCalledWith(true);
		expect(chip.getAttribute("aria-pressed")).toBe("true");
		// The checkmark is decorative; the name stays the label only.
		expect(chip.querySelector("[aria-hidden=true] svg")).not.toBeNull();
	});

	it("ignores clicks while disabled", () => {
		const onPressedChange = vi.fn();
		render(
			<FilterChip disabled onPressedChange={onPressedChange}>
				archived
			</FilterChip>,
		);

		fireEvent.click(screen.getByRole("button", { name: "archived" }));

		expect(onPressedChange).not.toHaveBeenCalled();
	});

	it("composes without conflicting classes", () => {
		const { container } = render(
			<>
				<FilterChip>one</FilterChip>
				<FilterChip defaultPressed>two</FilterChip>
			</>,
		);
		expect(conflictsInTree(container)).toStrictEqual([]);
	});
});
