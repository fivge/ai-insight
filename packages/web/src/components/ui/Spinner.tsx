import { css, cva, cx } from "@styled-system/css";

const wrapperClass = css({
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
});

// MD3 indeterminate circular progress: the container rotates linearly while
// the arc grows and shrinks (timings from Material Web's circular-progress).
const indicatorClass = css({
	animation: "spin 1568ms linear infinite",
	"& circle": {
		fill: "none",
		stroke: "currentColor",
		strokeLinecap: "round",
		animation: "md3ProgressArc 1333ms token(easings.legacy) infinite",
	},
});

/**
 * Decorative MD3 circular progress arc. Sized by its parent (or `className`)
 * and coloured with `currentColor`, e.g. inside a pending `Button`.
 */
export function CircularProgressIcon({ className }: { className?: string }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 48 48"
			className={cx(indicatorClass, className)}
		>
			<circle cx="24" cy="24" r="20" strokeWidth="4" pathLength={100} />
		</svg>
	);
}

const iconRecipe = cva({
	base: {
		color: "md.primary",
	},
	variants: {
		size: {
			sm: { width: "16px", height: "16px" },
			md: { width: "24px", height: "24px" },
			lg: { width: "48px", height: "48px" },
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
			<CircularProgressIcon className={iconRecipe({ size })} />
		</span>
	);
}
