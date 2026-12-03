import { Field } from "@base-ui/react/field";
import { css, cva } from "@styled-system/css";
import type { InputHTMLAttributes } from "react";

const rootClass = css({
	display: "flex",
	flexDirection: "column",
	gap: "6px",
	width: "100%",
	minWidth: 0,
});

const labelClass = css({
	fontSize: "13px",
	fontWeight: 500,
	color: "md.onSurface",
	display: "inline-flex",
	alignItems: "center",
	gap: "3px",
	transitionProperty: "color",
	transitionDuration: "defaultEffects",
	transitionTimingFunction: "defaultEffects",
	// MD3 outlined field: the label takes the focus / error colour.
	"&[data-focused]": {
		color: "md.primary",
	},
	"&[data-invalid]": {
		color: "md.error",
	},
	_disabled: {
		color: "md.onSurface/38",
	},
});

const requiredMarkClass = css({
	color: "md.primary",
});

const inputRecipe = cva({
	base: {
		width: "100%",
		borderRadius: "xs",
		backgroundColor: "md.surfaceContainerLowest",
		color: "md.onSurface",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: "md.outline",
		outline: "none",
		transitionProperty: "border-color, box-shadow, background-color, color",
		transitionDuration: "defaultEffects",
		transitionTimingFunction: "defaultEffects",
		_placeholder: {
			color: "md.onSurfaceVariant",
			opacity: 0.72,
		},
		_hover: {
			borderColor: "md.onSurface",
		},
		_focus: {
			borderColor: "md.primary",
			boxShadow: "inset 0 0 0 1px token(colors.md.primary)",
		},
		_disabled: {
			cursor: "not-allowed",
			color: "md.onSurface/38",
			borderColor: "md.onSurface/12",
		},
	},
	variants: {
		size: {
			md: {
				height: "40px",
				paddingInline: "12px",
				fontSize: "14px",
			},
			lg: {
				height: "46px",
				paddingInline: "14px",
				fontSize: "15px",
			},
		},
		invalid: {
			true: {
				borderColor: "md.error",
				_hover: {
					borderColor: "md.error",
				},
				_focus: {
					borderColor: "md.error",
					boxShadow: "inset 0 0 0 1px token(colors.md.error)",
				},
			},
		},
	},
	defaultVariants: {
		size: "md",
	},
});

const descriptionClass = css({
	fontSize: "12px",
	lineHeight: "1.45",
	color: "md.onSurfaceVariant",
	margin: 0,
});

const errorClass = css({
	fontSize: "12px",
	lineHeight: "1.45",
	color: "md.error",
	fontWeight: 500,
	margin: 0,
});

export type TextFieldProps = Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"className" | "size" | "onChange"
> & {
	label: string;
	description?: string;
	errorMessage?: string;
	isInvalid?: boolean;
	size?: "md" | "lg";
	onValueChange?: (value: string) => void;
};

export function TextField({
	label,
	description,
	errorMessage,
	isInvalid,
	size = "md",
	required,
	disabled,
	onValueChange,
	...inputProps
}: TextFieldProps) {
	const invalid = Boolean(isInvalid || errorMessage);

	return (
		<Field.Root
			className={rootClass}
			invalid={invalid}
			disabled={disabled}
			name={inputProps.name}
		>
			<Field.Label className={labelClass}>
				{label}
				{required && (
					<span aria-hidden="true" className={requiredMarkClass}>
						*
					</span>
				)}
			</Field.Label>
			<Field.Control
				required={required}
				disabled={disabled}
				aria-invalid={invalid || undefined}
				className={inputRecipe({ size, invalid })}
				onValueChange={onValueChange}
				{...inputProps}
			/>
			{errorMessage ? (
				<Field.Error match={true} className={errorClass}>
					{errorMessage}
				</Field.Error>
			) : (
				description && (
					<Field.Description className={descriptionClass}>
						{description}
					</Field.Description>
				)
			)}
		</Field.Root>
	);
}
