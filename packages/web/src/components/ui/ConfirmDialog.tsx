import { AlertDialog } from "@base-ui/react/alert-dialog";
import { css } from "@styled-system/css";
import { type ReactElement, type ReactNode, useRef } from "react";
import { Button } from "./Button";

const backdropClass = css({
	position: "fixed",
	inset: 0,
	zIndex: 50,
	backgroundColor: "rgba(34, 25, 28, 0.45)",
});

const popupClass = css({
	position: "fixed",
	top: "50%",
	left: "50%",
	transform: "translate(-50%, -50%)",
	zIndex: 51,
	width: "calc(100% - 32px)",
	maxWidth: "420px",
	padding: "24px",
	borderRadius: "xl",
	backgroundColor: "md.surfaceContainerHigh",
	color: "md.onSurface",
	borderWidth: "1px",
	borderStyle: "solid",
	borderColor: "md.outlineVariant",
	boxShadow: "elevation3",
	display: "flex",
	flexDirection: "column",
	gap: "12px",
	outline: "none",
});

const titleClass = css({
	fontSize: "18px",
	fontWeight: 600,
	lineHeight: "1.35",
	margin: 0,
	color: "md.onSurface",
});

const descriptionClass = css({
	fontSize: "14px",
	lineHeight: "1.55",
	margin: 0,
	color: "md.onSurfaceVariant",
});

const actionsClass = css({
	display: "flex",
	justifyContent: "flex-end",
	gap: "8px",
	marginTop: "12px",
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
								<button
									ref={cancelRef}
									type="button"
									className={css({
										display: "inline-flex",
										alignItems: "center",
										justifyContent: "center",
										height: "40px",
										paddingInline: "24px",
										borderRadius: "full",
										fontSize: "14px",
										fontWeight: 500,
										cursor: "pointer",
										backgroundColor: "md.surfaceContainerLowest",
										color: "md.onSurface",
										borderWidth: "1px",
										borderStyle: "solid",
										borderColor: "md.outline",
										_hover: {
											backgroundColor: "md.surfaceContainer",
											borderColor: "md.primary",
										},
										_focusVisible: {
											outlineWidth: "2px",
											outlineStyle: "solid",
											outlineColor: "md.primary",
											outlineOffset: "2px",
										},
									})}
								>
									{cancelLabel}
								</button>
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
