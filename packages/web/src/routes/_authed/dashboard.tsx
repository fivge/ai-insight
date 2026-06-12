import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/dashboard")({
	component: DashboardComponent,
});

function DashboardComponent() {
	return (
		<div>
			<h1>Welcome!</h1>
		</div>
	);
}
