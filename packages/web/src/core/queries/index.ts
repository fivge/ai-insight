import {
	createQueryKeys,
	mergeQueryKeys,
} from "@lukemorales/query-key-factory";

import { httpClient } from "../api";

const ideasQueryKeys = createQueryKeys("ideas", {
	ideasById: (id: string) => ({
		queryKey: [id],
		queryFn: () =>
			httpClient.ideas[":id"].$get({
				param: { id },
			}),
	}),
});

export const queries = mergeQueryKeys(ideasQueryKeys);
