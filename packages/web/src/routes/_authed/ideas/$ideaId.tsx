import { createFileRoute } from "@tanstack/react-router";
import { IdeaPreviewPage } from "@/modules/ideas/pages/IdeaPreviewPage";

export const Route = createFileRoute("/_authed/ideas/$ideaId")({
	component: IdeaPreviewRoute,
});

function IdeaPreviewRoute() {
	const { ideaId } = Route.useParams();

	return <IdeaPreviewPage key={ideaId} ideaId={ideaId} />;
}
