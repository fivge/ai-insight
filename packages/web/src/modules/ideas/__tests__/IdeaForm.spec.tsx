import { Provider } from "@react-spectrum/s2/Provider";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { IdeaForm } from "../components/IdeaForm";

function renderForm(
	options: { initialTags?: string[]; isPending?: boolean } = {},
) {
	const onSubmit = vi.fn();
	const view = render(
		<Provider>
			<IdeaForm
				initialContent="A thought"
				submitLabel="Save"
				submitError={null}
				isPending={false}
				onSubmit={onSubmit}
				onCancel={vi.fn()}
				{...options}
			/>
		</Provider>,
	);
	const form = view.container.querySelector("form");
	if (!form) throw new Error("Form unavailable");
	return { onSubmit, submit: () => fireEvent.submit(form) };
}

describe("IdeaForm", () => {
	it("preserves tags containing commas and includes an unadded draft tag when saving", () => {
		const { submit, onSubmit } = renderForm({ initialTags: ["one, two"] });
		fireEvent.change(screen.getByRole("textbox", { name: "Add a tag" }), {
			target: { value: " 中文标签 " },
		});
		submit();
		expect(onSubmit).toHaveBeenCalledWith({
			content: "A thought",
			tags: ["one, two", "中文标签"],
		});
	});

	it("adds a tag with Enter without submitting or duplicating the tag", () => {
		const { submit, onSubmit } = renderForm({ initialTags: ["research"] });
		const input = screen.getByRole("textbox", { name: "Add a tag" });
		fireEvent.change(input, { target: { value: "research" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onSubmit).not.toHaveBeenCalled();
		submit();
		expect(onSubmit).toHaveBeenCalledWith({
			content: "A thought",
			tags: ["research"],
		});
	});

	it("blocks a save when the tag limit is exceeded", () => {
		const { submit, onSubmit } = renderForm({
			initialTags: Array.from({ length: 10 }, (_, index) => `tag${index}`),
		});
		fireEvent.change(screen.getByRole("textbox", { name: "Add a tag" }), {
			target: { value: "extra" },
		});
		submit();
		expect(onSubmit).not.toHaveBeenCalled();
		expect(screen.getByText("An idea can have at most 10 tags.")).toBeTruthy();
	});

	it("prevents another submission while a save is pending", () => {
		const { submit, onSubmit } = renderForm({ isPending: true });
		submit();
		expect(onSubmit).not.toHaveBeenCalled();
	});
});
