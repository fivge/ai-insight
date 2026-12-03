import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, type ButtonVariant } from "../Button";
import { ToggleButton, type ToggleButtonVariant } from "../ToggleButton";
import { conflictingProperties } from "./atomic-classes";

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
