import { css, cva } from "@styled-system/css";
import { type ReactNode, useSyncExternalStore } from "react";

function subscribeToScroll(onChange: () => void) {
	window.addEventListener("scroll", onChange, { passive: true });
	return () => window.removeEventListener("scroll", onChange);
}

/** Whether the window has scrolled away from the top (false during SSR). */
function useIsScrolled() {
	return useSyncExternalStore(
		subscribeToScroll,
		() => window.scrollY > 0,
		() => false,
	);
}

/**
 * MD3 small / center-aligned top app bar: 64px tall, `surface` at rest and
 * `surfaceContainer` once content scrolls underneath it (no shadow, per MD3).
 */
const barRecipe = cva({
	base: {
		position: "sticky",
		top: 0,
		zIndex: 40,
		display: "grid",
		alignItems: "center",
		gap: "4px",
		minHeight: "64px",
		paddingInline: "4px",
		backgroundColor: "md.surface",
		color: "md.onSurface",
		transitionProperty: "background-color",
		transitionDuration: "defaultEffects",
		transitionTimingFunction: "defaultEffects",
		"&[data-scrolled]": {
			backgroundColor: "md.surfaceContainer",
		},
	},
	variants: {
		variant: {
			small: {
				gridTemplateColumns: "auto minmax(0, 1fr) auto",
			},
			centerAligned: {
				gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
				textAlign: "center",
			},
		},
	},
	defaultVariants: {
		variant: "small",
	},
});

const slotClass = css({
	display: "flex",
	alignItems: "center",
	gap: "4px",
	minWidth: 0,
});

const titleClass = css({
	margin: 0,
	paddingInline: "12px",
	textStyle: "titleLarge",
	color: "md.onSurface",
	overflow: "hidden",
	textOverflow: "ellipsis",
	whiteSpace: "nowrap",
});

const actionsClass = css({
	display: "flex",
	alignItems: "center",
	justifyContent: "flex-end",
	gap: "4px",
	paddingInlineEnd: "4px",
	minWidth: 0,
});

export type TopAppBarProps = {
	/** Page title, rendered as an `<h1>` (MD3 `titleLarge`). */
	title: ReactNode;
	/** Leading navigation slot, typically a standard `IconButton`. */
	navigation?: ReactNode;
	/** Trailing action slot: icon buttons, a menu, or a small text button. */
	actions?: ReactNode;
	variant?: "small" | "centerAligned";
	/** Forces the scrolled colour, e.g. when an inner region scrolls. */
	scrolled?: boolean;
};

export function TopAppBar({
	title,
	navigation,
	actions,
	variant = "small",
	scrolled,
}: TopAppBarProps) {
	const windowScrolled = useIsScrolled();
	const isScrolled = scrolled ?? windowScrolled;

	return (
		<header
			data-scrolled={isScrolled || undefined}
			className={barRecipe({ variant })}
		>
			<div className={slotClass}>{navigation}</div>
			<h1 className={titleClass}>{title}</h1>
			<div className={actionsClass}>{actions}</div>
		</header>
	);
}
