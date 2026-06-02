import type { InferSelectModel } from "drizzle-orm";
import type { ideas } from "@/db/schema/ideas-schema";

type IdeaRow = InferSelectModel<typeof ideas>;

export type TransformedIdea = Omit<
	IdeaRow,
	"userId" | "parentId" | "deletedAt"
> & {
	isThread: boolean;
};

export const ideasService = {
	/**
	 * Transforms a single idea database row to a client-friendly object.
	 */
	transformIdea(row: IdeaRow): TransformedIdea {
		return {
			id: row.id,
			content: row.content,
			tags: row.tags,
			createdAt: row.createdAt,
			updatedAt: row.updatedAt,
			isThread: row.parentId !== null,
		};
	},

	/**
	 * Transforms an array of idea database rows to client-friendly objects.
	 */
	transformIdeas(rows: IdeaRow[]): TransformedIdea[] {
		return rows.map((row) => this.transformIdea(row));
	},
};
