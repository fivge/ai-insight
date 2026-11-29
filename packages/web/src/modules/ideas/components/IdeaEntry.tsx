import { css } from "@styled-system/css";
import { useNavigate } from "@tanstack/react-router";
import { Button, ConfirmDialog, Tag, TagList } from "@/components/ui";
import type { Idea } from "../api";
import { formatIdeaDate } from "../utils";

type IdeaEntryProps = {
	idea: Idea;
	isDeleting: boolean;
	onDelete: (id: string) => void;
};

export function IdeaEntry({ idea, isDeleting, onDelete }: IdeaEntryProps) {
	const navigate = useNavigate();
	const tags = [...new Set(idea.tags ?? [])];

	return (
		<article
			className={css({
				display: "flex",
				flexDirection: "column",
				gap: "16px",
				padding: { base: "20px", sm: "28px" },
				borderWidth: "1px",
				borderStyle: "solid",
				borderColor: "md.outlineVariant",
				borderRadius: "md",
				backgroundColor: "md.surfaceContainerLowest",
				boxShadow: "elevation1",
			})}
		>
			<header
				className={css({
					display: "flex",
					flexWrap: "wrap",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "12px",
				})}
			>
				<h2
					className={css({
						fontSize: "14px",
						fontWeight: 600,
						color: "md.primary",
						letterSpacing: "0.01em",
						margin: 0,
					})}
				>
					{idea.isThread ? "Reply" : "Root idea"}
				</h2>
				<div className={css({ display: "flex", gap: "8px" })}>
					<Button
						variant="secondary"
						size="sm"
						disabled={isDeleting}
						onClick={() =>
							void navigate({
								to: "/ideas/$ideaId/edit",
								params: { ideaId: idea.id },
							})
						}
					>
						Edit
					</Button>
					<ConfirmDialog
						trigger={
							<Button variant="danger" size="sm" disabled={isDeleting}>
								Delete
							</Button>
						}
						title={
							idea.isThread ? "Delete reply?" : "Delete idea and its replies?"
						}
						description={
							idea.isThread
								? "This reply will be removed from the thread."
								: "This idea and all replies in its thread will be removed."
						}
						confirmLabel="Delete"
						cancelLabel="Cancel"
						variant="danger"
						onConfirm={() => onDelete(idea.id)}
					/>
				</div>
			</header>
			<p
				className={css({
					fontSize: "16px",
					lineHeight: "1.65",
					color: "md.onSurface",
					margin: 0,
					whiteSpace: "pre-wrap",
					overflowWrap: "anywhere",
				})}
			>
				{idea.content}
			</p>
			{tags.length > 0 && (
				<TagList ariaLabel="Tags">
					{tags.map((tag) => (
						<Tag key={tag}>{tag}</Tag>
					))}
				</TagList>
			)}
			<p
				className={css({
					fontSize: "12px",
					color: "md.onSurfaceVariant",
					margin: 0,
				})}
			>
				Created {formatIdeaDate(idea.createdAt)} · Updated{" "}
				{formatIdeaDate(idea.updatedAt)}
			</p>
		</article>
	);
}
