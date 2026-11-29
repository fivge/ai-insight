import { css, cva } from "@styled-system/css";
import { X } from "lucide-react";
import type { ReactNode } from "react";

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

const tagRecipe = cva({
	base: {
		display: "inline-flex",
		alignItems: "center",
		gap: "6px",
		height: "32px",
		paddingInline: "12px",
		borderRadius: "sm",
		fontSize: "13px",
		fontWeight: 500,
		lineHeight: 1,
		borderWidth: "1px",
		borderStyle: "solid",
		maxWidth: "100%",
	},
	variants: {
		variant: {
			tonal: {
				backgroundColor: "md.primaryContainer",
				color: "md.onPrimaryContainer",
				borderColor: "md.outlineVariant",
			},
			outlined: {
				backgroundColor: "md.surfaceContainerLowest",
				color: "md.onSurfaceVariant",
				borderColor: "md.outline",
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

const removeButtonClass = css({
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
	width: "18px",
	height: "18px",
	marginRight: "-4px",
	padding: 0,
	border: "none",
	borderRadius: "full",
	backgroundColor: "transparent",
	color: "inherit",
	cursor: "pointer",
	opacity: 0.78,
	transition: "opacity 120ms ease, background-color 120ms ease",
	_hover: {
		opacity: 1,
		backgroundColor: "md.surfaceContainerHigh",
	},
	_focusVisible: {
		outlineWidth: "2px",
		outlineStyle: "solid",
		outlineColor: "md.primary",
	},
});

export type TagProps = {
	children: string;
	variant?: "tonal" | "outlined";
	onRemove?: () => void;
};

export function Tag({ children, variant = "tonal", onRemove }: TagProps) {
	return (
		<li className={tagRecipe({ variant })}>
			<span className={textClass}>{children}</span>
			{onRemove && (
				<button
					type="button"
					onClick={onRemove}
					aria-label={`Remove ${children}`}
					className={removeButtonClass}
				>
					<X aria-hidden="true" size={12} />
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
