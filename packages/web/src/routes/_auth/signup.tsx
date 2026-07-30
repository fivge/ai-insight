import { createFileRoute } from "@tanstack/react-router";
import SignUpPage from "@/modules/auth/pages/SignUpPage";

export const Route = createFileRoute("/_auth/signup")({
	component: SignUpRoute,
});

function SignUpRoute() {
	const { redirect } = Route.useSearch();

	return <SignUpPage redirect={redirect} />;
}
