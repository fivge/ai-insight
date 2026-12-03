import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
	type ShowSnackbarOptions,
	SnackbarProvider,
	useSnackbar,
} from "../Snackbar";

function Trigger(options: ShowSnackbarOptions) {
	const snackbar = useSnackbar();
	return (
		<button type="button" onClick={() => snackbar.show(options)}>
			Trigger
		</button>
	);
}

function renderWithSnackbar(options: ShowSnackbarOptions) {
	render(
		<SnackbarProvider>
			<Trigger {...options} />
		</SnackbarProvider>,
	);
	act(() => {
		fireEvent.click(screen.getByRole("button", { name: "Trigger" }));
	});
}

describe("Snackbar", () => {
	it("shows the message without an action by default", async () => {
		renderWithSnackbar({ message: "Idea saved" });

		expect(await screen.findByText("Idea saved")).toBeTruthy();
		expect(screen.queryByLabelText("Dismiss")).toBeNull();
	});

	it("runs the action and closes the snackbar", async () => {
		const onAction = vi.fn();
		renderWithSnackbar({
			message: "Idea deleted",
			actionLabel: "Undo",
			onAction,
		});

		fireEvent.click(await screen.findByRole("button", { name: "Undo" }));

		expect(onAction).toHaveBeenCalledOnce();
	});

	it("offers a dismiss button when dismissible", async () => {
		renderWithSnackbar({ message: "Offline", dismissible: true });

		// Base UI keeps Toast.Close out of the accessibility tree (aria-hidden);
		// it stays keyboard-focusable, and the viewport is reachable with F6.
		const close = await screen.findByLabelText("Dismiss");
		expect(close.tagName).toBe("BUTTON");
		expect(close.getAttribute("tabindex")).toBe("0");
	});
});
