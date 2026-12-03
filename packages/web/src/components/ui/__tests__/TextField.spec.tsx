import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TextArea } from "../TextArea";
import { TextField } from "../TextField";
import { conflictsInTree } from "./atomic-classes";

describe("TextField", () => {
	it("labels the input and reports value changes", () => {
		const onValueChange = vi.fn();
		render(<TextField label="Email" required onValueChange={onValueChange} />);
		// The decorative asterisk and the outline legend stay out of the name.
		const input = screen.getByRole("textbox", { name: "Email" });

		fireEvent.change(input, { target: { value: "a@b.c" } });

		expect(onValueChange).toHaveBeenCalledWith("a@b.c", expect.anything());
	});

	it("always sets a placeholder so the label can float via CSS", () => {
		render(
			<>
				<TextField label="Plain" />
				<TextField label="Hinted" placeholder="e.g. roadmap" />
			</>,
		);

		expect(
			screen
				.getByRole("textbox", { name: "Plain" })
				.getAttribute("placeholder"),
		).toBe(" ");
		expect(
			screen
				.getByRole("textbox", { name: "Hinted" })
				.getAttribute("placeholder"),
		).toBe("e.g. roadmap");
	});

	it("shows the error message as supporting text", () => {
		render(<TextField label="Tag" errorMessage="Too long" />);
		const input = screen.getByRole("textbox", { name: "Tag" });

		expect(input.getAttribute("aria-invalid")).toBe("true");
		expect(screen.getByText("Too long")).toBeTruthy();
	});

	it("keeps the outline notch hidden from assistive tech", () => {
		const { container } = render(<TextField label="Name" />);
		const fieldset = container.querySelector("fieldset");

		expect(fieldset?.getAttribute("aria-hidden")).toBe("true");
		expect(screen.queryByRole("group")).toBeNull();
	});

	it("composes every tone without conflicting classes", () => {
		const { container } = render(
			<>
				<TextField label="default" size="lg" />
				<TextField label="invalid" isInvalid />
				<TextField label="disabled" disabled />
				<TextArea label="notes" />
				<TextArea label="notes invalid" errorMessage="Required" />
			</>,
		);
		expect(conflictsInTree(container)).toStrictEqual([]);
	});
});

describe("TextArea", () => {
	it("labels the textarea and keeps a placeholder for float detection", () => {
		render(<TextArea label="Idea" defaultValue="Draft" />);
		const textarea = screen.getByRole("textbox", { name: "Idea" });

		expect(textarea.tagName).toBe("TEXTAREA");
		expect(textarea.getAttribute("placeholder")).toBe(" ");
		expect((textarea as HTMLTextAreaElement).value).toBe("Draft");
	});
});
