import { describe, expect, it } from "vitest";
import {
	createMd3MotionSprings,
	createMd3MotionTokens,
	MD3_MOTION_SCHEMES,
	springProgress,
	springToCss,
	toMotionSpring,
} from "../md3-motion";

function parseStops(easing: string) {
	return easing
		.replace(/^linear\(|\)$/g, "")
		.split(", ")
		.map(Number);
}

describe("md3-motion springs", () => {
	it("starts at rest and settles exactly on the target", () => {
		for (const scheme of Object.values(MD3_MOTION_SCHEMES)) {
			for (const spec of Object.values(scheme)) {
				const stops = parseStops(springToCss(spec).easing);
				expect(stops[0]).toBe(0);
				expect(stops.at(-1)).toBe(1);
			}
		}
	});

	it("never overshoots for effects springs (damping ratio 1)", () => {
		const stops = parseStops(
			springToCss(MD3_MOTION_SCHEMES.expressive.defaultEffects).easing,
		);
		expect(Math.max(...stops)).toBeLessThanOrEqual(1);
	});

	it("bounces past the target for the expressive fast spatial spring", () => {
		const spec = MD3_MOTION_SCHEMES.expressive.fastSpatial;
		const stops = parseStops(springToCss(spec).easing);
		expect(Math.max(...stops)).toBeGreaterThan(1.05);
		expect(springProgress(0, spec)).toBe(0);
	});

	it("derives settle durations close to the MD3 duration scale", () => {
		expect(
			springToCss(MD3_MOTION_SCHEMES.expressive.defaultEffects).duration,
		).toBe("231ms");
		expect(springToCss(MD3_MOTION_SCHEMES.standard.fastSpatial).duration).toBe(
			"224ms",
		);
	});
});

describe("createMd3MotionTokens", () => {
	it("drops spatial springs to 0ms for reduced motion but keeps effects", () => {
		const { springDurations, easings, durations } = createMd3MotionTokens();

		expect(springDurations.fastSpatial.value._motionReduce).toBe("0ms");
		expect(springDurations.defaultEffects.value._motionReduce).toBe(
			springDurations.defaultEffects.value.base,
		);
		expect(easings.emphasizedDecelerate.value).toBe(
			"cubic-bezier(0.05, 0.7, 0.1, 1)",
		);
		expect(easings.fastSpatial.value).toMatch(/^linear\(0, /);
		expect(durations.medium2.value).toBe("300ms");
	});
});

describe("Motion (motion.dev) springs", () => {
	it("converts the damping ratio into an absolute damping coefficient", () => {
		expect(
			toMotionSpring(MD3_MOTION_SCHEMES.expressive.fastSpatial),
		).toStrictEqual({
			type: "spring",
			stiffness: 800,
			damping: 2 * 0.6 * Math.sqrt(800),
			mass: 1,
		});
		// Critically damped effects springs: c = 2√k.
		expect(
			toMotionSpring(MD3_MOTION_SCHEMES.expressive.defaultEffects).damping,
		).toBe(80);
	});

	it("round-trips to the original damping ratio for any mass", () => {
		const spec = MD3_MOTION_SCHEMES.expressive.defaultSpatial;
		const { damping, stiffness, mass } = toMotionSpring(spec, 2);
		expect(damping / (2 * Math.sqrt(stiffness * mass))).toBeCloseTo(
			spec.dampingRatio,
			10,
		);
	});

	it("exposes every spring of the active scheme", () => {
		const springs = createMd3MotionSprings();
		expect(Object.keys(springs).sort()).toStrictEqual(
			Object.keys(MD3_MOTION_SCHEMES.expressive).sort(),
		);
		expect(createMd3MotionSprings("standard").fastSpatial.stiffness).toBe(1400);
	});
});
