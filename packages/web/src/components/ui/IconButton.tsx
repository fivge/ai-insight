import { Toggle } from "@base-ui/react/toggle";
import { cva, cx } from "@styled-system/css";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { focusRingClass, stateLayerClass } from "@/styles/md3-interaction";
import {
	type ButtonShape,
	type ButtonSize,
	buttonShapeRecipe,
} from "./button-shape";

const disabledFilled = {
	backgroundColor: "md.onSurface/12",
	color: "md.onSurface/38",
} as const;

/**
 * MD3 icon button colours (Compose Standard/Filled/FilledTonal/Outlined
 * IconButtonTokens), for plain (non-toggle) icon buttons.
 */
const iconColorRecipe = cva({
	variants: {
		variant: {
			standard: {
				backgroundColor: "transparent",
				borderColor: "transparent",
				color: "md.onSurfaceVariant",
				_disabled: { color: "md.onSurface/38" },
			},
			filled: {
				backgroundColor: "md.primary",
				borderColor: "transparent",
				color: "md.onPrimary",
				_disabled: disabledFilled,
			},
			tonal: {
				backgroundColor: "md.secondaryContainer",
				borderColor: "transparent",
				color: "md.onSecondaryContainer",
				_disabled: disabledFilled,
			},
			outlined: {
				backgroundColor: "transparent",
				borderColor: "md.outlineVariant",
				color: "md.onSurfaceVariant",
				_disabled: { color: "md.onSurface/38" },
			},
		},
	},
});

/**
 * Toggle icon button colours: `Unselected*` at rest, `Selected*` when
 * Base UI sets `data-pressed` (Panda `_pressed`).
 */
const iconToggleColorRecipe = cva({
	variants: {
		variant: {
			standard: {
				backgroundColor: "transparent",
				borderColor: "transparent",
				color: "md.onSurfaceVariant",
				_pressed: { color: "md.primary" },
				_disabled: { color: "md.onSurface/38" },
			},
			filled: {
				backgroundColor: "md.surfaceContainer",
				borderColor: "transparent",
				color: "md.onSurfaceVariant",
				_pressed: { backgroundColor: "md.primary", color: "md.onPrimary" },
				_disabled: disabledFilled,
			},
			tonal: {
				backgroundColor: "md.secondaryContainer",
				borderColor: "transparent",
				color: "md.onSecondaryContainer",
				_pressed: {
					backgroundColor: "md.secondary",
					color: "md.onSecondary",
				},
				_disabled: disabledFilled,
			},
			outlined: {
				backgroundColor: "transparent",
				borderColor: "md.outlineVariant",
				color: "md.onSurfaceVariant",
				_pressed: {
					backgroundColor: "md.inverseSurface",
					borderColor: "md.inverseSurface",
					color: "md.inverseOnSurface",
				},
				_disabled: { color: "md.onSurface/38" },
			},
		},
	},
});

export type IconButtonVariant = "standard" | "filled" | "tonal" | "outlined";

type IconButtonBaseProps = {
	/** Required: icon buttons have no visible label. */
	"aria-label": string;
	/** The icon, e.g. a lucide-react element. */
	children: ReactNode;
	variant?: IconButtonVariant;
	size?: ButtonSize;
	shape?: ButtonShape;
	disabled?: boolean;
};

type ToggleProps = {
	/** Controlled selected state; makes this a toggle icon button. */
	pressed?: boolean;
	defaultPressed?: boolean;
	onPressedChange?: (pressed: boolean) => void;
	/** Identifies the toggle inside a Base UI toggle group. */
	value?: string;
};

export type IconButtonProps = IconButtonBaseProps &
	ToggleProps &
	Omit<
		ComponentPropsWithRef<"button">,
		"className" | "children" | "aria-label" | keyof ToggleProps
	>;

/**
 * MD3 icon button. Passing `pressed`, `defaultPressed` or `onPressedChange`
 * turns it into a toggle (Base UI `Toggle`), whose selected state morphs the
 * shape with the fast spatial spring like `ToggleButton`.
 */
export function IconButton({
	variant = "standard",
	size = "md",
	shape = "round",
	pressed,
	defaultPressed,
	onPressedChange,
	type = "button",
	children,
	...props
}: IconButtonProps) {
	const isToggle =
		pressed !== undefined ||
		defaultPressed !== undefined ||
		onPressedChange !== undefined;

	const className = cx(
		buttonShapeRecipe({
			size,
			shape,
			content: "icon",
			motion: isToggle ? "spatial" : "effects",
		}),
		isToggle
			? iconToggleColorRecipe({ variant })
			: iconColorRecipe({ variant }),
		stateLayerClass,
		focusRingClass,
	);

	if (isToggle) {
		return (
			<Toggle
				{...props}
				pressed={pressed}
				defaultPressed={defaultPressed}
				onPressedChange={(next) => onPressedChange?.(next)}
				className={className}
			>
				{children}
			</Toggle>
		);
	}

	return (
		<button type={type} className={className} {...props}>
			{children}
		</button>
	);
}
