import {
	createQueryKeys,
	mergeQueryKeys,
} from "@lukemorales/query-key-factory";

import { httpClient } from "../api";

const ideasQueryKeys = createQueryKeys("ideas", {
	ideasList: null,
	ideaThreadById: (id: string) => ({
		queryKey: [id],
		queryFn: () => httpClient.ideas[":id"].thread.$get({ param: { id } }),
	}),
	ideasById: (id: string) => ({
		queryKey: [id],
		queryFn: () =>
			httpClient.ideas[":id"].$get({
				param: { id },
			}),
	}),
});

export const queries = mergeQueryKeys(ideasQueryKeys);
