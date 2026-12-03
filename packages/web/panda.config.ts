import { defineConfig } from "@pandacss/dev";
import {
	createMd3MotionTokens,
	MD3_DURATIONS,
	MD3_EASINGS,
} from "./src/styles/md3-motion";
import { createMd3SemanticColorTokens } from "./src/styles/md3-theme";
import { createMd3TextStyles } from "./src/styles/md3-typography";

const motion = createMd3MotionTokens();

/** View-transition name shared by every page's main content region. */
const PAGE_TRANSITION_NAME = "md3-page";

export default defineConfig({
	presets: ["@pandacss/preset-base"],
	preflight: true,
	include: ["./src/**/*.{ts,tsx}"],
	exclude: [
		"./src/styles/md3-theme.ts",
		"./src/styles/md3-motion.ts",
		"./src/styles/md3-typography.ts",
	],
	outdir: "styled-system",
	importMap: "@styled-system",
	conditions: {
		extend: {
			dark: '[data-theme="dark"] &',
			light: '[data-theme="light"] &',
			// Base UI enter/exit transition hooks (Dialog, Popover, Menu, …).
			// Not to be confused with `_starting`, which is CSS `@starting-style`.
			startingStyle: "&[data-starting-style]",
			endingStyle: "&[data-ending-style]",
		},
	},
	globalCss: {
		"html, body": {
			height: "100%",
			margin: 0,
			padding: 0,
			fontFamily: "sans",
			backgroundColor: "md.surface",
			color: "md.onSurface",
			WebkitFontSmoothing: "antialiased",
			MozOsxFontSmoothing: "grayscale",
		},
		"*, *::before, *::after": {
			boxSizing: "border-box",
		},
		// MD3 "fade through" page transition (TanStack Router view transitions).
		// The app chrome stays put; only the named page region animates.
		"::view-transition-old(root), ::view-transition-new(root)": {
			animation: "none",
		},
		[`::view-transition-group(${PAGE_TRANSITION_NAME})`]: {
			animationDuration: "medium2",
			animationTimingFunction: "emphasized",
		},
		[`::view-transition-old(${PAGE_TRANSITION_NAME})`]: {
			animation: "pageExit",
		},
		[`::view-transition-new(${PAGE_TRANSITION_NAME})`]: {
			animation: "pageEnter",
		},
	},
	theme: {
		breakpoints: {
			sm: "640px",
			md: "768px",
			lg: "1024px",
		},
		extend: {
			// MD3 type scale: `textStyle: "bodyMedium"`, `"titleSmallEmphasized"`, …
			textStyles: createMd3TextStyles(),
			tokens: {
				easings: motion.easings,
				durations: motion.durations,
				opacity: {
					// MD3 state layer opacities (StateLayerTokens.kt).
					"state.hover": { value: 0.08 },
					"state.focus": { value: 0.1 },
					"state.pressed": { value: 0.1 },
					"state.dragged": { value: 0.16 },
				},
				fonts: {
					sans: {
						value:
							'"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
					},
				},
				radii: {
					none: { value: "0px" },
					xs: { value: "4px" },
					sm: { value: "8px" },
					md: { value: "12px" },
					lg: { value: "16px" },
					xl: { value: "28px" },
					full: { value: "9999px" },
				},
			},
			semanticTokens: {
				colors: {
					md: createMd3SemanticColorTokens(),
				},
				durations: motion.springDurations,
				animations: {
					// MD3 focus ring: grows to 8px, then settles at 3px.
					focusRing: {
						value: {
							base: `md3FocusRingGrow ${MD3_DURATIONS.short3} ${MD3_EASINGS.emphasized}, md3FocusRingShrink ${MD3_DURATIONS.long1} ${MD3_EASINGS.emphasized} ${MD3_DURATIONS.short3}`,
							_motionReduce: "none",
						},
					},
					pageEnter: {
						value: {
							base: `md3FadeThroughIn ${MD3_DURATIONS.medium2} ${MD3_EASINGS.emphasizedDecelerate} both`,
							_motionReduce: "none",
						},
					},
					pageExit: {
						value: {
							base: `md3FadeOut ${MD3_DURATIONS.short2} ${MD3_EASINGS.emphasizedAccelerate} both`,
							_motionReduce: "none",
						},
					},
				},
				shadows: {
					elevation0: {
						value: "none",
					},
					elevation1: {
						value: {
							base: "0 1px 2px rgba(45, 22, 31, 0.14), 0 1px 3px 1px rgba(45, 22, 31, 0.08)",
							_osDark:
								"0 1px 3px 1px rgba(0, 0, 0, 0.36), 0 1px 2px rgba(0, 0, 0, 0.52)",
							_dark:
								"0 1px 3px 1px rgba(0, 0, 0, 0.36), 0 1px 2px rgba(0, 0, 0, 0.52)",
							_light:
								"0 1px 2px rgba(45, 22, 31, 0.14), 0 1px 3px 1px rgba(45, 22, 31, 0.08)",
						},
					},
					elevation2: {
						value: {
							base: "0 1px 2px rgba(45, 22, 31, 0.18), 0 2px 6px 2px rgba(45, 22, 31, 0.11)",
							_osDark:
								"0 2px 6px 2px rgba(0, 0, 0, 0.42), 0 1px 2px rgba(0, 0, 0, 0.58)",
							_dark:
								"0 2px 6px 2px rgba(0, 0, 0, 0.42), 0 1px 2px rgba(0, 0, 0, 0.58)",
							_light:
								"0 1px 2px rgba(45, 22, 31, 0.18), 0 2px 6px 2px rgba(45, 22, 31, 0.11)",
						},
					},
					elevation3: {
						value: {
							base: "0 4px 8px 3px rgba(45, 22, 31, 0.13), 0 1px 3px rgba(45, 22, 31, 0.20)",
							_osDark:
								"0 4px 8px 3px rgba(0, 0, 0, 0.48), 0 1px 3px rgba(0, 0, 0, 0.64)",
							_dark:
								"0 4px 8px 3px rgba(0, 0, 0, 0.48), 0 1px 3px rgba(0, 0, 0, 0.64)",
							_light:
								"0 4px 8px 3px rgba(45, 22, 31, 0.13), 0 1px 3px rgba(45, 22, 31, 0.20)",
						},
					},
				},
			},
			keyframes: {
				spin: {
					"0%": { transform: "rotate(0deg)" },
					"100%": { transform: "rotate(360deg)" },
				},
				md3FocusRingGrow: {
					from: { outlineWidth: "0px" },
					to: { outlineWidth: "8px" },
				},
				md3FocusRingShrink: {
					from: { outlineWidth: "8px" },
				},
				// Fade through: incoming content waits for the outgoing fade
				// (first 35%), then fades in while scaling up from 92%.
				md3FadeThroughIn: {
					"0%, 35%": { opacity: 0, transform: "scale(0.92)" },
					"100%": { opacity: 1, transform: "scale(1)" },
				},
				md3FadeOut: {
					to: { opacity: 0 },
				},
				// MD3 indeterminate circular progress indicator.
				md3ProgressArc: {
					"0%": { strokeDasharray: "1 200", strokeDashoffset: "0" },
					"50%": { strokeDasharray: "75 200", strokeDashoffset: "-12" },
					"100%": { strokeDasharray: "75 200", strokeDashoffset: "-99" },
				},
			},
		},
	},
});
