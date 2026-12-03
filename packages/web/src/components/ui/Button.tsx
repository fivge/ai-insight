import { cva, cx } from "@styled-system/css";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { focusRingClass, stateLayerClass } from "@/styles/md3-interaction";
import { CircularProgressIcon } from "./Spinner";

const PRESSED = "&:is(:active, [data-active]):not(:disabled, [data-disabled])";

/**
 * Size, typography and shape of MD3 Expressive buttons, shared by `Button`
 * and `ToggleButton` (Compose `ButtonXSmall/Small/MediumTokens`):
 *
 * | size | MD3 | height | round | square | pressed |
 * | ---- | --- | ------ | ----- | ------ | ------- |
 * | sm   | XS  | 32px   | 16px  | 12px   | 8px     |
 * | md   | S   | 40px   | 20px  | 12px   | 8px     |
 * | lg   | M   | 56px   | 28px  | 16px   | 12px    |
 *
 * "Round" corners are half the height in pixels rather than `9999px`, so the
 * radius interpolates smoothly while morphing. Selected toggles swap round and
 * square; pressing morphs to the tighter "pressed" radius.
 */
export const buttonShapeRecipe = cva({
	base: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		fontWeight: 500,
		cursor: "pointer",
		whiteSpace: "nowrap",
		userSelect: "none",
		textDecoration: "none",
		// Border colour belongs to the colour recipes only: two atomic classes
		// for the same property would resolve by stylesheet order, not intent.
		borderWidth: "1px",
		borderStyle: "solid",
		WebkitTapHighlightColor: "transparent",
		"& svg": {
			flexShrink: 0,
		},
		_disabled: {
			cursor: "not-allowed",
		},
	},
	variants: {
		size: {
			sm: {
				height: "32px",
				paddingInline: "12px",
				gap: "4px",
				fontSize: "14px",
				lineHeight: "20px",
				letterSpacing: "0.1px",
				"& svg": { width: "20px", height: "20px" },
			},
			md: {
				height: "40px",
				paddingInline: "16px",
				gap: "8px",
				fontSize: "14px",
				lineHeight: "20px",
				letterSpacing: "0.1px",
				"& svg": { width: "20px", height: "20px" },
			},
			lg: {
				height: "56px",
				paddingInline: "24px",
				gap: "8px",
				fontSize: "16px",
				lineHeight: "24px",
				letterSpacing: "0.15px",
				"& svg": { width: "24px", height: "24px" },
			},
		},
		shape: {
			round: {},
			square: {},
		},
		motion: {
			// Buttons morph with a non-bouncing effects spring (Compose Button.kt).
			effects: {
				transitionProperty:
					"border-radius, background-color, color, border-color, box-shadow",
				transitionDuration: "defaultEffects",
				transitionTimingFunction: "defaultEffects",
			},
			// Toggle buttons morph shape with the fast spatial spring
			// (Compose ToggleButton.kt); colours still use the effects spring.
			spatial: {
				transitionProperty:
					"border-radius, background-color, color, border-color, box-shadow",
				transitionDuration:
					"token(durations.fastSpatial), token(durations.defaultEffects), token(durations.defaultEffects), token(durations.defaultEffects), token(durations.defaultEffects)",
				transitionTimingFunction:
					"token(easings.fastSpatial), token(easings.defaultEffects), token(easings.defaultEffects), token(easings.defaultEffects), token(easings.defaultEffects)",
			},
		},
		fullWidth: {
			true: {
				width: "100%",
			},
		},
	},
	compoundVariants: [
		{
			size: "sm",
			shape: "round",
			css: { borderRadius: "16px", _pressed: { borderRadius: "md" } },
		},
		{
			size: "sm",
			shape: "square",
			css: { borderRadius: "md", _pressed: { borderRadius: "16px" } },
		},
		{
			size: "md",
			shape: "round",
			css: { borderRadius: "20px", _pressed: { borderRadius: "md" } },
		},
		{
			size: "md",
			shape: "square",
			css: { borderRadius: "md", _pressed: { borderRadius: "20px" } },
		},
		{
			size: "lg",
			shape: "round",
			css: { borderRadius: "28px", _pressed: { borderRadius: "lg" } },
		},
		{
			size: "lg",
			shape: "square",
			css: { borderRadius: "lg", _pressed: { borderRadius: "28px" } },
		},
		// Pressing wins over the selected shape (higher selector specificity).
		{ size: "sm", css: { [PRESSED]: { borderRadius: "sm" } } },
		{ size: "md", css: { [PRESSED]: { borderRadius: "sm" } } },
		{ size: "lg", css: { [PRESSED]: { borderRadius: "md" } } },
	],
	defaultVariants: {
		size: "md",
		shape: "round",
		motion: "effects",
	},
});

const HOVERED = "&:is(:hover, [data-hover]):not(:disabled, [data-disabled])";

const disabledFilled = {
	backgroundColor: "md.onSurface/12",
	color: "md.onSurface/38",
	boxShadow: "elevation0",
} as const;

/** MD3 button colour roles (Compose Filled/FilledTonal/Outlined/TextButtonTokens). */
const buttonColorRecipe = cva({
	variants: {
		variant: {
			// MD3 Filled button.
			primary: {
				backgroundColor: "md.primary",
				borderColor: "transparent",
				color: "md.onPrimary",
				boxShadow: "elevation0",
				[HOVERED]: { boxShadow: "elevation1" },
				_disabled: disabledFilled,
			},
			// MD3 Filled tonal button.
			tonal: {
				backgroundColor: "md.secondaryContainer",
				borderColor: "transparent",
				color: "md.onSecondaryContainer",
				boxShadow: "elevation0",
				[HOVERED]: { boxShadow: "elevation1" },
				_disabled: disabledFilled,
			},
			// MD3 Outlined button.
			secondary: {
				backgroundColor: "transparent",
				color: "md.onSurfaceVariant",
				borderColor: "md.outlineVariant",
				_disabled: {
					color: "md.onSurface/38",
					borderColor: "md.onSurface/12",
				},
			},
			// Filled button with error roles, for destructive actions.
			danger: {
				backgroundColor: "md.error",
				borderColor: "transparent",
				color: "md.onError",
				boxShadow: "elevation0",
				[HOVERED]: { boxShadow: "elevation1" },
				_disabled: disabledFilled,
			},
			// MD3 Text button.
			ghost: {
				backgroundColor: "transparent",
				borderColor: "transparent",
				color: "md.primary",
				_disabled: {
					color: "md.onSurface/38",
				},
			},
		},
	},
	defaultVariants: {
		variant: "primary",
	},
});

export type ButtonVariant =
	| "primary"
	| "tonal"
	| "secondary"
	| "danger"
	| "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export type ButtonShape = "round" | "square";

export type ButtonProps = Omit<ComponentPropsWithRef<"button">, "className"> & {
	variant?: ButtonVariant;
	size?: ButtonSize;
	shape?: ButtonShape;
	fullWidth?: boolean;
	isPending?: boolean;
	children: ReactNode;
};

export function Button({
	variant = "primary",
	size = "md",
	shape = "round",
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
			className={cx(
				buttonShapeRecipe({ size, shape, fullWidth, motion: "effects" }),
				buttonColorRecipe({ variant }),
				stateLayerClass,
				focusRingClass,
			)}
			{...props}
		>
			{isPending && <CircularProgressIcon />}
			{children}
		</button>
	);
}
