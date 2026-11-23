import { Provider } from "@react-spectrum/s2/Provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { IdeaPreviewPage } from "../pages/IdeaPreviewPage";

const { getThread, createReply, deleteRequest, navigate } = vi.hoisted(() => ({
	getThread: vi.fn(),
	createReply: vi.fn(),
	deleteRequest: vi.fn(),
	navigate: vi.fn(),
}));

vi.mock("@/core/api", () => ({
	httpClient: {
		ideas: {
			":id": {
				thread: { $get: getThread, $post: createReply },
				$delete: deleteRequest,
			},
		},
	},
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));

const root = {
	id: "root",
	content: "Root thought",
	tags: null,
	isThread: false,
	createdAt: "2026-09-30T00:00:00Z",
	updatedAt: "2026-09-30T00:00:00Z",
};
const reply = {
	...root,
	id: "reply",
	content: "Follow-up thought",
	isThread: true,
};

async function renderThread(ideaId = "root") {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	render(
		<Provider>
			<QueryClientProvider client={queryClient}>
				<IdeaPreviewPage ideaId={ideaId} />
			</QueryClientProvider>
		</Provider>,
	);
	await screen.findByText("Root thought");
}

beforeEach(() => {
	vi.clearAllMocks();
	getThread.mockResolvedValue([root, reply]);
	createReply.mockResolvedValue({ ...reply, id: "new-reply" });
	deleteRequest.mockResolvedValue({ id: ["root", "reply"] });
});

describe("IdeaPreviewPage", () => {
	it("posts to the root when adding a reply from a reply URL", async () => {
		await renderThread("reply");
		fireEvent.click(screen.getByRole("button", { name: "Add reply" }));
		fireEvent.change(screen.getByRole("textbox", { name: "Idea" }), {
			target: { value: "Another thought" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Add reply" }));
		await waitFor(() =>
			expect(createReply).toHaveBeenCalledWith({
				param: { id: "root" },
				json: { content: "Another thought", tags: [] },
			}),
		);
	});

	it("requires confirmation before cascading a root deletion", async () => {
		await renderThread();
		const rootEntry = screen.getAllByRole("article")[0];
		fireEvent.click(within(rootEntry).getByRole("button", { name: "Delete" }));
		const dialog = await screen.findByRole("alertdialog");
		expect(deleteRequest).not.toHaveBeenCalled();
		fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
		expect(deleteRequest).not.toHaveBeenCalled();
		fireEvent.click(within(rootEntry).getByRole("button", { name: "Delete" }));
		fireEvent.click(
			within(await screen.findByRole("alertdialog")).getByRole("button", {
				name: "Delete",
			}),
		);
		await waitFor(() =>
			expect(navigate).toHaveBeenCalledWith({
				to: "/dashboard",
				replace: true,
			}),
		);
		expect(deleteRequest).toHaveBeenCalledWith({ param: { id: "root" } });
	});

	it("returns to the root after deleting the reply being viewed", async () => {
		deleteRequest.mockResolvedValue({ id: ["reply"] });
		await renderThread("reply");
		fireEvent.click(
			within(screen.getAllByRole("article")[1]).getByRole("button", {
				name: "Delete",
			}),
		);
		fireEvent.click(
			within(await screen.findByRole("alertdialog")).getByRole("button", {
				name: "Delete",
			}),
		);
		await waitFor(() =>
			expect(navigate).toHaveBeenCalledWith({
				to: "/ideas/$ideaId",
				params: { ideaId: "root" },
				replace: true,
			}),
		);
	});

	it("keeps the thread visible and reports a failed deletion", async () => {
		deleteRequest.mockRejectedValue(new Error("Please try again."));
		await renderThread();
		fireEvent.click(
			within(screen.getAllByRole("article")[0]).getByRole("button", {
				name: "Delete",
			}),
		);
		fireEvent.click(
			within(await screen.findByRole("alertdialog")).getByRole("button", {
				name: "Delete",
			}),
		);
		await screen.findByText("Unable to delete idea");
		expect(screen.getByText("Root thought")).toBeTruthy();
		expect(navigate).not.toHaveBeenCalled();
	});
});
