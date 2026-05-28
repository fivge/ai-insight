import { z } from "zod";
import { MAX_PAGE_SIZE, PAGE_SIZE } from "@/common/consts";

export const getIdeasQuerySchema = z.object({
	tag: z.string().optional(),
	cursor: z.string().regex(/^\d+$/).transform(Number).optional(),
	limit: z
		.string()
		.regex(/^\d+$/)
		.transform(Number)
		.default(PAGE_SIZE)
		.refine((val) => val > 0 && val <= MAX_PAGE_SIZE, {
			message: `Limit must be between 1 and ${MAX_PAGE_SIZE}`,
		}),
});

export const ideaIdSchema = z.object({
	id: z.uuid({ message: "Invalid idea ID format" }),
});

export const createIdeaSchema = z.object({
	content: z
		.string()
		.min(1, { message: "Idea content cannot be empty" })
		.max(5000, {
			message: "Content exceeds maximum length of 5000 characters",
		}),
	tags: z
		.array(
			z
				.string()
				.trim()
				.min(1, { message: "Tag cannot be empty" })
				.max(50, { message: "Tag exceeds maximum length of 50 characters" }),
		)
		.max(10, { message: "Cannot have more than 10 tags" })
		.optional(),
});

export const updateIdeaSchema = createIdeaSchema
	.partial()
	.refine((data) => Object.keys(data).length > 0, {
		message: "Please provide at least one field to update",
	});

export type GetIdeasQueryDTO = z.infer<typeof getIdeasQuerySchema>;

export type CreateIdeaDTO = z.infer<typeof createIdeaSchema>;

export type UpdateIdeaDTO = z.infer<typeof updateIdeaSchema>;
