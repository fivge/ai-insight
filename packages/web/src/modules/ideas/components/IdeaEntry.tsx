import { AlertDialog, DialogTrigger } from "@react-spectrum/s2/AlertDialog";
import { Button } from "@react-spectrum/s2/Button";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { Tag, TagGroup } from "@react-spectrum/s2/TagGroup";
import { useNavigate } from "@tanstack/react-router";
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
			className={style({
				display: "flex",
				flexDirection: "column",
				gap: 16,
				padding: { default: 20, sm: 32 },
				borderWidth: 1,
				borderStyle: "solid",
				borderColor: "gray-300",
				borderRadius: "lg",
				backgroundColor: "layer-1",
			})}
		>
			<header
				className={style({
					display: "flex",
					flexWrap: "wrap",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 12,
				})}
			>
				<h2 className={style({ font: "heading-sm", margin: 0 })}>
					{idea.isThread ? "Reply" : "Root idea"}
				</h2>
				<div className={style({ display: "flex", gap: 8 })}>
					<Button
						variant="secondary"
						isDisabled={isDeleting}
						onPress={() =>
							void navigate({
								to: "/ideas/$ideaId/edit",
								params: { ideaId: idea.id },
							})
						}
					>
						Edit
					</Button>
					<DialogTrigger>
						<Button variant="negative" isDisabled={isDeleting}>
							Delete
						</Button>
						<AlertDialog
							title={
								idea.isThread ? "Delete reply?" : "Delete idea and its replies?"
							}
							variant="destructive"
							primaryActionLabel="Delete"
							cancelLabel="Cancel"
							autoFocusButton="cancel"
							onPrimaryAction={() => onDelete(idea.id)}
						>
							{idea.isThread
								? "This reply will be removed from the thread."
								: "This idea and all replies in its thread will be removed."}
						</AlertDialog>
					</DialogTrigger>
				</div>
			</header>
			<p
				className={style({
					font: "body-lg",
					margin: 0,
					whiteSpace: "pre-wrap",
					overflowWrap: "anywhere",
				})}
			>
				{idea.content}
			</p>
			{tags.length > 0 && (
				<TagGroup aria-label="Tags">
					{tags.map((tag) => (
						<Tag key={tag} id={tag}>
							{tag}
						</Tag>
					))}
				</TagGroup>
			)}
			<p
				className={style({
					font: "detail",
					color: "neutral-subdued",
					margin: 0,
				})}
			>
				Created {formatIdeaDate(idea.createdAt)} · Updated{" "}
				{formatIdeaDate(idea.updatedAt)}
			</p>
		</article>
	);
}
