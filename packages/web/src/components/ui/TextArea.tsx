import { Field } from "@base-ui/react/field";
import { css, cva } from "@styled-system/css";
import type { TextareaHTMLAttributes } from "react";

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

const textareaRecipe = cva({
	base: {
		width: "100%",
		minHeight: "120px",
		padding: "12px 14px",
		borderRadius: "xs",
		backgroundColor: "md.surfaceContainerLowest",
		color: "md.onSurface",
		fontSize: "15px",
		lineHeight: "1.6",
		borderWidth: "1px",
		borderStyle: "solid",
		borderColor: "md.outline",
		outline: "none",
		resize: "vertical",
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

export type TextAreaProps = Omit<
	TextareaHTMLAttributes<HTMLTextAreaElement>,
	"className" | "onChange"
> & {
	label: string;
	description?: string;
	errorMessage?: string;
	isInvalid?: boolean;
	onValueChange?: (value: string) => void;
};

export function TextArea({
	label,
	description,
	errorMessage,
	isInvalid,
	required,
	disabled,
	rows = 5,
	onValueChange,
	...textareaProps
}: TextAreaProps) {
	const invalid = Boolean(isInvalid || errorMessage);

	return (
		<Field.Root
			className={rootClass}
			invalid={invalid}
			disabled={disabled}
			name={textareaProps.name}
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
				render={<textarea rows={rows} {...textareaProps} />}
				required={required}
				disabled={disabled}
				aria-invalid={invalid || undefined}
				className={textareaRecipe({ invalid })}
				onValueChange={onValueChange}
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
