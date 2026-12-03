import { Field } from "@base-ui/react/field";
import { css, cx } from "@styled-system/css";
import type { TextareaHTMLAttributes } from "react";
import {
	FieldOutline,
	fieldContainerClass,
	fieldControlClass,
	fieldLabelRecipe,
	fieldRootClass,
	fieldTone,
	requiredMarkClass,
	supportingTextRecipe,
} from "./field-outline";

const textareaClass = css({
	minHeight: "120px",
	padding: "16px",
	resize: "vertical",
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

/** MD3 outlined multi-line text field with a floating label (Base UI Field). */
export function TextArea({
	label,
	description,
	errorMessage,
	isInvalid,
	required,
	disabled,
	placeholder,
	rows = 5,
	onValueChange,
	...textareaProps
}: TextAreaProps) {
	const invalid = Boolean(isInvalid || errorMessage);
	const tone = fieldTone({ invalid, disabled });

	return (
		<Field.Root
			className={fieldRootClass}
			invalid={invalid}
			disabled={disabled}
			name={textareaProps.name}
		>
			<div data-field-container="" className={fieldContainerClass}>
				<Field.Control
					render={
						<textarea
							rows={rows}
							// A placeholder is required for `:placeholder-shown`.
							placeholder={placeholder || " "}
							{...textareaProps}
						/>
					}
					required={required}
					disabled={disabled}
					aria-invalid={invalid || undefined}
					className={cx(fieldControlClass, textareaClass)}
					onValueChange={onValueChange}
				/>
				<Field.Label className={fieldLabelRecipe({ size: "lg", tone })}>
					{label}
					{required && (
						<span aria-hidden="true" className={requiredMarkClass}>
							*
						</span>
					)}
				</Field.Label>
				<FieldOutline label={label} required={required} size="lg" tone={tone} />
			</div>
			{errorMessage ? (
				<Field.Error
					match={true}
					className={supportingTextRecipe({ size: "lg", tone: "invalid" })}
				>
					{errorMessage}
				</Field.Error>
			) : (
				description && (
					<Field.Description
						className={supportingTextRecipe({ size: "lg", tone })}
					>
						{description}
					</Field.Description>
				)
			)}
		</Field.Root>
	);
}
