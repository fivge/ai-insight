import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { css, cva, cx } from "@styled-system/css";
import { focusRingClass, stateLayerClass } from "@/styles/md3-interaction";

const HOVERED = "&:is(:hover, [data-hover]):not(:disabled, [data-disabled])";

/**
 * MD3 cards (Compose Elevated/Filled/OutlinedCardTokens): 12px corners,
 * `onSurface` content. Interactive cards raise one elevation level on hover.
 */
const cardRecipe = cva({
	base: {
		display: "flex",
		flexDirection: "column",
		minWidth: 0,
		borderRadius: "md",
		// Every variant keeps a 1px border so switching variants never shifts
		// layout; only `outlined` makes it visible.
		borderWidth: "1px",
		borderStyle: "solid",
		color: "md.onSurface",
		textAlign: "start",
		font: "inherit",
	},
	variants: {
		variant: {
			elevated: {
				backgroundColor: "md.surfaceContainerLow",
				borderColor: "transparent",
				boxShadow: "elevation1",
			},
			filled: {
				backgroundColor: "md.surfaceContainerHighest",
				borderColor: "transparent",
				boxShadow: "elevation0",
			},
			outlined: {
				backgroundColor: "md.surface",
				borderColor: "md.outlineVariant",
				boxShadow: "elevation0",
			},
		},
		padding: {
			none: {},
			md: { padding: "16px", gap: "12px" },
			lg: { padding: { base: "16px", sm: "24px" }, gap: "16px" },
		},
		interactive: {
			true: {
				cursor: "pointer",
				transitionProperty: "box-shadow",
				transitionDuration: "defaultEffects",
				transitionTimingFunction: "defaultEffects",
				WebkitTapHighlightColor: "transparent",
				_disabled: { cursor: "not-allowed", opacity: 0.38 },
			},
		},
	},
	compoundVariants: [
		{
			variant: "elevated",
			interactive: true,
			css: {
				"@media (hover: hover)": { [HOVERED]: { boxShadow: "elevation2" } },
			},
		},
		{
			variant: "filled",
			interactive: true,
			css: {
				"@media (hover: hover)": { [HOVERED]: { boxShadow: "elevation1" } },
			},
		},
		{
			variant: "outlined",
			interactive: true,
			css: {
				"@media (hover: hover)": { [HOVERED]: { boxShadow: "elevation1" } },
			},
		},
	],
	defaultVariants: {
		variant: "elevated",
		padding: "md",
	},
});

const resetButtonClass = css({
	width: "100%",
	margin: 0,
	appearance: "none",
});

export type CardVariant = "elevated" | "filled" | "outlined";

export type CardProps = useRender.ComponentProps<"div"> & {
	variant?: CardVariant;
	padding?: "none" | "md" | "lg";
	/**
	 * Adds the MD3 state layer, focus ring and hover elevation. Use together
	 * with a focusable `render`, e.g. `render={<button type="button" />}` or a
	 * router `<Link />`.
	 */
	interactive?: boolean;
};

/**
 * MD3 card container. Renders a `<div>` by default; pass `render` to use
 * another element (`<article />`, `<button />`, `<Link />`, …).
 */
export function Card({
	variant = "elevated",
	padding = "md",
	interactive = false,
	render,
	className,
	...props
}: CardProps) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps<"div">(
			{
				className: cx(
					cardRecipe({ variant, padding, interactive }),
					interactive && resetButtonClass,
					interactive && stateLayerClass,
					interactive && focusRingClass,
				),
			},
			{ ...props, className },
		),
	});
}
