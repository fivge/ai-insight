import { Toast } from "@base-ui/react/toast";
import { css, cx } from "@styled-system/css";
import { X } from "lucide-react";
import { type ReactNode, useMemo } from "react";
import { focusRingClass, stateLayerClass } from "@/styles/md3-interaction";

const SWIPE =
	"translate(var(--toast-swipe-movement-x, 0px), var(--toast-swipe-movement-y, 0px))";

const viewportClass = css({
	position: "fixed",
	zIndex: 60,
	insetInline: "16px",
	bottom: "16px",
	display: "flex",
	justifyContent: "center",
	pointerEvents: "none",
	outline: "none",
});

/**
 * MD3 snackbar (Compose SnackbarTokens): `inverseSurface` container, 4px
 * corners, elevation 3, `bodyMedium` text, `inversePrimary` action.
 * Enters with a fade (effects) and a short rise (spatial, skipped for reduced
 * motion); exits with a quick emphasized-accelerate fade.
 */
const snackbarClass = css({
	position: "absolute",
	bottom: 0,
	width: "max-content",
	minWidth: "min(288px, 100%)",
	maxWidth: "min(568px, 100%)",
	borderRadius: "xs",
	backgroundColor: "md.inverseSurface",
	color: "md.inverseOnSurface",
	boxShadow: "elevation3",
	pointerEvents: "auto",
	transform: SWIPE,
	transitionProperty: "opacity, transform",
	transitionDuration:
		"token(durations.defaultEffects), token(durations.defaultSpatial)",
	transitionTimingFunction:
		"token(easings.defaultEffects), token(easings.defaultSpatial)",
	_startingStyle: {
		opacity: 0,
		transform: `translateY(24px)`,
	},
	_endingStyle: {
		opacity: 0,
		transitionDuration: "short4",
		transitionTimingFunction: "emphasizedAccelerate",
	},
	"&[data-ending-style][data-swipe-direction='down']": {
		transform: "translateY(calc(var(--toast-swipe-movement-y, 0px) + 150%))",
	},
	"&[data-ending-style][data-swipe-direction='right']": {
		transform: "translateX(calc(var(--toast-swipe-movement-x, 0px) + 150%))",
	},
	"&[data-swiping]": {
		transitionDuration: "0ms",
	},
	// MD3 shows one snackbar at a time; older ones are hidden immediately.
	"&[data-limited]": {
		opacity: 0,
	},
});

const contentClass = css({
	display: "flex",
	alignItems: "center",
	gap: "4px",
	minHeight: "48px",
	paddingBlock: "4px",
	paddingInlineStart: "16px",
	paddingInlineEnd: "8px",
});

const messageClass = css({
	flexGrow: 1,
	margin: 0,
	paddingBlock: "10px",
	paddingInlineEnd: "8px",
	textStyle: "bodyMedium",
});

const actionClass = css({
	flexShrink: 0,
	height: "40px",
	paddingInline: "12px",
	border: "none",
	borderRadius: "20px",
	backgroundColor: "transparent",
	color: "md.inversePrimary",
	textStyle: "labelLarge",
	cursor: "pointer",
});

const closeClass = css({
	display: "inline-flex",
	alignItems: "center",
	justifyContent: "center",
	flexShrink: 0,
	width: "40px",
	height: "40px",
	padding: 0,
	border: "none",
	borderRadius: "20px",
	backgroundColor: "transparent",
	color: "md.inverseOnSurface",
	cursor: "pointer",
	"& svg": { width: "24px", height: "24px" },
});

type SnackbarData = {
	dismissible?: boolean;
};

function SnackbarList() {
	const { toasts } = Toast.useToastManager<SnackbarData>();

	return toasts.map((toast) => (
		<Toast.Root key={toast.id} toast={toast} className={snackbarClass}>
			<Toast.Content className={contentClass}>
				<Toast.Description className={messageClass} />
				<Toast.Action
					className={cx(actionClass, stateLayerClass, focusRingClass)}
				/>
				{toast.data?.dismissible && (
					<Toast.Close
						aria-label="Dismiss"
						className={cx(closeClass, stateLayerClass, focusRingClass)}
					>
						<X aria-hidden="true" />
					</Toast.Close>
				)}
			</Toast.Content>
		</Toast.Root>
	));
}

export type SnackbarProviderProps = {
	children: ReactNode;
	/** Default auto-dismiss delay in ms (MD3 suggests 4–10s). */
	timeout?: number;
};

/** Renders snackbars queued with `useSnackbar()` anywhere below it. */
export function SnackbarProvider({
	children,
	timeout = 4000,
}: SnackbarProviderProps) {
	return (
		<Toast.Provider timeout={timeout} limit={1}>
			{children}
			<Toast.Portal>
				<Toast.Viewport className={viewportClass}>
					<SnackbarList />
				</Toast.Viewport>
			</Toast.Portal>
		</Toast.Provider>
	);
}

export type ShowSnackbarOptions = {
	message: ReactNode;
	/** Label of the single text action, e.g. "Undo". */
	actionLabel?: string;
	onAction?: () => void;
	/** Show a close icon (MD3: for long-lived or action-less snackbars). */
	dismissible?: boolean;
	/** Overrides the provider timeout; `0` keeps it until dismissed. */
	timeout?: number;
	/** `high` announces assertively (errors); defaults to polite. */
	priority?: "low" | "high";
};

/** Queue MD3 snackbars. Must be used under `SnackbarProvider`. */
export function useSnackbar() {
	const manager = Toast.useToastManager<SnackbarData>();

	return useMemo(
		() => ({
			show({
				message,
				actionLabel,
				onAction,
				dismissible,
				timeout,
				priority,
			}: ShowSnackbarOptions) {
				const id: string = manager.add({
					description: message,
					timeout,
					priority,
					data: { dismissible },
					actionProps: actionLabel
						? {
								children: actionLabel,
								onClick: () => {
									onAction?.();
									manager.close(id);
								},
							}
						: undefined,
				});
				return id;
			},
			close: (id: string) => manager.close(id),
		}),
		[manager],
	);
}
