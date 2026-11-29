import { css, cva } from "@styled-system/css";
import { Loader2 } from "lucide-react";

const wrapperClass = css({
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
});

const iconRecipe = cva({
	base: {
		color: "md.primary",
		animation: "spin 800ms linear infinite",
	},
	variants: {
		size: {
			sm: { width: "16px", height: "16px" },
			md: { width: "24px", height: "24px" },
			lg: { width: "32px", height: "32px" },
		},
	},
	defaultVariants: {
		size: "md",
	},
});

export type SpinnerProps = {
	label?: string;
	size?: "sm" | "md" | "lg";
};

export function Spinner({ label = "Loading", size = "md" }: SpinnerProps) {
	return (
		<span role="status" aria-label={label} className={wrapperClass}>
			<Loader2 aria-hidden="true" className={iconRecipe({ size })} />
		</span>
	);
}
