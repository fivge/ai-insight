import { css, cva, cx } from "@styled-system/css";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { focusRingClass, stateLayerClass } from "@/styles/md3-interaction";

const listWrapperClass = css({
	display: "flex",
	flexDirection: "column",
	gap: "6px",
});

const listLabelClass = css({
	fontSize: "13px",
	fontWeight: 500,
	color: "md.onSurface",
});

const listClass = css({
	display: "flex",
	flexWrap: "wrap",
	gap: "6px",
	padding: 0,
	margin: 0,
	listStyle: "none",
});

/** MD3 chip: 32px tall, 8px corners, `labelLarge` text. */
const tagRecipe = cva({
	base: {
		display: "inline-flex",
		alignItems: "center",
		gap: "8px",
		height: "32px",
		paddingInline: "16px",
		borderRadius: "sm",
		fontSize: "14px",
		fontWeight: 500,
		lineHeight: "20px",
		letterSpacing: "0.1px",
		borderWidth: "1px",
		borderStyle: "solid",
		maxWidth: "100%",
	},
	variants: {
		variant: {
			// Selected filter chip colours.
			tonal: {
				backgroundColor: "md.secondaryContainer",
				color: "md.onSecondaryContainer",
				borderColor: "transparent",
			},
			// Unselected / input chip colours.
			outlined: {
				backgroundColor: "transparent",
				color: "md.onSurfaceVariant",
				borderColor: "md.outlineVariant",
			},
		},
		removable: {
			// Editable chips pop in when added: fade (effects spring) plus a
			// slight scale-up (fast spatial spring, skipped for reduced motion).
			true: {
				paddingInlineEnd: "5px",
				transitionProperty: "opacity, transform",
				transitionDuration:
					"token(durations.defaultEffects), token(durations.fastSpatial)",
				transitionTimingFunction:
					"token(easings.defaultEffects), token(easings.fastSpatial)",
				_starting: {
					opacity: 0,
					transform: "scale(0.8)",
				},
			},
		},
	},
	defaultVariants: {
		variant: "tonal",
	},
});

const textClass = css({
	overflow: "hidden",
	textOverflow: "ellipsis",
	whiteSpace: "nowrap",
});

/** Trailing 18px "remove" icon with its own circular state layer. */
const removeButtonClass = css({
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
	flexShrink: 0,
	width: "24px",
	height: "24px",
	marginInlineStart: "-5px",
	padding: 0,
	border: "none",
	borderRadius: "full",
	backgroundColor: "transparent",
	color: "inherit",
	cursor: "pointer",
});

export type TagProps = {
	children: string;
	variant?: "tonal" | "outlined";
	onRemove?: () => void;
};

export function Tag({ children, variant = "tonal", onRemove }: TagProps) {
	return (
		<li className={tagRecipe({ variant, removable: Boolean(onRemove) })}>
			<span className={textClass}>{children}</span>
			{onRemove && (
				<button
					type="button"
					onClick={onRemove}
					aria-label={`Remove ${children}`}
					className={cx(removeButtonClass, stateLayerClass, focusRingClass)}
				>
					<X aria-hidden="true" size={18} />
				</button>
			)}
		</li>
	);
}

export type TagListProps = {
	label?: string;
	ariaLabel?: string;
	children: ReactNode;
};

export function TagList({ label, ariaLabel, children }: TagListProps) {
	return (
		<div className={listWrapperClass}>
			{label && <span className={listLabelClass}>{label}</span>}
			<ul aria-label={ariaLabel ?? label} className={listClass}>
				{children}
			</ul>
		</div>
	);
}
