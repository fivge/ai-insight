import { css, cva } from "@styled-system/css";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const buttonRecipe = cva({
	base: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		gap: "8px",
		borderRadius: "full",
		fontWeight: 500,
		letterSpacing: "0.01em",
		cursor: "pointer",
		whiteSpace: "nowrap",
		userSelect: "none",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: "transparent",
		transition:
			"background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease, transform 100ms ease, opacity 150ms ease",
		_focusVisible: {
			outlineWidth: "2px",
			outlineStyle: "solid",
			outlineColor: "md.primary",
			outlineOffset: "2px",
		},
		_active: {
			transform: "translateY(0.5px)",
		},
		_disabled: {
			opacity: 0.45,
			cursor: "not-allowed",
			boxShadow: "none",
			transform: "none",
		},
	},
	variants: {
		variant: {
			primary: {
				backgroundColor: "md.primary",
				color: "md.onPrimary",
				boxShadow: "elevation1",
				_hover: {
					boxShadow: "elevation2",
					filter: "brightness(1.06)",
				},
				_active: {
					boxShadow: "elevation1",
					filter: "brightness(0.96)",
				},
			},
			tonal: {
				backgroundColor: "md.primaryContainer",
				color: "md.onPrimaryContainer",
				_hover: {
					boxShadow: "elevation1",
					filter: "brightness(0.97)",
				},
			},
			secondary: {
				backgroundColor: "md.surfaceContainerLowest",
				color: "md.onSurface",
				borderColor: "md.outline",
				_hover: {
					backgroundColor: "md.surfaceContainer",
					borderColor: "md.primary",
				},
			},
			danger: {
				backgroundColor: "md.error",
				color: "md.onError",
				boxShadow: "elevation1",
				_hover: {
					boxShadow: "elevation2",
					filter: "brightness(1.06)",
				},
			},
			ghost: {
				backgroundColor: "transparent",
				color: "md.primary",
				_hover: {
					backgroundColor: "md.surfaceContainerHigh",
				},
			},
		},
		size: {
			sm: {
				height: "32px",
				paddingInline: "16px",
				fontSize: "13px",
			},
			md: {
				height: "40px",
				paddingInline: "24px",
				fontSize: "14px",
			},
			lg: {
				height: "46px",
				paddingInline: "28px",
				fontSize: "15px",
			},
		},
		fullWidth: {
			true: {
				width: "100%",
			},
		},
	},
	defaultVariants: {
		variant: "primary",
		size: "md",
	},
});

const spinnerClass = css({
	width: "16px",
	height: "16px",
	animation: "spin 800ms linear infinite",
	flexShrink: 0,
});

export type ButtonVariant =
	| "primary"
	| "tonal"
	| "secondary"
	| "danger"
	| "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"className"
> & {
	variant?: ButtonVariant;
	size?: ButtonSize;
	fullWidth?: boolean;
	isPending?: boolean;
	children: ReactNode;
};

export function Button({
	variant = "primary",
	size = "md",
	fullWidth = false,
	isPending = false,
	disabled = false,
	type = "button",
	children,
	...props
}: ButtonProps) {
	return (
		<button
			type={type}
			disabled={disabled || isPending}
			aria-busy={isPending || undefined}
			className={buttonRecipe({ variant, size, fullWidth })}
			{...props}
		>
			{isPending && <Loader2 aria-hidden="true" className={spinnerClass} />}
			{children}
		</button>
	);
}
