import { css, cva } from "@styled-system/css";
import type { ReactNode } from "react";

const containerClass = css({
	display: "flex",
	flexDirection: "column",
	alignItems: "center",
	justifyContent: "center",
	textAlign: "center",
	gap: "12px",
	padding: { base: "32px 20px", sm: "48px 32px" },
	borderRadius: "md",
	backgroundColor: "md.surfaceContainerLow",
	borderWidth: "1px",
	borderStyle: "solid",
	borderColor: "md.outlineVariant",
});

const iconBadgeRecipe = cva({
	base: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		width: "48px",
		height: "48px",
		borderRadius: "lg",
	},
	variants: {
		tone: {
			neutral: {
				backgroundColor: "md.primaryContainer",
				color: "md.onPrimaryContainer",
			},
			error: {
				backgroundColor: "md.errorContainer",
				color: "md.onErrorContainer",
			},
		},
	},
	defaultVariants: {
		tone: "neutral",
	},
});

const titleClass = css({
	fontSize: "17px",
	fontWeight: 600,
	lineHeight: "1.35",
	margin: 0,
	color: "md.onSurface",
});

const descriptionClass = css({
	fontSize: "14px",
	lineHeight: "1.55",
	color: "md.onSurfaceVariant",
	maxWidth: "420px",
	margin: 0,
});

const actionsClass = css({
	display: "flex",
	flexWrap: "wrap",
	justifyContent: "center",
	gap: "8px",
	marginTop: "4px",
});

export type EmptyStateProps = {
	icon: ReactNode;
	title: string;
	description: string;
	tone?: "neutral" | "error";
	actions?: ReactNode;
};

export function EmptyState({
	icon,
	title,
	description,
	tone = "neutral",
	actions,
}: EmptyStateProps) {
	return (
		<div className={containerClass}>
			<div aria-hidden="true" className={iconBadgeRecipe({ tone })}>
				{icon}
			</div>
			<h3 className={titleClass}>{title}</h3>
			<p className={descriptionClass}>{description}</p>
			{actions && <div className={actionsClass}>{actions}</div>}
		</div>
	);
}
