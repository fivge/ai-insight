import { ProgressCircle } from "@react-spectrum/s2/ProgressCircle";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { queries } from "@/core/queries";
import { updateIdea } from "../api";
import { IdeaError } from "../components/IdeaError";
import { IdeaForm } from "../components/IdeaForm";
import { IdeaPage } from "../components/IdeaPage";

type IdeaEditPageProps = {
	ideaId: string;
};

export function IdeaEditPage({ ideaId }: IdeaEditPageProps) {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const query = useQuery({
		...queries.ideas.ideasById(ideaId),
		refetchOnMount: true,
	});
	const mutation = useMutation({
		mutationFn: (input: Parameters<typeof updateIdea>[1]) =>
			updateIdea(ideaId, input),
		onSuccess: async (idea) => {
			queryClient.setQueryData(queries.ideas.ideasById(idea.id).queryKey, idea);
			await queryClient.invalidateQueries({
				queryKey: queries.ideas.ideasList.queryKey,
			});
			await queryClient.invalidateQueries({
				queryKey: queries.ideas.ideaThreadById._def,
			});
			await navigate({
				to: "/ideas/$ideaId",
				params: { ideaId },
				replace: true,
			});
		},
	});

	const returnToPreview = () =>
		navigate({
			to: "/ideas/$ideaId",
			params: { ideaId },
		});

	if (query.isPending) {
		return (
			<IdeaPage title="Edit idea">
				<div
					className={style({
						minHeight: 320,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					})}
				>
					<ProgressCircle aria-label="Loading idea" isIndeterminate />
				</div>
			</IdeaPage>
		);
	}

	if (query.isError) {
		return (
			<IdeaPage title="Edit idea">
				<IdeaError
					title="Idea unavailable"
					message={
						query.error.message ||
						"This idea does not exist or you cannot access it."
					}
					actionLabel="Back to ideas"
					onAction={() => void navigate({ to: "/dashboard" })}
				/>
			</IdeaPage>
		);
	}

	return (
		<IdeaPage
			title="Edit idea"
			description="Update the plain-text content of your idea."
		>
			<IdeaForm
				key={ideaId}
				initialContent={query.data.content}
				initialTags={query.data.tags ?? []}
				submitLabel="Save changes"
				isPending={mutation.isPending}
				submitError={mutation.error?.message ?? null}
				onSubmit={(input) => mutation.mutate(input)}
				onCancel={() => void returnToPreview()}
			/>
		</IdeaPage>
	);
}
