import { Button } from "@react-spectrum/s2/Button";
import { Form } from "@react-spectrum/s2/Form";
import { Content, Heading, InlineAlert } from "@react-spectrum/s2/InlineAlert";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { Tag, TagGroup } from "@react-spectrum/s2/TagGroup";
import { TextArea } from "@react-spectrum/s2/TextArea";
import { TextField } from "@react-spectrum/s2/TextField";
import { type FormEvent, useState } from "react";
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
		<Form
			onSubmit={handleSubmit}
			validationBehavior="aria"
			styles={style({ width: "full" })}
		>
			{submitError && (
				<InlineAlert
					variant="negative"
					autoFocus
					styles={style({ width: "full" })}
				>
					<Heading>Unable to save idea</Heading>
					<Content>{submitError}</Content>
				</InlineAlert>
			)}
			<TextArea
				name="content"
				label="Idea"
				description={`${content.length.toLocaleString()} / ${MAX_IDEA_LENGTH.toLocaleString()} characters`}
				placeholder="Write down your idea…"
				value={content}
				onChange={(value) => {
					setContent(value);
					if (validationError) {
						setValidationError(getIdeaValidationError(value));
					}
				}}
				isRequired
				isDisabled={isPending}
				isInvalid={Boolean(validationError)}
				errorMessage={validationError ?? undefined}
				maxLength={MAX_IDEA_LENGTH}
				styles={style({ width: "full" })}
			/>
			<div className={style({ display: "flex", alignItems: "end", gap: 8 })}>
				<TextField
					label="Add a tag"
					description="Optional. Up to 10 tags, 50 characters each. Press Enter to add."
					value={tagInput}
					onChange={(value) => {
						setTagInput(value);
						setTagsError(null);
					}}
					onKeyDown={(event) => {
						if (event.key === "Enter" && !event.nativeEvent.isComposing) {
							event.preventDefault();
							addTag();
						}
					}}
					isDisabled={isPending}
					isInvalid={Boolean(tagsError)}
					errorMessage={tagsError ?? undefined}
					styles={style({ flexGrow: 1, minWidth: 0 })}
				/>
				<Button
					type="button"
					variant="secondary"
					isDisabled={isPending || !tagInput.trim()}
					onPress={addTag}
				>
					Add tag
				</Button>
			</div>
			{tags.length > 0 && (
				<TagGroup
					label="Tags"
					onRemove={
						isPending
							? undefined
							: (keys) => {
									setTags(tags.filter((tag) => !keys.has(tag)));
									setTagsError(null);
								}
					}
				>
					{tags.map((tag) => (
						<Tag key={tag} id={tag}>
							{tag}
						</Tag>
					))}
				</TagGroup>
			)}
			<div
				className={style({
					display: "flex",
					justifyContent: "end",
					gap: 8,
				})}
			>
				<Button variant="secondary" onPress={onCancel} isDisabled={isPending}>
					Cancel
				</Button>
				<Button type="submit" variant="accent" isPending={isPending}>
					{submitLabel}
				</Button>
			</div>
		</Form>
	);
}
