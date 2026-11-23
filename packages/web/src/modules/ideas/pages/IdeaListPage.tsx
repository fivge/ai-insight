import { Button, Text as ButtonText } from "@react-spectrum/s2/Button";
import { ButtonGroup } from "@react-spectrum/s2/ButtonGroup";
import { Form } from "@react-spectrum/s2/Form";
import {
	Content,
	Heading,
	IllustratedMessage,
} from "@react-spectrum/s2/IllustratedMessage";
import {
	Content as AlertContent,
	Heading as AlertHeading,
	InlineAlert,
} from "@react-spectrum/s2/InlineAlert";
import Add from "@react-spectrum/s2/icons/Add";
import ErrorIllustration from "@react-spectrum/s2/illustrations/linear/Error";
import Lightbulb from "@react-spectrum/s2/illustrations/linear/Lightbulb";
import { ListView, ListViewItem, Text } from "@react-spectrum/s2/ListView";
import { style } from "@react-spectrum/s2/style" with { type: "macro" };
import { TextField } from "@react-spectrum/s2/TextField";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { queries } from "@/core/queries";
import { getIdeas } from "../api";
import { IdeaPage } from "../components/IdeaPage";
import { formatIdeaDate, summarizeIdea } from "../utils";

export function IdeaListPage() {
	const navigate = useNavigate();
	const [tagInput, setTagInput] = useState("");
	const [tag, setTag] = useState("");
	const query = useInfiniteQuery({
		refetchOnMount: true,
		queryKey: [...queries.ideas.ideasList.queryKey, tag],
		queryFn: ({ pageParam }) => getIdeas(pageParam, tag || undefined),
		initialPageParam: undefined as number | undefined,
		getNextPageParam: (lastPage) => lastPage.cursor ?? undefined,
	});
	const ideas = query.data?.pages.flatMap((page) => page.list) ?? [];
	const loadingState = query.isPending
		? "loading"
		: query.isFetchingNextPage
			? "loadingMore"
			: query.isError
				? "error"
				: "idle";

	const openIdea = (ideaId: string) => {
		void navigate({
			to: "/ideas/$ideaId",
			params: { ideaId },
		});
	};

	return (
		<IdeaPage
			title="Ideas"
			description="Capture thoughts now and shape them later."
			actions={
				<Button
					variant="accent"
					onPress={() => void navigate({ to: "/ideas/new" })}
				>
					<Add />
					<ButtonText>New idea</ButtonText>
				</Button>
			}
		>
			<Form
				onSubmit={(event) => {
					event.preventDefault();
					setTag(tagInput.trim());
				}}
			>
				<div
					className={style({
						display: "flex",
						flexWrap: "wrap",
						alignItems: "end",
						gap: 8,
					})}
				>
					<TextField
						label="Filter by tag"
						value={tagInput}
						onChange={setTagInput}
						maxLength={50}
					/>
					<Button type="submit" variant="secondary">
						Apply filter
					</Button>
					{tag && (
						<Button
							variant="secondary"
							onPress={() => {
								setTagInput("");
								setTag("");
							}}
						>
							Clear filter
						</Button>
					)}
				</div>
			</Form>
			{query.isError && ideas.length > 0 && (
				<div
					className={style({
						display: "flex",
						flexDirection: "column",
						alignItems: "start",
						gap: 8,
					})}
				>
					<InlineAlert
						variant="negative"
						autoFocus
						styles={style({ width: "full" })}
					>
						<AlertHeading>Unable to refresh ideas</AlertHeading>
						<AlertContent>
							{query.error.message || "Please try again."}
						</AlertContent>
					</InlineAlert>
					<Button variant="secondary" onPress={() => void query.refetch()}>
						Retry
					</Button>
				</div>
			)}
			<ListView
				aria-label="Ideas"
				items={ideas}
				loadingState={loadingState}
				onLoadMore={() => {
					if (query.hasNextPage && !query.isFetchingNextPage) {
						void query.fetchNextPage();
					}
				}}
				onAction={(key) => openIdea(String(key))}
				renderEmptyState={() =>
					query.isError ? (
						<IllustratedMessage>
							<ErrorIllustration />
							<Heading>Unable to load ideas</Heading>
							<Content>{query.error.message || "Please try again."}</Content>
							<ButtonGroup>
								<Button
									variant="secondary"
									onPress={() => void query.refetch()}
								>
									Retry
								</Button>
							</ButtonGroup>
						</IllustratedMessage>
					) : (
						<IllustratedMessage>
							<Lightbulb />
							<Heading>{tag ? "No matching ideas" : "No ideas yet"}</Heading>
							<Content>
								{tag
									? `No ideas have the tag “${tag}”. Try another tag or clear the filter.`
									: "Create your first idea to get started."}
							</Content>
							<ButtonGroup>
								<Button
									variant="accent"
									onPress={() => void navigate({ to: "/ideas/new" })}
								>
									Create idea
								</Button>
							</ButtonGroup>
						</IllustratedMessage>
					)
				}
				styles={style({
					width: "full",
					height: { default: 480, md: 640 },
				})}
			>
				{(idea) => {
					const summary = summarizeIdea(idea.content);

					return (
						<ListViewItem id={idea.id} textValue={summary || "Idea"}>
							<Text>{summary || "Untitled idea"}</Text>
							<Text slot="description">
								Updated {formatIdeaDate(idea.updatedAt)}
								{Boolean(idea.tags?.length) && ` · ${idea.tags?.join(" · ")}`}
							</Text>
						</ListViewItem>
					);
				}}
			</ListView>
		</IdeaPage>
	);
}
