import { css } from "@styled-system/css";

const ENABLED = ":not(:disabled, [data-disabled], [aria-disabled=true])";

/**
 * MD3 state layer: a `currentColor` overlay whose opacity reflects the
 * interaction state (hover 8%, focus 10%, pressed 10%). It sits above the
 * container colour but below the content, and follows the host's (possibly
 * animating) corner radius.
 *
 * Compose with a component's own classes via `cx()`.
 */
export const stateLayerClass = css({
	position: "relative",
	isolation: "isolate",
	_before: {
		content: '""',
		position: "absolute",
		inset: 0,
		zIndex: -1,
		borderRadius: "inherit",
		backgroundColor: "currentColor",
		opacity: 0,
		pointerEvents: "none",
		transitionProperty: "opacity",
		transitionDuration: "defaultEffects",
		transitionTimingFunction: "defaultEffects",
	},
	"@media (hover: hover)": {
		[`&:is(:hover, [data-hover])${ENABLED}::before`]: {
			opacity: "state.hover",
		},
	},
	"&:is(:focus-visible, [data-focus-visible])::before": {
		opacity: "state.focus",
	},
	[`&:is(:active, [data-active])${ENABLED}::before`]: {
		opacity: "state.pressed",
	},
});

/**
 * MD3 focus ring: 3px `secondary` outline, 2px outside the container.
 * It briefly grows to 8px when it appears (disabled for reduced motion).
 */
export const focusRingClass = css({
	outlineStyle: "none",
	_focusVisible: {
		outlineStyle: "solid",
		outlineWidth: "3px",
		outlineColor: "md.secondary",
		outlineOffset: "2px",
		animation: "focusRing",
	},
});

/**
 * Marks a page's main content region for the MD3 "fade through" view
 * transition configured in `panda.config.ts`. Use on exactly one element per
 * page.
 */
export const pageTransitionClass = css({
	viewTransitionName: "md3-page",
});
