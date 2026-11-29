import { Provider } from "@react-spectrum/s2/Provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "../../../routes/_authed";

const { signOut, navigate, invalidate } = vi.hoisted(() => ({
	signOut: vi.fn(),
	navigate: vi.fn(),
	invalidate: vi.fn(),
}));

vi.mock("@/core/auth", () => ({
	DEFAULT_AUTH_REDIRECT: "/dashboard",
	hasAuthSession: vi.fn(),
	authClient: {
		useSession: () => ({
			data: { user: { id: "user-1", username: "alice" } },
		}),
		signOut,
	},
}));

vi.mock("@tanstack/react-router", () => ({
	createFileRoute: () => (options: unknown) => ({ options }),
	Link: ({ children }: { children: ReactNode }) => <span>{children}</span>,
	Outlet: () => <div data-testid="authed-outlet">Outlet Content</div>,
	redirect: vi.fn(),
	useNavigate: () => navigate,
	useRouter: () => ({ invalidate }),
}));

beforeEach(() => {
	vi.clearAllMocks();
	invalidate.mockResolvedValue(undefined);
});

function renderAuthedLayout() {
	const queryClient = new QueryClient();
	queryClient.setQueryData(
		["ideas", "ideasList"],
		[{ content: "Private idea" }],
	);
	const AuthedLayout = Route.options.component as ComponentType;
	render(
		<Provider>
			<QueryClientProvider client={queryClient}>
				<AuthedLayout />
			</QueryClientProvider>
		</Provider>,
	);
	return queryClient;
}

describe("AuthedLayout", () => {
	it("renders brand, user label, outlet, and signs out cleanly", async () => {
		signOut.mockResolvedValue({ error: null });
		const queryClient = renderAuthedLayout();

		expect(screen.getByText("AI Insight")).toBeTruthy();
		expect(screen.getByText("alice")).toBeTruthy();
		expect(screen.getByTestId("authed-outlet")).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Sign Out" }));

		await waitFor(() =>
			expect(navigate).toHaveBeenCalledWith({
				to: "/login",
				search: { redirect: "/dashboard" },
				replace: true,
			}),
		);
		expect(queryClient.getQueryData(["ideas", "ideasList"])).toBeUndefined();
	});

	it("shows error and keeps cache when sign out fails", async () => {
		signOut.mockResolvedValue({ error: { message: "Unable to sign out." } });
		const queryClient = renderAuthedLayout();

		fireEvent.click(screen.getByRole("button", { name: "Sign Out" }));

		await screen.findByText("Unable to sign out.");
		expect(queryClient.getQueryData(["ideas", "ideasList"])).toEqual([
			{ content: "Private idea" },
		]);
		expect(navigate).not.toHaveBeenCalled();
	});
});
