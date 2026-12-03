import { css, cx } from "@styled-system/css";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { AlertTriangle, Lightbulb, Plus } from "lucide-react";
import { useState } from "react";
import {
	Alert,
	Button,
	EmptyState,
	Spinner,
	Tag,
	TagList,
	TextField,
} from "@/components/ui";
import { queries } from "@/core/queries";
import { focusRingClass, stateLayerClass } from "@/styles/md3-interaction";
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
					variant="primary"
					onClick={() => void navigate({ to: "/ideas/new" })}
				>
					<Plus size={16} />
					New idea
				</Button>
			}
		>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					setTag(tagInput.trim());
				}}
				className={css({
					display: "flex",
					flexWrap: "wrap",
					alignItems: "flex-end",
					gap: "8px",
				})}
			>
				<div className={css({ flexGrow: 1, maxWidth: "280px" })}>
					<TextField
						label="Filter by tag"
						value={tagInput}
						onValueChange={setTagInput}
						maxLength={50}
						placeholder="e.g. roadmap"
					/>
				</div>
				<Button type="submit" variant="secondary">
					Apply filter
				</Button>
				{tag && (
					<Button
						variant="ghost"
						onClick={() => {
							setTagInput("");
							setTag("");
						}}
					>
						Clear filter
					</Button>
				)}
			</form>

			{query.isError && ideas.length > 0 && (
				<div
					className={css({
						display: "flex",
						flexDirection: "column",
						alignItems: "flex-start",
						gap: "8px",
					})}
				>
					<Alert title="Unable to refresh ideas" autoFocus>
						{query.error.message || "Please try again."}
					</Alert>
					<Button variant="secondary" onClick={() => void query.refetch()}>
						Retry
					</Button>
				</div>
			)}

			{query.isPending ? (
				<div
					className={css({
						minHeight: "240px",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					})}
				>
					<Spinner label="Loading ideas" size="lg" />
				</div>
			) : query.isError && ideas.length === 0 ? (
				<EmptyState
					icon={<AlertTriangle size={22} />}
					tone="error"
					title="Unable to load ideas"
					description={query.error.message || "Please try again."}
					actions={
						<Button variant="secondary" onClick={() => void query.refetch()}>
							Retry
						</Button>
					}
				/>
			) : ideas.length === 0 ? (
				<EmptyState
					icon={<Lightbulb size={22} />}
					title={tag ? "No matching ideas" : "No ideas yet"}
					description={
						tag
							? `No ideas have the tag “${tag}”. Try another tag or clear the filter.`
							: "Create your first idea to get started."
					}
					actions={
						<Button
							variant="primary"
							onClick={() => void navigate({ to: "/ideas/new" })}
						>
							Create idea
						</Button>
					}
				/>
			) : (
				<div
					className={css({
						display: "flex",
						flexDirection: "column",
						gap: "12px",
					})}
				>
					<ul
						aria-label="Ideas"
						className={css({
							listStyle: "none",
							padding: 0,
							margin: 0,
							display: "flex",
							flexDirection: "column",
							gap: "10px",
						})}
					>
						{ideas.map((idea) => {
							const summary = summarizeIdea(idea.content);
							const ideaTags = [...new Set(idea.tags ?? [])];

							return (
								<li
									key={idea.id}
									className={css({
										// New items fade in and rise slightly (spatial part is
										// dropped for reduced motion).
										transitionProperty: "opacity, transform",
										transitionDuration:
											"token(durations.defaultEffects), token(durations.defaultSpatial)",
										transitionTimingFunction:
											"token(easings.defaultEffects), token(easings.defaultSpatial)",
										_starting: {
											opacity: 0,
											transform: "translateY(12px)",
										},
									})}
								>
									<button
										type="button"
										onClick={() => openIdea(idea.id)}
										className={cx(
											// MD3 outlined card: flat at rest, elevation 1 and an
											// 8% state layer on hover, 10% when pressed/focused.
											css({
												width: "100%",
												textAlign: "left",
												cursor: "pointer",
												display: "flex",
												flexDirection: "column",
												gap: "10px",
												padding: { base: "16px", sm: "20px" },
												borderRadius: "md",
												color: "md.onSurface",
												backgroundColor: "md.surfaceContainerLowest",
												borderWidth: "1px",
												borderStyle: "solid",
												borderColor: "md.outlineVariant",
												boxShadow: "elevation0",
												transitionProperty: "box-shadow",
												transitionDuration: "defaultEffects",
												transitionTimingFunction: "defaultEffects",
												"@media (hover: hover)": {
													_hover: { boxShadow: "elevation1" },
												},
											}),
											stateLayerClass,
											focusRingClass,
										)}
									>
										<span
											className={css({
												fontSize: "15px",
												fontWeight: 500,
												lineHeight: "1.5",
												color: "md.onSurface",
											})}
										>
											{summary || "Untitled idea"}
										</span>
										<div
											className={css({
												display: "flex",
												flexWrap: "wrap",
												alignItems: "center",
												justifyContent: "space-between",
												gap: "8px",
											})}
										>
											<span
												className={css({
													fontSize: "12px",
													color: "md.onSurfaceVariant",
												})}
											>
												Updated {formatIdeaDate(idea.updatedAt)}
											</span>
											{ideaTags.length > 0 && (
												<TagList ariaLabel="Tags">
													{ideaTags.map((item) => (
														<Tag key={item}>{item}</Tag>
													))}
												</TagList>
											)}
										</div>
									</button>
								</li>
							);
						})}
					</ul>

					{query.hasNextPage && (
						<div
							className={css({
								display: "flex",
								justifyContent: "center",
								paddingTop: "8px",
							})}
						>
							<Button
								variant="secondary"
								isPending={query.isFetchingNextPage}
								onClick={() => void query.fetchNextPage()}
							>
								Load more
							</Button>
						</div>
					)}
				</div>
			)}
		</IdeaPage>
	);
}
