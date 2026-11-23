import { createFileRoute } from "@tanstack/react-router";
import { IdeaListPage } from "@/modules/ideas/pages/IdeaListPage";

export const Route = createFileRoute("/_authed/dashboard")({
	component: IdeaListPage,
});
