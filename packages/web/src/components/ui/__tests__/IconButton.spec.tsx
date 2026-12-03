import { fireEvent, render, screen } from "@testing-library/react";
import { Heart } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { IconButton, type IconButtonVariant } from "../IconButton";
import { conflictsInTree } from "./atomic-classes";

const variants: IconButtonVariant[] = [
	"standard",
	"filled",
	"tonal",
	"outlined",
];

describe("IconButton", () => {
	it("renders a plain button named by aria-label", () => {
		const onClick = vi.fn();
		render(
			<IconButton aria-label="Favorite" onClick={onClick}>
				<Heart />
			</IconButton>,
		);
		const button = screen.getByRole("button", { name: "Favorite" });

		fireEvent.click(button);

		expect(onClick).toHaveBeenCalledOnce();
		expect(button.getAttribute("type")).toBe("button");
		expect(button.hasAttribute("aria-pressed")).toBe(false);
	});

	it("becomes a toggle when given pressed state", () => {
		const onPressedChange = vi.fn();
		render(
			<IconButton aria-label="Bookmark" onPressedChange={onPressedChange}>
				<Heart />
			</IconButton>,
		);
		const button = screen.getByRole("button", { name: "Bookmark" });
		expect(button.getAttribute("aria-pressed")).toBe("false");

		fireEvent.click(button);

		expect(onPressedChange).toHaveBeenCalledWith(true);
		expect(button.hasAttribute("data-pressed")).toBe(true);
	});

	it.each(variants)("composes %s without conflicting classes", (variant) => {
		const { container } = render(
			<>
				<IconButton aria-label="plain" variant={variant}>
					<Heart />
				</IconButton>
				<IconButton aria-label="toggle" variant={variant} defaultPressed>
					<Heart />
				</IconButton>
			</>,
		);
		expect(conflictsInTree(container)).toStrictEqual([]);
	});
});
