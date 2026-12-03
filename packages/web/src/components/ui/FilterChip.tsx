import { Toggle } from "@base-ui/react/toggle";
import { css, cx } from "@styled-system/css";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { focusRingClass, stateLayerClass } from "@/styles/md3-interaction";

const HOVERED = "&:is(:hover, [data-hover]):not(:disabled, [data-disabled])";

/**
 * MD3 filter chip (Compose FilterChipTokens, flat style): 32px tall, 8px
 * corners, `labelLarge`. Unselected: `outlineVariant` outline. Selected:
 * `secondaryContainer` with a leading checkmark that grows in.
 */
const chipClass = css({
	display: "inline-flex",
	alignItems: "center",
	flexShrink: 0,
	height: "32px",
	paddingInlineStart: "16px",
	paddingInlineEnd: "16px",
	borderRadius: "sm",
	borderWidth: "1px",
	borderStyle: "solid",
	borderColor: "md.outlineVariant",
	backgroundColor: "transparent",
	color: "md.onSurfaceVariant",
	textStyle: "labelLarge",
	whiteSpace: "nowrap",
	cursor: "pointer",
	userSelect: "none",
	WebkitTapHighlightColor: "transparent",
	// Padding moves (spatial spring); colours and elevation fade (effects).
	transitionProperty:
		"padding-inline-start, background-color, color, border-color, box-shadow",
	transitionDuration:
		"token(durations.fastSpatial), token(durations.defaultEffects), token(durations.defaultEffects), token(durations.defaultEffects), token(durations.defaultEffects)",
	transitionTimingFunction:
		"token(easings.fastSpatial), token(easings.defaultEffects), token(easings.defaultEffects), token(easings.defaultEffects), token(easings.defaultEffects)",
	_pressed: {
		paddingInlineStart: "8px",
		backgroundColor: "md.secondaryContainer",
		borderColor: "md.secondaryContainer",
		color: "md.onSecondaryContainer",
		"@media (hover: hover)": {
			[HOVERED]: { boxShadow: "elevation1" },
		},
	},
	_disabled: {
		cursor: "not-allowed",
		color: "md.onSurface/38",
		borderColor: "md.onSurface/12",
	},
});

/** Leading checkmark slot: collapsed until the chip is selected. */
const checkSlotClass = css({
	display: "inline-flex",
	alignItems: "center",
	overflow: "hidden",
	width: 0,
	marginInlineEnd: 0,
	opacity: 0,
	transitionProperty: "width, margin-inline-end, opacity",
	transitionDuration:
		"token(durations.fastSpatial), token(durations.fastSpatial), token(durations.defaultEffects)",
	transitionTimingFunction:
		"token(easings.fastSpatial), token(easings.fastSpatial), token(easings.defaultEffects)",
	"[data-pressed] > &": {
		width: "18px",
		marginInlineEnd: "8px",
		opacity: 1,
	},
	"& svg": {
		width: "18px",
		height: "18px",
		flexShrink: 0,
	},
});

export type FilterChipProps = {
	children: ReactNode;
	/** Controlled selected state. */
	pressed?: boolean;
	defaultPressed?: boolean;
	onPressedChange?: (pressed: boolean) => void;
	disabled?: boolean;
	value?: string;
};

export function FilterChip({
	children,
	onPressedChange,
	...props
}: FilterChipProps) {
	return (
		<Toggle
			{...props}
			onPressedChange={(pressed) => onPressedChange?.(pressed)}
			className={cx(chipClass, stateLayerClass, focusRingClass)}
		>
			<span aria-hidden="true" className={checkSlotClass}>
				<Check />
			</span>
			{children}
		</Toggle>
	);
}
