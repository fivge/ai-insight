import { z } from "zod";

export const getIdeasQuerySchema = z.object({
	tag: z.string().optional(),
	// page: z.string().regex(/^\d+$/).transform(Number).default(1),
	// limit: z.string().regex(/^\d+$/).transform(Number).default(50),
});

export const ideaIdSchema = z.object({
	id: z.uuid({ message: "无效的想法 ID 格式" }),
});

export const createIdeaSchema = z.object({
	content: z
		.string()
		.min(1, { message: "想法内容不能为空" })
		.max(5000, { message: "内容过长" }),
	threadId: z.uuid().optional().nullable(),
	tags: z.array(z.string()).optional().default([]),
});

export const updateIdeaSchema = createIdeaSchema.omit({
	threadId: true,
});

export type GetIdeasQueryDTO = z.infer<typeof getIdeasQuerySchema>;

export type CreateIdeaDTO = z.infer<typeof createIdeaSchema>;

export type UpdateIdeaDTO = z.infer<typeof updateIdeaSchema>;
