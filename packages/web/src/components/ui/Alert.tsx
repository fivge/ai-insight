import { css, cva } from "@styled-system/css";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";

const alertRecipe = cva({
	base: {
		width: "100%",
		display: "flex",
		alignItems: "flex-start",
		gap: "12px",
		padding: "12px 16px",
		borderRadius: "md",
		borderWidth: "1px",
		borderStyle: "solid",
		borderLeftWidth: "3px",
		outline: "none",
		// Enter: fade (effects spring) and settle down into place (spatial
		// spring, which collapses to 0ms for reduced motion).
		transitionProperty: "opacity, transform",
		transitionDuration:
			"token(durations.defaultEffects), token(durations.defaultSpatial)",
		transitionTimingFunction:
			"token(easings.defaultEffects), token(easings.defaultSpatial)",
		_starting: {
			opacity: 0,
			transform: "translateY(-8px)",
		},
	},
	variants: {
		variant: {
			error: {
				backgroundColor: "md.errorContainer",
				color: "md.onErrorContainer",
				borderColor: "md.error",
			},
			info: {
				backgroundColor: "md.primaryContainer",
				color: "md.onPrimaryContainer",
				borderColor: "md.primary",
			},
			success: {
				backgroundColor: "md.tertiaryContainer",
				color: "md.onTertiaryContainer",
				borderColor: "md.tertiary",
			},
		},
	},
	defaultVariants: {
		variant: "error",
	},
});

const iconClass = css({
	width: "18px",
	height: "18px",
	flexShrink: 0,
	marginTop: "1px",
});

const bodyClass = css({
	display: "flex",
	flexDirection: "column",
	gap: "2px",
	minWidth: 0,
});

const titleClass = css({
	fontSize: "14px",
	fontWeight: 600,
	lineHeight: "1.4",
	margin: 0,
});

const contentClass = css({
	fontSize: "13px",
	lineHeight: "1.5",
	margin: 0,
});

export type AlertVariant = "error" | "info" | "success";

export type AlertProps = {
	variant?: AlertVariant;
	title: string;
	children: ReactNode;
	autoFocus?: boolean;
};

export function Alert({
	variant = "error",
	title,
	children,
	autoFocus = false,
}: AlertProps) {
	const alertRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (autoFocus) {
			alertRef.current?.focus();
		}
	}, [autoFocus]);

	const Icon =
		variant === "error"
			? AlertCircle
			: variant === "success"
				? CheckCircle2
				: Info;

	return (
		<div
			ref={alertRef}
			role="alert"
			tabIndex={autoFocus ? -1 : undefined}
			className={alertRecipe({ variant })}
		>
			<Icon aria-hidden="true" className={iconClass} />
			<div className={bodyClass}>
				<p className={titleClass}>{title}</p>
				<div className={contentClass}>{children}</div>
			</div>
		</div>
	);
}
