import { AlertDialog } from "@base-ui/react/alert-dialog";
import { css } from "@styled-system/css";
import { type ReactElement, type ReactNode, useRef } from "react";
import { Button } from "./Button";

// MD3 transition pattern: enter with emphasized-decelerate, exit faster with
// emphasized-accelerate. Base UI flags each phase with data-starting-style /
// data-ending-style (`_startingStyle` / `_endingStyle`).
const backdropClass = css({
	position: "fixed",
	inset: 0,
	zIndex: 50,
	backgroundColor: "md.scrim/32",
	transitionProperty: "opacity",
	transitionDuration: "medium2",
	transitionTimingFunction: "linear",
	_startingStyle: {
		opacity: 0,
	},
	_endingStyle: {
		opacity: 0,
		transitionDuration: "short4",
	},
});

const CENTERED = "translate(-50%, -50%)";

/** MD3 basic dialog: 28px corners, surface-container-high, elevation 3. */
const popupClass = css({
	position: "fixed",
	top: "50%",
	left: "50%",
	transform: CENTERED,
	transformOrigin: "top center",
	zIndex: 51,
	width: "calc(100% - 32px)",
	minWidth: "280px",
	maxWidth: "420px",
	padding: "24px",
	borderRadius: "xl",
	backgroundColor: "md.surfaceContainerHigh",
	color: "md.onSurface",
	boxShadow: "elevation3",
	display: "flex",
	flexDirection: "column",
	gap: "16px",
	outline: "none",
	transitionProperty: "opacity, transform",
	transitionDuration: "medium4",
	transitionTimingFunction: "emphasizedDecelerate",
	_startingStyle: {
		opacity: 0,
		transform: `${CENTERED} translateY(-16px) scale(0.92)`,
	},
	_endingStyle: {
		opacity: 0,
		transform: `${CENTERED} scale(0.96)`,
		transitionDuration: "short4",
		transitionTimingFunction: "emphasizedAccelerate",
	},
	// Reduced motion: keep the fade, drop the movement.
	_motionReduce: {
		_startingStyle: { transform: CENTERED },
		_endingStyle: { transform: CENTERED },
	},
});

// MD3 `headlineSmall`.
const titleClass = css({
	fontSize: "24px",
	fontWeight: 400,
	lineHeight: "32px",
	margin: 0,
	color: "md.onSurface",
});

// MD3 `bodyMedium`.
const descriptionClass = css({
	fontSize: "14px",
	lineHeight: "20px",
	letterSpacing: "0.25px",
	margin: 0,
	color: "md.onSurfaceVariant",
});

const actionsClass = css({
	display: "flex",
	justifyContent: "flex-end",
	gap: "8px",
	marginTop: "8px",
});

export type ConfirmDialogProps = {
	trigger: ReactElement;
	title: string;
	description: ReactNode;
	confirmLabel: string;
	cancelLabel?: string;
	variant?: "primary" | "danger";
	onConfirm: () => void;
};

export function ConfirmDialog({
	trigger,
	title,
	description,
	confirmLabel,
	cancelLabel = "Cancel",
	variant = "primary",
	onConfirm,
}: ConfirmDialogProps) {
	const cancelRef = useRef<HTMLButtonElement>(null);

	return (
		<AlertDialog.Root>
			<AlertDialog.Trigger render={trigger} />
			<AlertDialog.Portal>
				<AlertDialog.Backdrop className={backdropClass} />
				<AlertDialog.Popup
					initialFocus={variant === "danger" ? cancelRef : undefined}
					className={popupClass}
				>
					<AlertDialog.Title className={titleClass}>{title}</AlertDialog.Title>
					<AlertDialog.Description className={descriptionClass}>
						{description}
					</AlertDialog.Description>
					<div className={actionsClass}>
						<AlertDialog.Close
							render={
								<Button ref={cancelRef} variant="ghost">
									{cancelLabel}
								</Button>
							}
						/>
						<AlertDialog.Close
							render={
								<Button variant={variant} onClick={onConfirm}>
									{confirmLabel}
								</Button>
							}
						/>
					</div>
				</AlertDialog.Popup>
			</AlertDialog.Portal>
		</AlertDialog.Root>
	);
}
