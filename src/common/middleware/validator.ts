import { zValidator } from "@hono/zod-validator";
import type { ValidationTargets } from "hono";
import type { ZodType } from "zod";
import { HttpError } from "../api";

export const validator = <
	T extends ZodType,
	Target extends keyof ValidationTargets,
>(
	target: Target,
	schema: T,
) =>
	zValidator(target, schema, (result) => {
		if (!result.success) {
			throw HttpError({
				message: "validation error",
				errors: JSON.parse(result.error.message),
			});
		}
	});
