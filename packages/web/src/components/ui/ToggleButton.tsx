import { Toggle } from "@base-ui/react/toggle";
import { cva, cx } from "@styled-system/css";
import type { ReactNode } from "react";
import { focusRingClass, stateLayerClass } from "@/styles/md3-interaction";
import {
	type ButtonShape,
	type ButtonSize,
	buttonShapeRecipe,
} from "./button-shape";

const HOVERED = "&:is(:hover, [data-hover]):not(:disabled, [data-disabled])";

const disabledFilled = {
	backgroundColor: "md.onSurface/12",
	color: "md.onSurface/38",
	boxShadow: "elevation0",
} as const;

/**
 * MD3 toggle button colour roles (Compose Filled/FilledTonal/OutlinedButtonTokens
 * `Selected*` / `Unselected*`). `_pressed` matches Base UI's `data-pressed`,
 * i.e. the *selected* state; the physical press is handled by the shape recipe.
 */
const toggleColorRecipe = cva({
	variants: {
		variant: {
			filled: {
				backgroundColor: "md.surfaceContainer",
				borderColor: "transparent",
				color: "md.onSurfaceVariant",
				boxShadow: "elevation0",
				[HOVERED]: { boxShadow: "elevation1" },
				_pressed: {
					backgroundColor: "md.primary",
					color: "md.onPrimary",
				},
				_disabled: disabledFilled,
			},
			tonal: {
				backgroundColor: "md.secondaryContainer",
				borderColor: "transparent",
				color: "md.onSecondaryContainer",
				boxShadow: "elevation0",
				[HOVERED]: { boxShadow: "elevation1" },
				_pressed: {
					backgroundColor: "md.secondary",
					color: "md.onSecondary",
				},
				_disabled: disabledFilled,
			},
			outlined: {
				backgroundColor: "transparent",
				color: "md.onSurfaceVariant",
				borderColor: "md.outlineVariant",
				_pressed: {
					backgroundColor: "md.inverseSurface",
					color: "md.inverseOnSurface",
					borderColor: "md.inverseSurface",
				},
				_disabled: {
					backgroundColor: "transparent",
					color: "md.onSurface/38",
					borderColor: "md.onSurface/12",
				},
			},
		},
	},
	defaultVariants: {
		variant: "filled",
	},
});

export type ToggleButtonVariant = "filled" | "tonal" | "outlined";

export type ToggleButtonProps = {
	/** Controlled selected state. */
	pressed?: boolean;
	defaultPressed?: boolean;
	onPressedChange?: (pressed: boolean) => void;
	variant?: ToggleButtonVariant;
	size?: ButtonSize;
	/**
	 * Resting shape. Selecting a round toggle morphs it to square and vice
	 * versa, using the fast spatial spring.
	 */
	shape?: ButtonShape;
	disabled?: boolean;
	value?: string;
	"aria-label"?: string;
	children: ReactNode;
};

export function ToggleButton({
	variant = "filled",
	size = "md",
	shape = "round",
	onPressedChange,
	children,
	...props
}: ToggleButtonProps) {
	return (
		<Toggle
			{...props}
			onPressedChange={(pressed) => onPressedChange?.(pressed)}
			className={cx(
				buttonShapeRecipe({
					size,
					shape,
					content: "label",
					motion: "spatial",
				}),
				toggleColorRecipe({ variant }),
				stateLayerClass,
				focusRingClass,
			)}
		>
			{children}
		</Toggle>
	);
}
