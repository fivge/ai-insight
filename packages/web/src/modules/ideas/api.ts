import { httpClient } from "@/core/api";

export const IDEA_PAGE_SIZE = 20;

export type Idea = Awaited<
	ReturnType<(typeof httpClient.ideas)[":id"]["$get"]>
>;

export type IdeasPage = Awaited<ReturnType<typeof httpClient.ideas.$get>>;

export function getIdeas(cursor?: number, tag?: string): Promise<IdeasPage> {
	return httpClient.ideas.$get({
		query: {
			limit: String(IDEA_PAGE_SIZE),
			cursor: cursor === undefined ? undefined : String(cursor),
			tag,
		},
	});
}

export type IdeaInput = { content: string; tags: string[] };

export function createIdea(input: IdeaInput): Promise<Idea> {
	return httpClient.ideas.$post({
		json: input,
	});
}

export function updateIdea(id: string, input: IdeaInput): Promise<Idea> {
	return httpClient.ideas[":id"].$put({
		param: { id },
		json: input,
	});
}

export function createIdeaThread(id: string, input: IdeaInput): Promise<Idea> {
	return httpClient.ideas[":id"].thread.$post({ param: { id }, json: input });
}

export function deleteIdea(id: string) {
	return httpClient.ideas[":id"].$delete({ param: { id } });
}
