import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Card, type CardVariant } from "../Card";
import { conflictsInTree } from "./atomic-classes";

const variants: CardVariant[] = ["elevated", "filled", "outlined"];

describe("Card", () => {
	it("renders a div by default and keeps caller attributes", () => {
		render(
			<Card data-testid="card" aria-label="Summary">
				Body
			</Card>,
		);
		const card = screen.getByTestId("card");

		expect(card.tagName).toBe("DIV");
		expect(card.getAttribute("aria-label")).toBe("Summary");
		expect(card.textContent).toBe("Body");
	});

	it("renders through `render` as an interactive button", () => {
		const onClick = vi.fn();
		render(
			<Card interactive render={<button type="button" />} onClick={onClick}>
				Open idea
			</Card>,
		);
		const button = screen.getByRole("button", { name: "Open idea" });

		fireEvent.click(button);

		expect(onClick).toHaveBeenCalledOnce();
		// State layer + focus ring are only added for interactive cards.
		expect(button.classList.contains("isolation_isolate")).toBe(true);
	});

	it("merges a caller className with the card styles", () => {
		render(
			<Card data-testid="card" className="custom-layout">
				Body
			</Card>,
		);
		const card = screen.getByTestId("card");

		expect(card.classList.contains("custom-layout")).toBe(true);
		expect(card.classList.contains("bdr_md")).toBe(true);
	});

	it.each(variants)("composes %s without conflicting classes", (variant) => {
		const { container } = render(
			<>
				<Card variant={variant}>static</Card>
				<Card variant={variant} interactive render={<button type="button" />}>
					interactive
				</Card>
			</>,
		);
		expect(conflictsInTree(container)).toStrictEqual([]);
	});
});
