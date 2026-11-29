import { defineConfig } from "@pandacss/dev";
import { createMd3SemanticColorTokens } from "./src/styles/md3-theme";

export default defineConfig({
	presets: ["@pandacss/preset-base"],
	preflight: true,
	include: ["./src/**/*.{ts,tsx}"],
	exclude: ["./src/styles/md3-theme.ts"],
	outdir: "styled-system",
	importMap: "@styled-system",
	conditions: {
		extend: {
			dark: '[data-theme="dark"] &',
			light: '[data-theme="light"] &',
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
	},
	theme: {
		breakpoints: {
			sm: "640px",
			md: "768px",
			lg: "1024px",
		},
		extend: {
			tokens: {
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
			},
		},
	},
});
