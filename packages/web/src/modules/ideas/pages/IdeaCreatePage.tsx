import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { queries } from "@/core/queries";
import { createIdea } from "../api";
import { IdeaForm } from "../components/IdeaForm";
import { IdeaPage } from "../components/IdeaPage";

export function IdeaCreatePage() {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const mutation = useMutation({
		mutationFn: createIdea,
		onSuccess: async (idea) => {
			queryClient.setQueryData(queries.ideas.ideasById(idea.id).queryKey, idea);
			await queryClient.invalidateQueries({
				queryKey: queries.ideas.ideasList.queryKey,
			});
			await navigate({
				to: "/ideas/$ideaId",
				params: { ideaId: idea.id },
				replace: true,
			});
		},
	});

	return (
		<IdeaPage
			title="New idea"
			description="Capture the thought in plain text. You can refine it later."
		>
			<IdeaForm
				submitLabel="Create idea"
				isPending={mutation.isPending}
				submitError={mutation.error?.message ?? null}
				onSubmit={(input) => mutation.mutate(input)}
				onCancel={() => void navigate({ to: "/dashboard" })}
			/>
		</IdeaPage>
	);
}
