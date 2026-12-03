/**
 * Single source of truth for the Material Design 3 type scale.
 *
 * Values come from the Jetpack Compose Material 3 token files
 * (`TypeScaleTokens.kt`). Each role is registered as a Panda `textStyle`
 * (`textStyle: "titleMedium"`), plus an M3 Expressive "emphasized" variant
 * with a heavier weight (`textStyle: "titleMediumEmphasized"`).
 *
 * Build-time only: imported by `panda.config.ts` and excluded from Panda's
 * style extraction.
 */

type Md3TypeRole = {
	/** px */
	size: number;
	/** px */
	lineHeight: number;
	/** px (Compose sp) */
	tracking: number;
	weight: 400 | 500 | 700;
	emphasizedWeight: 500 | 700;
};

export const MD3_TYPE_SCALE = {
	displayLarge: {
		size: 57,
		lineHeight: 64,
		tracking: -0.25,
		weight: 400,
		emphasizedWeight: 500,
	},
	displayMedium: {
		size: 45,
		lineHeight: 52,
		tracking: 0,
		weight: 400,
		emphasizedWeight: 500,
	},
	displaySmall: {
		size: 36,
		lineHeight: 44,
		tracking: 0,
		weight: 400,
		emphasizedWeight: 500,
	},
	headlineLarge: {
		size: 32,
		lineHeight: 40,
		tracking: 0,
		weight: 400,
		emphasizedWeight: 500,
	},
	headlineMedium: {
		size: 28,
		lineHeight: 36,
		tracking: 0,
		weight: 400,
		emphasizedWeight: 500,
	},
	headlineSmall: {
		size: 24,
		lineHeight: 32,
		tracking: 0,
		weight: 400,
		emphasizedWeight: 500,
	},
	titleLarge: {
		size: 22,
		lineHeight: 28,
		tracking: 0,
		weight: 400,
		emphasizedWeight: 500,
	},
	titleMedium: {
		size: 16,
		lineHeight: 24,
		tracking: 0.15,
		weight: 500,
		emphasizedWeight: 700,
	},
	titleSmall: {
		size: 14,
		lineHeight: 20,
		tracking: 0.1,
		weight: 500,
		emphasizedWeight: 700,
	},
	bodyLarge: {
		size: 16,
		lineHeight: 24,
		tracking: 0.5,
		weight: 400,
		emphasizedWeight: 500,
	},
	bodyMedium: {
		size: 14,
		lineHeight: 20,
		tracking: 0.25,
		weight: 400,
		emphasizedWeight: 500,
	},
	bodySmall: {
		size: 12,
		lineHeight: 16,
		tracking: 0.4,
		weight: 400,
		emphasizedWeight: 500,
	},
	labelLarge: {
		size: 14,
		lineHeight: 20,
		tracking: 0.1,
		weight: 500,
		emphasizedWeight: 700,
	},
	labelMedium: {
		size: 12,
		lineHeight: 16,
		tracking: 0.5,
		weight: 500,
		emphasizedWeight: 700,
	},
	labelSmall: {
		size: 11,
		lineHeight: 16,
		tracking: 0.5,
		weight: 500,
		emphasizedWeight: 700,
	},
} as const satisfies Record<string, Md3TypeRole>;

export type Md3TypeScaleRole = keyof typeof MD3_TYPE_SCALE;

type TextStyleDefinition = {
	value: {
		fontSize: string;
		lineHeight: string;
		letterSpacing: string;
		fontWeight: number;
	};
};

/** Panda `textStyles` for every MD3 role and its emphasized variant. */
export function createMd3TextStyles() {
	const textStyles: Record<string, TextStyleDefinition> = {};

	for (const [role, spec] of Object.entries(MD3_TYPE_SCALE)) {
		const base = {
			fontSize: `${spec.size}px`,
			lineHeight: `${spec.lineHeight}px`,
			letterSpacing: `${spec.tracking}px`,
		};
		textStyles[role] = { value: { ...base, fontWeight: spec.weight } };
		textStyles[`${role}Emphasized`] = {
			value: { ...base, fontWeight: spec.emphasizedWeight },
		};
	}

	return textStyles;
}
