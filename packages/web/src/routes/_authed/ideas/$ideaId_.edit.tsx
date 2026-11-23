import { createFileRoute } from "@tanstack/react-router";
import { IdeaEditPage } from "@/modules/ideas/pages/IdeaEditPage";

export const Route = createFileRoute("/_authed/ideas/$ideaId_/edit")({
	component: IdeaEditRoute,
});

function IdeaEditRoute() {
	const { ideaId } = Route.useParams();

	return <IdeaEditPage ideaId={ideaId} />;
}
