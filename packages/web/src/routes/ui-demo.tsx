import { css } from "@styled-system/css";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
	AlertTriangle,
	ArrowLeft,
	Bold,
	Bookmark,
	Heart,
	Lightbulb,
	Moon,
	MoreVertical,
	Pencil,
	Plus,
	Settings,
	Sparkles,
	Sun,
	Trash2,
} from "lucide-react";
import { useState } from "react";
import {
	Alert,
	Button,
	Card,
	ConfirmDialog,
	EmptyState,
	FilterChip,
	IconButton,
	SnackbarProvider,
	Spinner,
	Tag,
	TagList,
	TextArea,
	TextField,
	ToggleButton,
	TopAppBar,
	useSnackbar,
} from "@/components/ui";

export const Route = createFileRoute("/ui-demo")({
	component: UiDemoPage,
});

const sectionClass = css({
	display: "flex",
	flexDirection: "column",
	gap: "16px",
	padding: { base: "20px", sm: "24px" },
	borderRadius: "md",
	backgroundColor: "md.surfaceContainerLowest",
	borderWidth: "1px",
	borderStyle: "solid",
	borderColor: "md.outlineVariant",
	boxShadow: "elevation1",
});

const sectionTitleClass = css({
	textStyle: "titleLarge",
	margin: 0,
	color: "md.onSurface",
});

const sectionDescClass = css({
	textStyle: "bodyMedium",
	color: "md.onSurfaceVariant",
	margin: 0,
});

const rowClass = css({
	display: "flex",
	flexWrap: "wrap",
	alignItems: "center",
	gap: "10px",
});

const motionTrackClass = css({
	position: "relative",
	height: "20px",
	borderRadius: "full",
	backgroundColor: "md.surfaceContainerHighest",
});

const motionBallBase = {
	position: "absolute",
	top: 0,
	left: 0,
	width: "20px",
	height: "20px",
	borderRadius: "full",
	backgroundColor: "md.primary",
	transitionProperty: "left",
	"[data-played] &": { left: "calc(100% - 20px)" },
} as const;

// One literal class per token so Panda can extract each easing statically.
const motionSamples = [
	{
		label: "fastSpatial · spring",
		cls: css(motionBallBase, {
			transitionDuration: "fastSpatial",
			transitionTimingFunction: "fastSpatial",
		}),
	},
	{
		label: "defaultSpatial · spring",
		cls: css(motionBallBase, {
			transitionDuration: "defaultSpatial",
			transitionTimingFunction: "defaultSpatial",
		}),
	},
	{
		label: "slowSpatial · spring",
		cls: css(motionBallBase, {
			transitionDuration: "slowSpatial",
			transitionTimingFunction: "slowSpatial",
		}),
	},
	{
		label: "defaultEffects · spring (no bounce)",
		cls: css(motionBallBase, {
			transitionDuration: "defaultEffects",
			transitionTimingFunction: "defaultEffects",
		}),
	},
	{
		label: "emphasizedDecelerate · medium4 (enter)",
		cls: css(motionBallBase, {
			transitionDuration: "medium4",
			transitionTimingFunction: "emphasizedDecelerate",
		}),
	},
	{
		label: "emphasizedAccelerate · short4 (exit)",
		cls: css(motionBallBase, {
			transitionDuration: "short4",
			transitionTimingFunction: "emphasizedAccelerate",
		}),
	},
] as const;

// One literal class per role so Panda can extract each textStyle statically.
const typeSamples = [
	{ role: "displayLarge", cls: css({ textStyle: "displayLarge" }) },
	{ role: "displayMedium", cls: css({ textStyle: "displayMedium" }) },
	{ role: "displaySmall", cls: css({ textStyle: "displaySmall" }) },
	{ role: "headlineLarge", cls: css({ textStyle: "headlineLarge" }) },
	{ role: "headlineMedium", cls: css({ textStyle: "headlineMedium" }) },
	{ role: "headlineSmall", cls: css({ textStyle: "headlineSmall" }) },
	{ role: "titleLarge", cls: css({ textStyle: "titleLarge" }) },
	{ role: "titleMedium", cls: css({ textStyle: "titleMedium" }) },
	{ role: "titleSmall", cls: css({ textStyle: "titleSmall" }) },
	{ role: "bodyLarge", cls: css({ textStyle: "bodyLarge" }) },
	{ role: "bodyMedium", cls: css({ textStyle: "bodyMedium" }) },
	{ role: "bodySmall", cls: css({ textStyle: "bodySmall" }) },
	{ role: "labelLarge", cls: css({ textStyle: "labelLarge" }) },
	{ role: "labelMedium", cls: css({ textStyle: "labelMedium" }) },
	{ role: "labelSmall", cls: css({ textStyle: "labelSmall" }) },
] as const;

const emphasizedSamples = [
	{
		role: "headlineSmallEmphasized",
		cls: css({ textStyle: "headlineSmallEmphasized" }),
	},
	{
		role: "titleMediumEmphasized",
		cls: css({ textStyle: "titleMediumEmphasized" }),
	},
	{
		role: "labelLargeEmphasized",
		cls: css({ textStyle: "labelLargeEmphasized" }),
	},
] as const;

const colorSwatches = [
	{
		label: "Primary",
		bg: css({ backgroundColor: "md.primary", color: "md.onPrimary" }),
	},
	{
		label: "Primary Container",
		bg: css({
			backgroundColor: "md.primaryContainer",
			color: "md.onPrimaryContainer",
		}),
	},
	{
		label: "Secondary",
		bg: css({ backgroundColor: "md.secondary", color: "md.onSecondary" }),
	},
	{
		label: "Secondary Container",
		bg: css({
			backgroundColor: "md.secondaryContainer",
			color: "md.onSecondaryContainer",
		}),
	},
	{
		label: "Tertiary",
		bg: css({ backgroundColor: "md.tertiary", color: "md.onTertiary" }),
	},
	{
		label: "Tertiary Container",
		bg: css({
			backgroundColor: "md.tertiaryContainer",
			color: "md.onTertiaryContainer",
		}),
	},
	{
		label: "Error",
		bg: css({ backgroundColor: "md.error", color: "md.onError" }),
	},
	{
		label: "Error Container",
		bg: css({
			backgroundColor: "md.errorContainer",
			color: "md.onErrorContainer",
		}),
	},
] as const;

const cardVariants = ["elevated", "filled", "outlined"] as const;

const filterOptions = ["roadmap", "research", "design", "backend"] as const;

function SnackbarDemo() {
	const snackbar = useSnackbar();
	const [deleted, setDeleted] = useState(0);
	return (
		<div className={rowClass}>
			<Button
				variant="tonal"
				onClick={() => snackbar.show({ message: "Idea saved" })}
			>
				Message only
			</Button>
			<Button
				variant="tonal"
				onClick={() => {
					setDeleted((count) => count + 1);
					snackbar.show({
						message: "Idea deleted",
						actionLabel: "Undo",
						onAction: () => setDeleted((count) => count - 1),
					});
				}}
			>
				With action
			</Button>
			<Button
				variant="secondary"
				onClick={() =>
					snackbar.show({
						message: "You are offline. Changes will sync later.",
						dismissible: true,
						timeout: 0,
						priority: "high",
					})
				}
			>
				Persistent + close
			</Button>
			<span className={sectionDescClass}>Deleted (net): {deleted}</span>
		</div>
	);
}

const surfaceLadder = [
	{
		label: "Surface",
		note: "Page base · Elevation 0",
		cls: css({
			backgroundColor: "md.surface",
			boxShadow: "elevation0",
		}),
	},
	{
		label: "Container Low",
		note: "Subtle panel · Elevation 1",
		cls: css({
			backgroundColor: "md.surfaceContainerLow",
			boxShadow: "elevation1",
		}),
	},
	{
		label: "Container",
		note: "Interactive card · Elevation 2",
		cls: css({
			backgroundColor: "md.surfaceContainer",
			boxShadow: "elevation2",
		}),
	},
	{
		label: "Container High",
		note: "Dialog / Popover · Elevation 3",
		cls: css({
			backgroundColor: "md.surfaceContainerHigh",
			boxShadow: "elevation3",
		}),
	},
] as const;

function UiDemoPage() {
	const navigate = useNavigate();
	const [theme, setTheme] = useState<"light" | "dark">("light");
	const [isPendingDemo, setIsPendingDemo] = useState(false);
	const [note, setNote] = useState(
		"Material Design 3 Dusty Rose palette with official M3 shape scale (xs 4px, sm 8px, md 12px, lg 16px, xl 28px, full) and elevation.",
	);
	const [tags, setTags] = useState(["material-3", "dusty-rose", "panda-css"]);
	const [tagDraft, setTagDraft] = useState("");
	const [dialogFeedback, setDialogFeedback] = useState<string | null>(null);
	const [isFavorite, setIsFavorite] = useState(false);
	const [motionPlayed, setMotionPlayed] = useState(false);
	const [isBookmarked, setIsBookmarked] = useState(false);
	const [filters, setFilters] = useState<string[]>(["roadmap"]);
	const [cardClicks, setCardClicks] = useState(0);

	const addTag = () => {
		const trimmed = tagDraft.trim();
		if (!trimmed || tags.includes(trimmed)) return;
		setTags([...tags, trimmed]);
		setTagDraft("");
	};

	return (
		<SnackbarProvider>
			<div
				data-theme={theme}
				className={css({
					width: "100%",
					minHeight: "100vh",
					backgroundColor: "md.surface",
					color: "md.onSurface",
					transition: "background-color 200ms ease, color 200ms ease",
				})}
			>
				<TopAppBar
					title="MD3 UI Kit Demo"
					navigation={
						<IconButton
							aria-label="Back to app"
							onClick={() => navigate({ to: "/dashboard" })}
						>
							<ArrowLeft />
						</IconButton>
					}
					actions={
						<>
							<span
								className={css({
									textStyle: "labelMedium",
									padding: "3px 10px",
									borderRadius: "sm",
									backgroundColor: "md.primaryContainer",
									color: "md.onPrimaryContainer",
									display: { base: "none", sm: "inline" },
								})}
							>
								Seed #B84A6E
							</span>
							<IconButton
								aria-label={
									theme === "light" ? "Switch to dark" : "Switch to light"
								}
								onClick={() => setTheme(theme === "light" ? "dark" : "light")}
							>
								{theme === "light" ? <Moon /> : <Sun />}
							</IconButton>
						</>
					}
				/>

				<main
					className={css({
						maxWidth: "960px",
						marginInline: "auto",
						padding: { base: "20px 16px 48px", sm: "28px 24px 64px" },
						display: "flex",
						flexDirection: "column",
						gap: "24px",
					})}
				>
					{/* 1. Palette & Elevation */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>
								1. MD3 Dusty Rose Palette, Shape Scale & Elevation
							</h2>
							<p className={sectionDescClass}>
								Generated at build time via @material/material-color-utilities
								(SchemeTonalSpot). Official MD3 shapes: TextField xs (4px), Chip
								sm (8px), Card md (12px), Auth Card lg (16px), Dialog xl (28px),
								Button full.
							</p>
						</div>
						<div
							className={css({
								display: "grid",
								gridTemplateColumns: {
									base: "repeat(2, minmax(0, 1fr))",
									sm: "repeat(4, minmax(0, 1fr))",
								},
								gap: "10px",
							})}
						>
							{colorSwatches.map((swatch) => (
								<div
									key={swatch.label}
									className={`${swatch.bg} ${css({
										padding: "14px 12px",
										borderRadius: "md",
										fontSize: "12px",
										fontWeight: 600,
										borderWidth: "1px",
										borderStyle: "solid",
										borderColor: "md.outlineVariant",
									})}`}
								>
									{swatch.label}
								</div>
							))}
						</div>
						<div
							className={css({
								display: "grid",
								gridTemplateColumns: {
									base: "1fr",
									sm: "repeat(4, minmax(0, 1fr))",
								},
								gap: "12px",
								marginTop: "4px",
							})}
						>
							{surfaceLadder.map((item) => (
								<div
									key={item.label}
									className={`${item.cls} ${css({
										padding: "16px",
										borderRadius: "md",
										borderWidth: "1px",
										borderStyle: "solid",
										borderColor: "md.outlineVariant",
										display: "flex",
										flexDirection: "column",
										gap: "4px",
									})}`}
								>
									<strong className={css({ fontSize: "13px" })}>
										{item.label}
									</strong>
									<span
										className={css({
											fontSize: "12px",
											color: "md.onSurfaceVariant",
										})}
									>
										{item.note}
									</span>
								</div>
							))}
						</div>
						<div
							className={css({
								display: "grid",
								gridTemplateColumns: {
									base: "repeat(3, minmax(0, 1fr))",
									sm: "repeat(6, minmax(0, 1fr))",
								},
								gap: "10px",
								marginTop: "4px",
							})}
						>
							{(
								[
									["xs · 4px", css({ borderRadius: "xs" })],
									["sm · 8px", css({ borderRadius: "sm" })],
									["md · 12px", css({ borderRadius: "md" })],
									["lg · 16px", css({ borderRadius: "lg" })],
									["xl · 28px", css({ borderRadius: "xl" })],
									["full", css({ borderRadius: "full" })],
								] as const
							).map(([label, radiusClass]) => (
								<div
									key={label}
									className={`${radiusClass} ${css({
										height: "48px",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										fontSize: "12px",
										fontWeight: 500,
										backgroundColor: "md.secondaryContainer",
										color: "md.onSecondaryContainer",
										borderWidth: "1px",
										borderStyle: "solid",
										borderColor: "md.outlineVariant",
									})}`}
								>
									{label}
								</div>
							))}
						</div>
					</section>

					{/* 1b. Typography */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>1b. Type Scale</h2>
							<p className={sectionDescClass}>
								MD3 15-role type scale registered as Panda textStyles
								(textStyle: "titleMedium"), plus M3 Expressive emphasized
								weights (titleMediumEmphasized).
							</p>
						</div>
						<div
							className={css({
								display: "grid",
								gridTemplateColumns: { base: "1fr", sm: "200px 1fr" },
								alignItems: "baseline",
								gap: { base: "2px 0", sm: "8px 16px" },
								overflowX: "auto",
							})}
						>
							{[...typeSamples, ...emphasizedSamples].map((sample) => (
								<div key={sample.role} className={css({ display: "contents" })}>
									<code
										className={css({
											textStyle: "labelMedium",
											color: "md.onSurfaceVariant",
										})}
									>
										{sample.role}
									</code>
									<span
										className={`${sample.cls} ${css({ whiteSpace: "nowrap" })}`}
									>
										Capture ideas
									</span>
								</div>
							))}
						</div>
					</section>

					{/* 2. Buttons */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>2. Buttons</h2>
							<p className={sectionDescClass}>
								MD3 Filled (primary) / Filled tonal / Outlined (secondary) /
								danger / Text (ghost); MD3 Expressive sizes XS / S / M. Press
								and hold to see the corners tighten (effects spring, no bounce).
							</p>
						</div>
						<div className={rowClass}>
							<Button variant="primary">
								<Plus size={16} />
								Primary Filled
							</Button>
							<Button variant="tonal">
								<Sparkles size={16} />
								Filled Tonal
							</Button>
							<Button variant="secondary">Outlined Secondary</Button>
							<Button variant="danger">
								<Trash2 size={16} />
								Danger
							</Button>
							<Button variant="ghost">Ghost Text</Button>
						</div>
						<div className={rowClass}>
							<Button size="sm">sm · XS (32px)</Button>
							<Button size="md">md · S (40px)</Button>
							<Button size="lg">lg · M (56px)</Button>
							<Button variant="tonal" shape="square">
								Square shape
							</Button>
							<Button variant="primary" disabled>
								Disabled
							</Button>
							<Button
								variant="primary"
								isPending={isPendingDemo}
								onClick={() => {
									setIsPendingDemo(true);
									setTimeout(() => setIsPendingDemo(false), 1200);
								}}
							>
								{isPendingDemo ? "Saving…" : "Click to test loading"}
							</Button>
						</div>
					</section>

					{/* 2b. Shape morphing */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>
								2b. Shape Morphing (Toggle Buttons)
							</h2>
							<p className={sectionDescClass}>
								Selecting a round toggle morphs it to square (and a square one
								to round) with the expressive fast spatial spring; pressing
								tightens the corners further.
							</p>
						</div>
						<div className={rowClass}>
							<ToggleButton
								pressed={isFavorite}
								onPressedChange={setIsFavorite}
								aria-label="Favorite"
							>
								<Heart />
								{isFavorite ? "Saved" : "Save"}
							</ToggleButton>
							<ToggleButton variant="tonal" defaultPressed>
								Tonal
							</ToggleButton>
							<ToggleButton variant="outlined">Outlined</ToggleButton>
							<ToggleButton variant="filled" shape="square">
								Square → round
							</ToggleButton>
							<ToggleButton disabled>Disabled</ToggleButton>
						</div>
						<div className={rowClass}>
							<ToggleButton size="sm" aria-label="Bold">
								<Bold />
							</ToggleButton>
							<ToggleButton size="md">Small · 40px</ToggleButton>
							<ToggleButton size="lg">Medium · 56px</ToggleButton>
						</div>
					</section>

					{/* 2c. Motion tokens */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>2c. Motion Tokens</h2>
							<p className={sectionDescClass}>
								Expressive motion scheme springs (compiled to CSS linear()) and
								MD3 easing/duration pairs. With reduced motion enabled, spatial
								springs jump instantly.
							</p>
						</div>
						<div>
							<Button
								variant="tonal"
								size="sm"
								onClick={() => setMotionPlayed((value) => !value)}
							>
								{motionPlayed ? "Reverse" : "Play"}
							</Button>
						</div>
						<div
							data-played={motionPlayed || undefined}
							className={css({
								display: "grid",
								gridTemplateColumns: { base: "1fr", sm: "220px 1fr" },
								alignItems: "center",
								gap: { base: "6px 0", sm: "12px 16px" },
							})}
						>
							{motionSamples.map((sample) => (
								<div
									key={sample.label}
									className={css({ display: "contents" })}
								>
									<span className={sectionDescClass}>{sample.label}</span>
									<div className={motionTrackClass}>
										<span className={sample.cls} />
									</div>
								</div>
							))}
						</div>
					</section>

					{/* 2d. Icon buttons */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>2d. Icon Buttons</h2>
							<p className={sectionDescClass}>
								Standard / Filled / Tonal / Outlined at XS, S and M. Toggle icon
								buttons morph round to square when selected, like toggle
								buttons.
							</p>
						</div>
						<div className={rowClass}>
							<IconButton aria-label="Edit">
								<Pencil />
							</IconButton>
							<IconButton variant="filled" aria-label="Add">
								<Plus />
							</IconButton>
							<IconButton variant="tonal" aria-label="Settings">
								<Settings />
							</IconButton>
							<IconButton variant="outlined" aria-label="More">
								<MoreVertical />
							</IconButton>
							<IconButton variant="filled" aria-label="Delete" disabled>
								<Trash2 />
							</IconButton>
						</div>
						<div className={rowClass}>
							<IconButton variant="tonal" size="sm" aria-label="Add small">
								<Plus />
							</IconButton>
							<IconButton variant="tonal" size="md" aria-label="Add medium">
								<Plus />
							</IconButton>
							<IconButton variant="tonal" size="lg" aria-label="Add large">
								<Plus />
							</IconButton>
							<IconButton
								variant="tonal"
								shape="square"
								aria-label="Add square"
							>
								<Plus />
							</IconButton>
						</div>
						<div className={rowClass}>
							<IconButton
								aria-label="Bookmark"
								pressed={isBookmarked}
								onPressedChange={setIsBookmarked}
							>
								<Bookmark />
							</IconButton>
							<IconButton variant="filled" aria-label="Favorite" defaultPressed>
								<Heart />
							</IconButton>
							<IconButton
								variant="tonal"
								aria-label="Bold"
								defaultPressed={false}
							>
								<Bold />
							</IconButton>
							<IconButton
								variant="outlined"
								aria-label="Sparkle"
								defaultPressed={false}
							>
								<Sparkles />
							</IconButton>
						</div>
					</section>

					{/* 3. TextField & TextArea */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>
								3. TextField & TextArea (Base UI Field)
							</h2>
							<p className={sectionDescClass}>
								MD3 outlined text fields: the label rests inside the field and
								floats into a notch in the outline on focus or when filled. md
								is a 40px dense field, lg the 56px spec height.
							</p>
						</div>
						<div
							className={css({
								display: "grid",
								gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)" },
								gap: "16px",
							})}
						>
							<TextField
								label="Empty field"
								description="Label rests inside until focused."
							/>
							<TextField
								label="With placeholder"
								placeholder="Enter a short title"
								description="Helper text sits cleanly below the outlined field."
							/>
							<TextField
								label="Required large field"
								size="lg"
								required
								placeholder="you@example.com"
								description="56px MD3 height for auth and hero forms."
							/>
							<TextField
								label="Invalid state"
								defaultValue="bad@"
								errorMessage="Please enter a valid email address."
							/>
							<TextField
								label="Disabled state"
								defaultValue="Read-only value"
								disabled
							/>
						</div>
						<TextArea
							label="Idea content"
							required
							value={note}
							onValueChange={setNote}
							description={`${note.length} / 5,000 characters`}
						/>
					</section>

					{/* 4. Tags */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>4. Tags (MD3 Chips)</h2>
							<p className={sectionDescClass}>
								MD3 Small shape (8px radius) chips in tonal and outlined styles,
								with interactive add/remove.
							</p>
						</div>
						<div className={rowClass}>
							<div className={css({ flexGrow: 1, maxWidth: "280px" })}>
								<TextField
									label="Add a demo tag"
									value={tagDraft}
									onValueChange={setTagDraft}
									onKeyDown={(event) => {
										if (event.key === "Enter") {
											event.preventDefault();
											addTag();
										}
									}}
									placeholder="Type and press Enter"
								/>
							</div>
							<div className={css({ alignSelf: "flex-end" })}>
								<Button
									variant="tonal"
									onClick={addTag}
									disabled={!tagDraft.trim()}
								>
									Add tag
								</Button>
							</div>
						</div>
						<TagList label="Removable Tonal Tags">
							{tags.map((item) => (
								<Tag
									key={item}
									onRemove={() => setTags(tags.filter((t) => t !== item))}
								>
									{item}
								</Tag>
							))}
						</TagList>
						<TagList label="Read-only Outlined Tags">
							<Tag variant="outlined">architecture</Tag>
							<Tag variant="outlined">design-system</Tag>
							<Tag variant="outlined">notes</Tag>
						</TagList>
					</section>

					{/* 4b. Filter chips */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>4b. Filter Chips</h2>
							<p className={sectionDescClass}>
								Selecting a chip fills it with secondary container and grows a
								leading checkmark with the spatial spring.
							</p>
						</div>
						<div className={rowClass}>
							{filterOptions.map((option) => (
								<FilterChip
									key={option}
									pressed={filters.includes(option)}
									onPressedChange={(next) =>
										setFilters((current) =>
											next
												? [...current, option]
												: current.filter((item) => item !== option),
										)
									}
								>
									{option}
								</FilterChip>
							))}
							<FilterChip disabled>archived</FilterChip>
						</div>
						<p className={sectionDescClass}>
							Active: {filters.length ? filters.join(", ") : "none"}
						</p>
					</section>

					{/* 5. Alerts */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>5. Alerts</h2>
							<p className={sectionDescClass}>
								Tonal containers with 3px left accent strip and clear contrast.
							</p>
						</div>
						<div
							className={css({
								display: "flex",
								flexDirection: "column",
								gap: "12px",
							})}
						>
							<Alert variant="error" title="Unable to save idea">
								Network connection was interrupted. Your draft is still here—try
								saving again.
							</Alert>
							<Alert variant="info" title="Keyboard shortcut">
								Press Enter inside the tag field to append a tag without
								submitting the form.
							</Alert>
							<Alert variant="success" title="Synced locally">
								All changes have been written to your local D1 database.
							</Alert>
						</div>
					</section>

					{/* 6. ConfirmDialog */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>
								6. ConfirmDialog (Base UI AlertDialog)
							</h2>
							<p className={sectionDescClass}>
								Focus trap, ESC dismiss, backdrop scrim, and safe initial focus
								on Cancel for destructive actions.
							</p>
						</div>
						<div className={rowClass}>
							<ConfirmDialog
								trigger={
									<Button variant="danger">Open Destructive Dialog</Button>
								}
								title="Delete idea and its replies?"
								description="This idea and all replies in its thread will be permanently removed."
								confirmLabel="Delete"
								variant="danger"
								onConfirm={() =>
									setDialogFeedback("Confirmed destructive action.")
								}
							/>
							<ConfirmDialog
								trigger={<Button variant="tonal">Open Primary Dialog</Button>}
								title="Archive this thread?"
								description="You can restore archived threads at any time from your workspace."
								confirmLabel="Archive"
								variant="primary"
								onConfirm={() => setDialogFeedback("Confirmed primary action.")}
							/>
							{dialogFeedback && (
								<span
									className={css({
										fontSize: "13px",
										color: "md.primary",
										fontWeight: 500,
									})}
								>
									{dialogFeedback}
								</span>
							)}
						</div>
					</section>

					{/* 7. Spinners & Empty States */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>7. Spinners & Empty States</h2>
							<p className={sectionDescClass}>
								Consistent loading indicators and structured empty/error states.
							</p>
						</div>
						<div className={rowClass}>
							<Spinner size="sm" label="Small spinner" />
							<Spinner size="md" label="Medium spinner" />
							<Spinner size="lg" label="Large spinner" />
						</div>
						<div
							className={css({
								display: "grid",
								gridTemplateColumns: { base: "1fr", sm: "repeat(2, 1fr)" },
								gap: "16px",
							})}
						>
							<EmptyState
								icon={<Lightbulb size={22} />}
								title="No ideas yet"
								description="Capture your first thought to start building structured threads."
								actions={
									<Button variant="primary">
										<Plus size={16} />
										Create idea
									</Button>
								}
							/>
							<EmptyState
								icon={<AlertTriangle size={22} />}
								tone="error"
								title="Unable to load ideas"
								description="The server did not respond in time. Please try again."
								actions={<Button variant="secondary">Retry</Button>}
							/>
						</div>
					</section>
					{/* 8. Cards */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>8. Cards</h2>
							<p className={sectionDescClass}>
								Elevated / Filled / Outlined (12px corners). Interactive cards
								add the state layer, focus ring and a hover elevation step.
							</p>
						</div>
						<div
							className={css({
								display: "grid",
								gridTemplateColumns: { base: "1fr", sm: "repeat(3, 1fr)" },
								gap: "16px",
							})}
						>
							{cardVariants.map((variant) => (
								<Card key={variant} variant={variant}>
									<h3 className={css({ textStyle: "titleMedium", margin: 0 })}>
										{variant}
									</h3>
									<p className={sectionDescClass}>Static container.</p>
								</Card>
							))}
							{cardVariants.map((variant) => (
								<Card
									key={`${variant}-interactive`}
									variant={variant}
									interactive
									render={<button type="button" />}
									onClick={() => setCardClicks((count) => count + 1)}
								>
									<h3 className={css({ textStyle: "titleMedium", margin: 0 })}>
										{variant} · interactive
									</h3>
									<p className={sectionDescClass}>Hover, focus or press me.</p>
								</Card>
							))}
						</div>
						<p className={sectionDescClass}>Card clicks: {cardClicks}</p>
					</section>

					{/* 9. Snackbar */}
					<section className={sectionClass}>
						<div>
							<h2 className={sectionTitleClass}>9. Snackbar (Base UI Toast)</h2>
							<p className={sectionDescClass}>
								Inverse surface, one at a time, bottom-center. Enters and exits
								with the effects spring; swipe down to dismiss.
							</p>
						</div>
						<SnackbarDemo />
					</section>
				</main>
			</div>
		</SnackbarProvider>
	);
}
