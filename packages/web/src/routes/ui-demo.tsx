import { css } from "@styled-system/css";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	AlertTriangle,
	Bold,
	Heart,
	Lightbulb,
	Moon,
	Plus,
	Sparkles,
	Sun,
	Trash2,
} from "lucide-react";
import { useState } from "react";
import {
	Alert,
	Button,
	ConfirmDialog,
	EmptyState,
	Spinner,
	Tag,
	TagList,
	TextArea,
	TextField,
	ToggleButton,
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
	fontSize: "18px",
	fontWeight: 600,
	margin: 0,
	color: "md.onSurface",
});

const sectionDescClass = css({
	fontSize: "13px",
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

	const addTag = () => {
		const trimmed = tagDraft.trim();
		if (!trimmed || tags.includes(trimmed)) return;
		setTags([...tags, trimmed]);
		setTagDraft("");
	};

	return (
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
			<header
				className={css({
					width: "100%",
					backgroundColor: "md.surfaceContainerLowest",
					borderBottomWidth: "1px",
					borderBottomStyle: "solid",
					borderColor: "md.outlineVariant",
					paddingInline: { base: "16px", sm: "24px", lg: "32px" },
					paddingBlock: "14px",
				})}
			>
				<div
					className={css({
						maxWidth: "960px",
						marginInline: "auto",
						display: "flex",
						flexWrap: "wrap",
						justifyContent: "space-between",
						alignItems: "center",
						gap: "12px",
					})}
				>
					<div
						className={css({
							display: "flex",
							alignItems: "center",
							gap: "12px",
						})}
					>
						<h1
							className={css({
								fontSize: "18px",
								fontWeight: 600,
								margin: 0,
							})}
						>
							AI Insight · MD3 UI Kit Demo
						</h1>
						<span
							className={css({
								fontSize: "12px",
								fontWeight: 500,
								padding: "3px 10px",
								borderRadius: "sm",
								backgroundColor: "md.primaryContainer",
								color: "md.onPrimaryContainer",
							})}
						>
							Seed #B84A6E
						</span>
					</div>
					<div className={rowClass}>
						<Button
							variant="secondary"
							size="sm"
							onClick={() => setTheme(theme === "light" ? "dark" : "light")}
						>
							{theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
							{theme === "light" ? "Switch to Dark" : "Switch to Light"}
						</Button>
						<Link
							to="/dashboard"
							className={css({
								fontSize: "13px",
								fontWeight: 500,
								color: "md.primary",
								textDecoration: "none",
								_hover: { textDecoration: "underline" },
							})}
						>
							Open App →
						</Link>
					</div>
				</div>
			</header>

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

				{/* 2. Buttons */}
				<section className={sectionClass}>
					<div>
						<h2 className={sectionTitleClass}>2. Buttons</h2>
						<p className={sectionDescClass}>
							MD3 Filled (primary) / Filled tonal / Outlined (secondary) /
							danger / Text (ghost); MD3 Expressive sizes XS / S / M. Press and
							hold to see the corners tighten (effects spring, no bounce).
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
							Selecting a round toggle morphs it to square (and a square one to
							round) with the expressive fast spatial spring; pressing tightens
							the corners further.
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
							<div key={sample.label} className={css({ display: "contents" })}>
								<span className={sectionDescClass}>{sample.label}</span>
								<div className={motionTrackClass}>
									<span className={sample.cls} />
								</div>
							</div>
						))}
					</div>
				</section>

				{/* 3. TextField & TextArea */}
				<section className={sectionClass}>
					<div>
						<h2 className={sectionTitleClass}>
							3. TextField & TextArea (Base UI Field)
						</h2>
						<p className={sectionDescClass}>
							Outlined Material inputs with automatic label/description/error
							ARIA wiring.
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
							label="Default field"
							placeholder="Enter a short title"
							description="Helper text sits cleanly below the outlined field."
						/>
						<TextField
							label="Required large field"
							size="lg"
							required
							placeholder="you@example.com"
							description="46px height for auth and hero forms."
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
							Focus trap, ESC dismiss, backdrop scrim, and safe initial focus on
							Cancel for destructive actions.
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
			</main>
		</div>
	);
}
