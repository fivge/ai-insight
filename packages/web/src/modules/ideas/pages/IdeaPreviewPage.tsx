import { css } from "@styled-system/css";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Alert, Button, Spinner } from "@/components/ui";
import { queries } from "@/core/queries";
import { createIdeaThread, deleteIdea, type IdeaInput } from "../api";
import { IdeaEntry } from "../components/IdeaEntry";
import { IdeaError } from "../components/IdeaError";
import { IdeaForm } from "../components/IdeaForm";
import { IdeaPage } from "../components/IdeaPage";

export function IdeaPreviewPage({ ideaId }: { ideaId: string }) {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const [isReplying, setIsReplying] = useState(false);
	const query = useQuery({
		...queries.ideas.ideaThreadById(ideaId),
		refetchOnMount: true,
	});
	// The thread endpoint resolves a reply ID to its root, keeping replies two levels deep.
	const root = query.data?.find((idea) => !idea.isThread);
	const replyMutation = useMutation({
		mutationFn: (input: IdeaInput) => {
			if (!root) throw new Error("Root idea unavailable.");
			return createIdeaThread(root.id, input);
		},
		onSuccess: async (idea) => {
			queryClient.setQueryData(queries.ideas.ideasById(idea.id).queryKey, idea);
			setIsReplying(false);
			await queryClient.invalidateQueries({
				queryKey: queries.ideas.ideaThreadById._def,
			});
		},
	});
	const deleteMutation = useMutation({
		mutationFn: deleteIdea,
		onSuccess: async ({ id: deletedIds }) => {
			for (const id of deletedIds) {
				queryClient.removeQueries({
					queryKey: queries.ideas.ideasById(id).queryKey,
				});
			}
			if (deletedIds.includes(ideaId)) {
				if (root && !deletedIds.includes(root.id)) {
					await navigate({
						to: "/ideas/$ideaId",
						params: { ideaId: root.id },
						replace: true,
					});
				} else {
					await navigate({ to: "/dashboard", replace: true });
				}
			}
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: queries.ideas.ideasList.queryKey,
				}),
				queryClient.invalidateQueries({
					queryKey: queries.ideas.ideaThreadById._def,
				}),
			]);
		},
	});

	if (query.isPending) {
		return (
			<IdeaPage title="Idea thread">
				<div
					className={css({
						minHeight: "320px",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					})}
				>
					<Spinner label="Loading thread" size="lg" />
				</div>
			</IdeaPage>
		);
	}
	if (query.isError || !root) {
		return (
			<IdeaPage title="Idea thread">
				<IdeaError
					title="Idea unavailable"
					message={
						query.error?.message ||
						"This idea does not exist or you cannot access it."
					}
					actionLabel="Back to ideas"
					onAction={() => void navigate({ to: "/dashboard" })}
				/>
			</IdeaPage>
		);
	}

	const replies = query.data.filter((idea) => idea.isThread);
	return (
		<IdeaPage
			title="Idea thread"
			description={`${replies.length} ${replies.length === 1 ? "reply" : "replies"}`}
			actions={
				<Button
					variant="secondary"
					onClick={() => void navigate({ to: "/dashboard" })}
				>
					All ideas
				</Button>
			}
		>
			{deleteMutation.isError && (
				<Alert title="Unable to delete idea" autoFocus>
					{deleteMutation.error.message}
				</Alert>
			)}
			<IdeaEntry
				idea={root}
				isDeleting={deleteMutation.isPending || replyMutation.isPending}
				onDelete={(id) => deleteMutation.mutate(id)}
			/>
			<section
				aria-label="Replies"
				className={css({
					display: "flex",
					flexDirection: "column",
					gap: "16px",
				})}
			>
				{replies.map((idea) => (
					<IdeaEntry
						key={idea.id}
						idea={idea}
						isDeleting={deleteMutation.isPending || replyMutation.isPending}
						onDelete={(id) => deleteMutation.mutate(id)}
					/>
				))}
				{replies.length === 0 && (
					<p
						className={css({
							fontSize: "14px",
							color: "md.onSurfaceVariant",
							margin: 0,
						})}
					>
						No replies yet. Add a follow-up thought to continue this thread.
					</p>
				)}
			</section>
			{isReplying ? (
				<section aria-label="Add reply">
					<IdeaForm
						submitLabel="Add reply"
						isPending={replyMutation.isPending || deleteMutation.isPending}
						submitError={replyMutation.error?.message ?? null}
						onSubmit={(input) => replyMutation.mutate(input)}
						onCancel={() => setIsReplying(false)}
					/>
				</section>
			) : (
				<div>
					<Button
						variant="primary"
						disabled={deleteMutation.isPending}
						onClick={() => {
							replyMutation.reset();
							setIsReplying(true);
						}}
					>
						Add reply
					</Button>
				</div>
			)}
		</IdeaPage>
	);
}
