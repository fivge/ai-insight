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
		transition:
			"border-color 150ms ease, box-shadow 150ms ease, background-color 150ms ease",
		_placeholder: {
			color: "md.onSurfaceVariant",
			opacity: 0.72,
		},
		_hover: {
			borderColor: "md.onSurface",
		},
		_focus: {
			borderColor: "md.primary",
			boxShadow: "0 0 0 1px token(colors.md.primary)",
		},
		_disabled: {
			opacity: 0.55,
			cursor: "not-allowed",
			backgroundColor: "md.surfaceContainer",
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
					boxShadow: "0 0 0 1px token(colors.md.error)",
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
