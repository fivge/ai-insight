import { Field } from "@base-ui/react/field";
import { cva, cx } from "@styled-system/css";
import type { InputHTMLAttributes } from "react";
import {
	FieldOutline,
	type FieldSize,
	fieldContainerClass,
	fieldControlClass,
	fieldLabelRecipe,
	fieldRootClass,
	fieldTone,
	requiredMarkClass,
	supportingTextRecipe,
} from "./field-outline";

/**
 * Control sizes: `lg` is the MD3 outlined field (56px); `md` is a dense 40px
 * variant for toolbars and inline filters.
 */
const inputRecipe = cva({
	variants: {
		size: {
			md: { height: "40px", paddingInline: "12px" },
			lg: { height: "56px", paddingInline: "16px" },
		},
	},
	defaultVariants: {
		size: "md",
	},
});

export type TextFieldProps = Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"className" | "size" | "onChange"
> & {
	label: string;
	description?: string;
	errorMessage?: string;
	isInvalid?: boolean;
	size?: FieldSize;
	onValueChange?: (value: string) => void;
};

/** MD3 outlined text field with a floating label (Base UI Field). */
export function TextField({
	label,
	description,
	errorMessage,
	isInvalid,
	size = "md",
	required,
	disabled,
	placeholder,
	onValueChange,
	...inputProps
}: TextFieldProps) {
	const invalid = Boolean(isInvalid || errorMessage);
	const tone = fieldTone({ invalid, disabled });

	return (
		<Field.Root
			className={fieldRootClass}
			invalid={invalid}
			disabled={disabled}
			name={inputProps.name}
		>
			<div data-field-container="" className={fieldContainerClass}>
				<Field.Control
					required={required}
					disabled={disabled}
					aria-invalid={invalid || undefined}
					// A placeholder is required for `:placeholder-shown` (float detection).
					placeholder={placeholder || " "}
					className={cx(fieldControlClass, inputRecipe({ size }))}
					onValueChange={onValueChange}
					{...inputProps}
				/>
				<Field.Label className={fieldLabelRecipe({ size, tone })}>
					{label}
					{required && (
						<span aria-hidden="true" className={requiredMarkClass}>
							*
						</span>
					)}
				</Field.Label>
				<FieldOutline
					label={label}
					required={required}
					size={size}
					tone={tone}
				/>
			</div>
			{errorMessage ? (
				<Field.Error
					match={true}
					className={supportingTextRecipe({ size, tone: "invalid" })}
				>
					{errorMessage}
				</Field.Error>
			) : (
				description && (
					<Field.Description className={supportingTextRecipe({ size, tone })}>
						{description}
					</Field.Description>
				)
			)}
		</Field.Root>
	);
}
