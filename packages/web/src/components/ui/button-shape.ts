import { cva } from "@styled-system/css";

const PRESSED = "&:is(:active, [data-active]):not(:disabled, [data-disabled])";

/**
 * Size, typography and shape of MD3 Expressive buttons, shared by `Button`,
 * `ToggleButton` and `IconButton` (Compose `Button*Tokens` /
 * `IconButton*Tokens`, XS / S / M):
 *
 * | size | MD3 | height | round | square | pressed | label icon | icon button icon |
 * | ---- | --- | ------ | ----- | ------ | ------- | ---------- | ---------------- |
 * | sm   | XS  | 32px   | 16px  | 12px   | 8px     | 20px       | 20px             |
 * | md   | S   | 40px   | 20px  | 12px   | 8px     | 20px       | 24px             |
 * | lg   | M   | 56px   | 28px  | 16px   | 12px    | 24px       | 24px             |
 *
 * "Round" corners are half the height in pixels rather than `9999px`, so the
 * radius interpolates smoothly while morphing. Selected toggles swap round and
 * square; pressing morphs to the tighter "pressed" radius.
 *
 * Properties that depend on both `size` and `content` (padding, gap, width,
 * icon size) live only in compound variants, so no element ever carries two
 * atomic classes for the same property.
 */
export const buttonShapeRecipe = cva({
	base: {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
		cursor: "pointer",
		whiteSpace: "nowrap",
		userSelect: "none",
		textDecoration: "none",
		// Border colour belongs to the colour recipes only.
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
			sm: { height: "32px", textStyle: "labelLarge" },
			md: { height: "40px", textStyle: "labelLarge" },
			lg: { height: "56px", textStyle: "titleMedium" },
		},
		content: {
			label: {},
			icon: {},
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
			// Toggles morph shape with the fast spatial spring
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
		// Label buttons: padding, icon-label gap and icon size.
		{
			size: "sm",
			content: "label",
			css: {
				paddingInline: "12px",
				gap: "4px",
				"& svg": { width: "20px", height: "20px" },
			},
		},
		{
			size: "md",
			content: "label",
			css: {
				paddingInline: "16px",
				gap: "8px",
				"& svg": { width: "20px", height: "20px" },
			},
		},
		{
			size: "lg",
			content: "label",
			css: {
				paddingInline: "24px",
				gap: "8px",
				"& svg": { width: "24px", height: "24px" },
			},
		},
		// Icon buttons: square container with a centred icon.
		{
			size: "sm",
			content: "icon",
			css: {
				width: "32px",
				padding: 0,
				"& svg": { width: "20px", height: "20px" },
			},
		},
		{
			size: "md",
			content: "icon",
			css: {
				width: "40px",
				padding: 0,
				"& svg": { width: "24px", height: "24px" },
			},
		},
		{
			size: "lg",
			content: "icon",
			css: {
				width: "56px",
				padding: 0,
				"& svg": { width: "24px", height: "24px" },
			},
		},
		// Shape: round ↔ square, swapped when selected (`_pressed`).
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
		content: "label",
		shape: "round",
		motion: "effects",
	},
});

export type ButtonSize = "sm" | "md" | "lg";

export type ButtonShape = "round" | "square";
