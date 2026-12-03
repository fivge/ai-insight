import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, type ButtonVariant } from "../Button";
import { ToggleButton, type ToggleButtonVariant } from "../ToggleButton";

/**
 * Panda emits one atomic class per property/value (`bd-c_transparent`). When
 * two composed recipes set the same property, which one wins depends on
 * stylesheet order rather than intent (this hid the Outlined button border).
 * Returns properties that carry more than one unconditional atomic class.
 */
function conflictingProperties(element: HTMLElement) {
	const byProperty = new Map<string, string[]>();
	for (const className of element.classList) {
		if (className.includes(":")) continue;
		const separator = className.indexOf("_");
		if (separator < 0) continue;
		const property = className.slice(0, separator);
		byProperty.set(property, [...(byProperty.get(property) ?? []), className]);
	}
	return [...byProperty.values()].filter((classes) => classes.length > 1);
}

const buttonVariants: ButtonVariant[] = [
	"primary",
	"tonal",
	"secondary",
	"danger",
	"ghost",
];
const toggleVariants: ToggleButtonVariant[] = ["filled", "tonal", "outlined"];

describe("Button styles", () => {
	it.each(buttonVariants)(
		"composes %s without conflicting atomic classes",
		(variant) => {
			render(<Button variant={variant}>{variant}</Button>);
			expect(
				conflictingProperties(screen.getByRole("button", { name: variant })),
			).toStrictEqual([]);
		},
	);

	it("gives the outlined (secondary) button its MD3 outline colour", () => {
		render(<Button variant="secondary">Outlined</Button>);
		const button = screen.getByRole("button", { name: "Outlined" });
		expect(button.classList.contains("bd-c_md.outlineVariant")).toBe(true);
		expect(button.classList.contains("bd-c_transparent")).toBe(false);
	});

	it.each(toggleVariants)(
		"composes the %s toggle without conflicting atomic classes",
		(variant) => {
			render(<ToggleButton variant={variant}>{variant}</ToggleButton>);
			expect(
				conflictingProperties(screen.getByRole("button", { name: variant })),
			).toStrictEqual([]);
		},
	);
});
