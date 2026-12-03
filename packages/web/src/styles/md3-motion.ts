/**
 * Single source of truth for the Material Design 3 motion system.
 *
 * Values are copied from the official Jetpack Compose Material 3 token files
 * (androidx `compose/material3/.../tokens/MotionTokens.kt`,
 * `StandardMotionTokens.kt` and `ExpressiveMotionTokens.kt`).
 *
 * - Easing & duration tokens drive *transitions* (dialogs, page changes).
 * - Spring tokens drive *component* motion (shape morphing, state changes).
 *   CSS has no native spring, so each spring is solved analytically at build
 *   time and emitted as a CSS `linear()` easing plus its settle duration.
 *
 * The token helpers run inside `panda.config.ts` at build time. The file is
 * dependency-free and excluded from Panda's style extraction, so runtime code
 * may also import it: `createMd3MotionSprings()` hands the same spring specs
 * to a JS animation library such as Motion (motion.dev) when CSS isn't enough.
 */

/** MD3 easing curves (`md.sys.motion.easing.*`). */
export const MD3_EASINGS = {
	linear: "cubic-bezier(0, 0, 1, 1)",
	standard: "cubic-bezier(0.2, 0, 0, 1)",
	standardAccelerate: "cubic-bezier(0.3, 0, 1, 1)",
	standardDecelerate: "cubic-bezier(0, 0, 0, 1)",
	emphasized: "cubic-bezier(0.2, 0, 0, 1)",
	emphasizedAccelerate: "cubic-bezier(0.3, 0, 0.8, 0.15)",
	emphasizedDecelerate: "cubic-bezier(0.05, 0.7, 0.1, 1)",
	legacy: "cubic-bezier(0.4, 0, 0.2, 1)",
	legacyAccelerate: "cubic-bezier(0.4, 0, 1, 1)",
	legacyDecelerate: "cubic-bezier(0, 0, 0.2, 1)",
} as const;

/** MD3 duration scale (`md.sys.motion.duration.*`). */
export const MD3_DURATIONS = {
	short1: "50ms",
	short2: "100ms",
	short3: "150ms",
	short4: "200ms",
	medium1: "250ms",
	medium2: "300ms",
	medium3: "350ms",
	medium4: "400ms",
	long1: "450ms",
	long2: "500ms",
	long3: "550ms",
	long4: "600ms",
	extraLong1: "700ms",
	extraLong2: "800ms",
	extraLong3: "900ms",
	extraLong4: "1000ms",
} as const;

export type Md3SpringSpec = {
	/** 1 = critically damped (no bounce); < 1 overshoots. */
	dampingRatio: number;
	/** Spring stiffness for a unit mass. */
	stiffness: number;
};

export type Md3SpringToken =
	| "fastSpatial"
	| "defaultSpatial"
	| "slowSpatial"
	| "fastEffects"
	| "defaultEffects"
	| "slowEffects";

const EFFECTS_SPRINGS = {
	fastEffects: { dampingRatio: 1, stiffness: 3800 },
	defaultEffects: { dampingRatio: 1, stiffness: 1600 },
	slowEffects: { dampingRatio: 1, stiffness: 800 },
} as const satisfies Partial<Record<Md3SpringToken, Md3SpringSpec>>;

/**
 * M3 motion schemes. "Spatial" springs move things (position, size, shape)
 * and may bounce; "effects" springs change colour/opacity and never bounce.
 */
export const MD3_MOTION_SCHEMES = {
	standard: {
		fastSpatial: { dampingRatio: 0.9, stiffness: 1400 },
		defaultSpatial: { dampingRatio: 0.9, stiffness: 700 },
		slowSpatial: { dampingRatio: 0.9, stiffness: 300 },
		...EFFECTS_SPRINGS,
	},
	expressive: {
		fastSpatial: { dampingRatio: 0.6, stiffness: 800 },
		defaultSpatial: { dampingRatio: 0.8, stiffness: 380 },
		slowSpatial: { dampingRatio: 0.8, stiffness: 200 },
		...EFFECTS_SPRINGS,
	},
} as const satisfies Record<string, Record<Md3SpringToken, Md3SpringSpec>>;

export type Md3MotionScheme = keyof typeof MD3_MOTION_SCHEMES;

/** The scheme this app ships. Switch to "standard" for a calmer feel. */
export const MD3_MOTION_SCHEME: Md3MotionScheme = "expressive";

/** Distance from the target (as a fraction of the travel) treated as "at rest". */
const SETTLE_THRESHOLD = 0.001;
/** One `linear()` stop roughly every 10ms keeps bounces smooth at 60–120Hz. */
const SAMPLE_INTERVAL_MS = 10;
const MAX_SIMULATED_MS = 3000;

/**
 * Position of a unit-mass damped spring released from 0 towards 1 at rest,
 * at time `t` seconds (closed-form solution of x'' + 2ζω₀x' + ω₀²(x − 1) = 0).
 */
export function springProgress(
	t: number,
	{ dampingRatio: zeta, stiffness }: Md3SpringSpec,
): number {
	const omega = Math.sqrt(stiffness);

	if (zeta < 1) {
		const dampedOmega = omega * Math.sqrt(1 - zeta * zeta);
		return (
			1 -
			Math.exp(-zeta * omega * t) *
				(Math.cos(dampedOmega * t) +
					((zeta * omega) / dampedOmega) * Math.sin(dampedOmega * t))
		);
	}

	if (zeta === 1) {
		return 1 - Math.exp(-omega * t) * (1 + omega * t);
	}

	const root = omega * Math.sqrt(zeta * zeta - 1);
	const r1 = -zeta * omega + root;
	const r2 = -zeta * omega - root;
	const c2 = r1 / (r2 - r1);
	const c1 = -1 - c2;
	return 1 + c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
}

/** Time in ms after which the spring stays within the settle threshold. */
export function springSettleDuration(spec: Md3SpringSpec): number {
	let lastOutside = 0;
	for (let ms = 0; ms <= MAX_SIMULATED_MS; ms++) {
		if (Math.abs(1 - springProgress(ms / 1000, spec)) > SETTLE_THRESHOLD) {
			lastOutside = ms;
		}
	}
	return lastOutside + 1;
}

function formatStop(value: number): string {
	const rounded = Number(value.toFixed(4));
	return Object.is(rounded, -0) ? "0" : String(rounded);
}

/** A CSS `linear()` easing that traces the spring over its settle duration. */
export function springToCss(spec: Md3SpringSpec) {
	const durationMs = springSettleDuration(spec);
	const steps = Math.max(2, Math.ceil(durationMs / SAMPLE_INTERVAL_MS));
	const stops: string[] = [];

	for (let i = 0; i <= steps; i++) {
		const t = ((i / steps) * durationMs) / 1000;
		stops.push(i === steps ? "1" : formatStop(springProgress(t, spec)));
	}

	return {
		easing: `linear(${stops.join(", ")})`,
		duration: `${durationMs}ms`,
	};
}

type TokenValue = { value: string };
type ConditionalTokenValue = {
	value: { base: string; _motionReduce: string };
};

/**
 * Panda tokens for the MD3 motion system.
 *
 * Spring durations are semantic tokens: spatial springs collapse to `0ms`
 * under `prefers-reduced-motion`, effects springs (colour/opacity fades) keep
 * running because they don't move anything on screen.
 */
export function createMd3MotionTokens(scheme = MD3_MOTION_SCHEME) {
	const easings: Record<string, TokenValue> = {};
	const durations: Record<string, TokenValue> = {};
	const springDurations: Record<string, ConditionalTokenValue> = {};

	for (const [name, value] of Object.entries(MD3_EASINGS)) {
		easings[name] = { value };
	}
	for (const [name, value] of Object.entries(MD3_DURATIONS)) {
		durations[name] = { value };
	}
	for (const [name, spec] of Object.entries(MD3_MOTION_SCHEMES[scheme])) {
		const { easing, duration } = springToCss(spec);
		easings[name] = { value: easing };
		springDurations[name] = {
			value: {
				base: duration,
				_motionReduce: name.endsWith("Spatial") ? "0ms" : duration,
			},
		};
	}

	return { easings, durations, springDurations };
}

/**
 * A Motion (motion.dev) spring transition. Declared structurally so this file
 * stays free of a `motion` dependency; it is assignable to Motion's
 * `Transition` type.
 */
export type MotionSpringTransition = {
	type: "spring";
	stiffness: number;
	damping: number;
	mass: number;
};

/**
 * Converts an MD3 spring (damping *ratio*) into Motion's spring options, which
 * take an absolute damping coefficient: c = 2 · ζ · √(k · m).
 */
export function toMotionSpring(
	{ dampingRatio, stiffness }: Md3SpringSpec,
	mass = 1,
): MotionSpringTransition {
	return {
		type: "spring",
		stiffness,
		damping: 2 * dampingRatio * Math.sqrt(stiffness * mass),
		mass,
	};
}

/**
 * Every spring of the active MD3 motion scheme as Motion transitions, so CSS
 * and JS animations share one source of truth. Usage:
 *
 * ```tsx
 * const md3Springs = createMd3MotionSprings();
 * <m.li layout exit={{ opacity: 0 }} transition={{
 *   default: md3Springs.defaultSpatial, // position, size, transform
 *   opacity: md3Springs.defaultEffects, // colour and opacity never bounce
 * }} />
 * ```
 */
export function createMd3MotionSprings(
	scheme: Md3MotionScheme = MD3_MOTION_SCHEME,
): Record<Md3SpringToken, MotionSpringTransition> {
	const springs = {} as Record<Md3SpringToken, MotionSpringTransition>;
	for (const [name, spec] of Object.entries(MD3_MOTION_SCHEMES[scheme])) {
		springs[name as Md3SpringToken] = toMotionSpring(spec);
	}
	return springs;
}
