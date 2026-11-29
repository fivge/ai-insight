import { css } from "@styled-system/css";
import { type FormEvent, useState } from "react";
import {
	Alert,
	Button,
	Tag,
	TagList,
	TextArea,
	TextField,
} from "@/components/ui";
import type { IdeaInput } from "../api";
import {
	getIdeaTagsValidationError,
	getIdeaValidationError,
	MAX_IDEA_LENGTH,
} from "../utils";

type IdeaFormProps = {
	initialContent?: string;
	initialTags?: string[];
	submitLabel: string;
	isPending: boolean;
	submitError: string | null;
	onSubmit: (input: IdeaInput) => void;
	onCancel: () => void;
};

export function IdeaForm({
	initialContent = "",
	initialTags = [],
	submitLabel,
	isPending,
	submitError,
	onSubmit,
	onCancel,
}: IdeaFormProps) {
	const [content, setContent] = useState(initialContent);
	const [tags, setTags] = useState(() => [...new Set(initialTags)]);
	const [tagInput, setTagInput] = useState("");
	const [validationError, setValidationError] = useState<string | null>(null);
	const [tagsError, setTagsError] = useState<string | null>(null);

	const addTag = () => {
		if (isPending || !tagInput.trim()) return;
		const nextTags = [...new Set([...tags, tagInput.trim()])];
		const error = getIdeaTagsValidationError(nextTags);
		setTagsError(error);
		if (!error) {
			setTags(nextTags);
			setTagInput("");
		}
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		if (isPending) return;
		const contentError = getIdeaValidationError(content);
		const submittedTags = tagInput.trim()
			? [...new Set([...tags, tagInput.trim()])]
			: tags;
		const tagError = getIdeaTagsValidationError(submittedTags);
		setValidationError(contentError);
		setTagsError(tagError);

		if (!contentError && !tagError) {
			onSubmit({ content, tags: submittedTags });
		}
	};

	return (
		<form
			noValidate
			onSubmit={handleSubmit}
			className={css({
				width: "100%",
				display: "flex",
				flexDirection: "column",
				gap: "20px",
				padding: { base: "20px", sm: "28px" },
				borderRadius: "md",
				backgroundColor: "md.surfaceContainerLowest",
				borderWidth: "1px",
				borderStyle: "solid",
				borderColor: "md.outlineVariant",
				boxShadow: "elevation1",
			})}
		>
			{submitError && (
				<Alert title="Unable to save idea" autoFocus>
					{submitError}
				</Alert>
			)}
			<TextArea
				name="content"
				label="Idea"
				description={`${content.length.toLocaleString()} / ${MAX_IDEA_LENGTH.toLocaleString()} characters`}
				placeholder="Write down your idea…"
				value={content}
				onValueChange={(value) => {
					setContent(value);
					if (validationError) {
						setValidationError(getIdeaValidationError(value));
					}
				}}
				required
				disabled={isPending}
				isInvalid={Boolean(validationError)}
				errorMessage={validationError ?? undefined}
				maxLength={MAX_IDEA_LENGTH}
			/>
			<div
				className={css({
					display: "flex",
					alignItems: "flex-start",
					gap: "8px",
				})}
			>
				<div className={css({ flexGrow: 1, minWidth: 0 })}>
					<TextField
						label="Add a tag"
						description="Optional. Up to 10 tags, 50 characters each. Press Enter to add."
						value={tagInput}
						onValueChange={(value) => {
							setTagInput(value);
							setTagsError(null);
						}}
						onKeyDown={(event) => {
							if (event.key === "Enter" && !event.nativeEvent.isComposing) {
								event.preventDefault();
								addTag();
							}
						}}
						disabled={isPending}
						isInvalid={Boolean(tagsError)}
						errorMessage={tagsError ?? undefined}
					/>
				</div>
				<div className={css({ paddingTop: "24px" })}>
					<Button
						type="button"
						variant="tonal"
						disabled={isPending || !tagInput.trim()}
						onClick={addTag}
					>
						Add tag
					</Button>
				</div>
			</div>
			{tags.length > 0 && (
				<TagList label="Tags">
					{tags.map((tag) => (
						<Tag
							key={tag}
							onRemove={
								isPending
									? undefined
									: () => {
											setTags(tags.filter((item) => item !== tag));
											setTagsError(null);
										}
							}
						>
							{tag}
						</Tag>
					))}
				</TagList>
			)}
			<div
				className={css({
					display: "flex",
					justifyContent: "flex-end",
					gap: "8px",
				})}
			>
				<Button variant="secondary" onClick={onCancel} disabled={isPending}>
					Cancel
				</Button>
				<Button type="submit" variant="primary" isPending={isPending}>
					{submitLabel}
				</Button>
			</div>
		</form>
	);
}
