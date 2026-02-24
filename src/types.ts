export type HonoEnv = {
	// * from `worker-configuration.d.ts`
	Bindings: CloudflareBindings;
	Variables: {
		foo: string;
	};
};

declare module "hono" {
	interface ContextVariableMap {
		bar: string;
	}
}
