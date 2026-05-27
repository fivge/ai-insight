import type { Session, User } from "better-auth";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type * as schema from "@/db/schema";

declare module "hono" {
	interface Context {
		ok: <T>(
			data: T,
			options?: { code?: ContentfulStatusCode; message?: string },
		) => Response;
	}
}

export type HonoEnv = {
	// * from `worker-configuration.d.ts`
	Bindings: CloudflareBindings;
	Variables: {
		db: DrizzleD1Database<typeof schema>;
		session: Session;
		user: User;
	};
};
