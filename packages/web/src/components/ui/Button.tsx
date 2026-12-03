import { cva, cx } from "@styled-system/css";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { focusRingClass, stateLayerClass } from "@/styles/md3-interaction";
import {
	type ButtonShape,
	type ButtonSize,
	buttonShapeRecipe,
} from "./button-shape";
import { CircularProgressIcon } from "./Spinner";

export type { ButtonShape, ButtonSize };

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
				buttonShapeRecipe({
					size,
					shape,
					fullWidth,
					content: "label",
					motion: "effects",
				}),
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
