import { createFileRoute } from "@tanstack/react-router";
import { IdeaCreatePage } from "@/modules/ideas/pages/IdeaCreatePage";

export const Route = createFileRoute("/_authed/ideas/new")({
	component: IdeaCreatePage,
});
