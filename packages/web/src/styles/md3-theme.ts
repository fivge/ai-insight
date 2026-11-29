import {
	argbFromHex,
	Hct,
	hexFromArgb,
	SchemeTonalSpot,
} from "@material/material-color-utilities";

/**
 * Single source of truth for the Material Design 3 color system.
 * Uses Google's official HCT tonal spot algorithm so Light & Dark schemes
 * stay balanced, legible, and restrained.
 */
export const MD3_SEED_HEX = "#B84A6E";

export type Md3ColorRole =
	| "primary"
	| "onPrimary"
	| "primaryContainer"
	| "onPrimaryContainer"
	| "secondary"
	| "onSecondary"
	| "secondaryContainer"
	| "onSecondaryContainer"
	| "tertiary"
	| "onTertiary"
	| "tertiaryContainer"
	| "onTertiaryContainer"
	| "error"
	| "onError"
	| "errorContainer"
	| "onErrorContainer"
	| "background"
	| "onBackground"
	| "surface"
	| "surfaceDim"
	| "surfaceBright"
	| "surfaceContainerLowest"
	| "surfaceContainerLow"
	| "surfaceContainer"
	| "surfaceContainerHigh"
	| "surfaceContainerHighest"
	| "onSurface"
	| "onSurfaceVariant"
	| "outline"
	| "outlineVariant"
	| "scrim"
	| "shadow"
	| "inverseSurface"
	| "inverseOnSurface"
	| "inversePrimary";

const MD3_ROLES: readonly Md3ColorRole[] = [
	"primary",
	"onPrimary",
	"primaryContainer",
	"onPrimaryContainer",
	"secondary",
	"onSecondary",
	"secondaryContainer",
	"onSecondaryContainer",
	"tertiary",
	"onTertiary",
	"tertiaryContainer",
	"onTertiaryContainer",
	"error",
	"onError",
	"errorContainer",
	"onErrorContainer",
	"background",
	"onBackground",
	"surface",
	"surfaceDim",
	"surfaceBright",
	"surfaceContainerLowest",
	"surfaceContainerLow",
	"surfaceContainer",
	"surfaceContainerHigh",
	"surfaceContainerHighest",
	"onSurface",
	"onSurfaceVariant",
	"outline",
	"outlineVariant",
	"scrim",
	"shadow",
	"inverseSurface",
	"inverseOnSurface",
	"inversePrimary",
];

function extractPalette(scheme: SchemeTonalSpot): Record<Md3ColorRole, string> {
	const result = {} as Record<Md3ColorRole, string>;
	for (const role of MD3_ROLES) {
		result[role] = hexFromArgb(scheme[role]);
	}
	return result;
}

export function createMd3Palettes(seedHex = MD3_SEED_HEX) {
	const source = Hct.fromInt(argbFromHex(seedHex));
	const light = extractPalette(new SchemeTonalSpot(source, false, 0.0));
	const dark = extractPalette(new SchemeTonalSpot(source, true, 0.0));
	return { light, dark };
}

export function createMd3SemanticColorTokens(seedHex = MD3_SEED_HEX) {
	const { light, dark } = createMd3Palettes(seedHex);
	const tokens = {} as Record<
		Md3ColorRole,
		{
			value: {
				base: string;
				_osDark: string;
				_dark: string;
				_light: string;
			};
		}
	>;

	for (const role of MD3_ROLES) {
		tokens[role] = {
			value: {
				base: light[role],
				_osDark: dark[role],
				_dark: dark[role],
				_light: light[role],
			},
		};
	}

	return tokens;
}
