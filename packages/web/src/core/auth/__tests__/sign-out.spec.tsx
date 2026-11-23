import { Provider } from "@react-spectrum/s2/Provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentType } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "../../../routes/about";

const { signOut, navigate, invalidate } = vi.hoisted(() => ({
	signOut: vi.fn(),
	navigate: vi.fn(),
	invalidate: vi.fn(),
}));
vi.mock("@/core/auth", () => ({
	DEFAULT_AUTH_REDIRECT: "/about",
	authClient: {
		useSession: () => ({ data: { user: { id: "user" } } }),
		signOut,
	},
}));
vi.mock("@/core/api", () => ({
	httpClient: {
		ideas: { ":id": { $get: () => Promise.resolve({ content: "Example" }) } },
	},
}));
vi.mock("@tanstack/react-router", () => ({
	createFileRoute: () => (options: unknown) => ({ options }),
	useNavigate: () => navigate,
	useRouter: () => ({ invalidate }),
}));

beforeEach(() => {
	vi.clearAllMocks();
	vi.spyOn(console, "log").mockImplementation(() => {});
	invalidate.mockResolvedValue(undefined);
});

function renderAbout() {
	const queryClient = new QueryClient();
	queryClient.setQueryData(
		["ideas", "ideasList"],
		[{ content: "Private idea" }],
	);
	const About = Route.options.component as ComponentType;
	render(
		<Provider>
			<QueryClientProvider client={queryClient}>
				<About />
			</QueryClientProvider>
		</Provider>,
	);
	return queryClient;
}

describe("sign out with cached ideas", () => {
	it("clears private data after successful sign out", async () => {
		signOut.mockResolvedValue({ error: null });
		const queryClient = renderAbout();
		fireEvent.click(screen.getByRole("button", { name: "Sign Out" }));
		await waitFor(() => expect(navigate).toHaveBeenCalled());
		expect(queryClient.getQueryData(["ideas", "ideasList"])).toBeUndefined();
	});

	it("retains the current user's data when sign out fails", async () => {
		signOut.mockResolvedValue({ error: { message: "Unable to sign out." } });
		const queryClient = renderAbout();
		fireEvent.click(screen.getByRole("button", { name: "Sign Out" }));
		await screen.findByText("Unable to sign out.");
		expect(queryClient.getQueryData(["ideas", "ideasList"])).toEqual([
			{ content: "Private idea" },
		]);
		expect(navigate).not.toHaveBeenCalled();
	});
});
