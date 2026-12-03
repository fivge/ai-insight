import { css, cva } from "@styled-system/css";

/**
 * Shared parts of the MD3 outlined text field (Compose OutlinedTextFieldTokens),
 * used by `TextField` and `TextArea`.
 *
 * DOM inside the container: `control → label → fieldset`. The label floats
 * onto the outline when the control is focused or has a value; the
 * `fieldset`/`legend` pair cuts a notch in the outline exactly as wide as the
 * floated label. "Has a value" is detected with `:not(:placeholder-shown)`,
 * so controls always carry a placeholder (a single space when none is given)
 * and controlled values, autofill and custom `render` elements all work.
 */

export type FieldTone = "default" | "invalid" | "disabled";
export type FieldSize = "md" | "lg";

// Every state selector is anchored on the control itself (`input`/`textarea`)
// so the label sibling, which is never focused nor placeholder-shown, can't
// match by accident.
/** Control is focused or holds a value. */
const FLOATED = ":is(input, textarea):is(:focus, :not(:placeholder-shown)) ~ &";
/** Control is focused. */
const FOCUSED = ":is(input, textarea):focus ~ &";
/** Pointer is over the field but the control is not focused. */
const HOVERED =
	"[data-field-container]:hover > :is(input, textarea):not(:focus) ~ &";

export const fieldRootClass = css({
	display: "flex",
	flexDirection: "column",
	gap: "4px",
	width: "100%",
	minWidth: 0,
});

export const fieldContainerClass = css({
	position: "relative",
	display: "flex",
	borderRadius: "xs",
});

/** Shared control styles: transparent, borderless, `bodyLarge`. */
export const fieldControlClass = css({
	width: "100%",
	margin: 0,
	border: "none",
	outline: "none",
	borderRadius: "inherit",
	backgroundColor: "transparent",
	color: "md.onSurface",
	caretColor: "md.primary",
	textStyle: "bodyLarge",
	"&::placeholder": {
		color: "transparent",
		transitionProperty: "color",
		transitionDuration: "defaultEffects",
		transitionTimingFunction: "defaultEffects",
	},
	"&:focus::placeholder": {
		color: "md.onSurfaceVariant",
	},
	"&[aria-invalid=true]": {
		caretColor: "md.error",
	},
	_disabled: {
		cursor: "not-allowed",
		color: "md.onSurface/38",
	},
});

export const fieldLabelRecipe = cva({
	base: {
		position: "absolute",
		zIndex: 1,
		transform: "translateY(-50%)",
		transformOrigin: "left center",
		maxWidth: "calc(100% - 32px)",
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		pointerEvents: "none",
		textStyle: "bodyLarge",
		// Float = movement (fixed short MD3 transition, dropped for reduced
		// motion); colour = effects spring.
		transitionProperty: "top, transform, max-width, color",
		transitionDuration:
			"token(durations.short4), token(durations.short4), token(durations.short4), token(durations.defaultEffects)",
		transitionTimingFunction:
			"token(easings.standard), token(easings.standard), token(easings.standard), token(easings.defaultEffects)",
		_motionReduce: {
			transitionProperty: "color",
		},
		[FLOATED]: {
			top: 0,
			transform: "translateY(-50%) scale(0.75)",
			maxWidth: "calc(133% - 32px)",
		},
	},
	variants: {
		size: {
			md: { left: "12px", top: "20px" },
			lg: { left: "16px", top: "28px" },
		},
		tone: {
			default: {
				color: "md.onSurfaceVariant",
				[FOCUSED]: { color: "md.primary" },
			},
			invalid: {
				color: "md.error",
			},
			disabled: {
				color: "md.onSurface/38",
			},
		},
	},
	defaultVariants: {
		size: "lg",
		tone: "default",
	},
});

const outlineRecipe = cva({
	base: {
		position: "absolute",
		inset: "-5px 0 0",
		margin: 0,
		minWidth: 0,
		borderRadius: "inherit",
		borderStyle: "solid",
		borderWidth: "1px",
		overflow: "hidden",
		pointerEvents: "none",
		transitionProperty: "border-color",
		transitionDuration: "defaultEffects",
		transitionTimingFunction: "defaultEffects",
		[FOCUSED]: {
			borderWidth: "2px",
		},
	},
	variants: {
		size: {
			md: { paddingInline: "8px" },
			lg: { paddingInline: "12px" },
		},
		tone: {
			default: {
				borderColor: "md.outline",
				[HOVERED]: { borderColor: "md.onSurface" },
				[FOCUSED]: { borderColor: "md.primary" },
			},
			invalid: {
				borderColor: "md.error",
				[HOVERED]: { borderColor: "md.onErrorContainer" },
				[FOCUSED]: { borderColor: "md.error" },
			},
			disabled: {
				borderColor: "md.onSurface/12",
			},
		},
	},
	defaultVariants: {
		size: "lg",
		tone: "default",
	},
});

/** Invisible copy of the floated label that sizes the outline notch. */
const legendClass = css({
	float: "unset",
	display: "block",
	width: "auto",
	maxWidth: "0.01px",
	height: "11px",
	padding: 0,
	overflow: "hidden",
	visibility: "hidden",
	whiteSpace: "nowrap",
	// Floated label metrics: bodyLarge × 0.75.
	fontSize: "12px",
	letterSpacing: "0.375px",
	transitionProperty: "max-width",
	transitionDuration: "short2",
	transitionTimingFunction: "standardDecelerate",
	":is(input, textarea):is(:focus, :not(:placeholder-shown)) ~ fieldset > &": {
		maxWidth: "100%",
		transitionDuration: "short2",
	},
	"& > span": {
		display: "inline-block",
		paddingInline: "4px",
		opacity: 0,
		visibility: "visible",
	},
});

export function FieldOutline({
	label,
	required,
	size,
	tone,
}: {
	label: string;
	required?: boolean;
	size: FieldSize;
	tone: FieldTone;
}) {
	return (
		<fieldset aria-hidden="true" className={outlineRecipe({ size, tone })}>
			<legend className={legendClass}>
				<span>
					{label}
					{required ? " *" : ""}
				</span>
			</legend>
		</fieldset>
	);
}

export const requiredMarkClass = css({
	marginInlineStart: "2px",
});

export const supportingTextRecipe = cva({
	base: {
		margin: 0,
		textStyle: "bodySmall",
	},
	variants: {
		size: {
			md: { paddingInline: "12px" },
			lg: { paddingInline: "16px" },
		},
		tone: {
			default: { color: "md.onSurfaceVariant" },
			invalid: { color: "md.error" },
			disabled: { color: "md.onSurface/38" },
		},
	},
	defaultVariants: {
		size: "lg",
		tone: "default",
	},
});

export function fieldTone({
	invalid,
	disabled,
}: {
	invalid: boolean;
	disabled?: boolean;
}): FieldTone {
	if (disabled) return "disabled";
	return invalid ? "invalid" : "default";
}
