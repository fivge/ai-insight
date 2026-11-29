import path from "node:path";
import { fileURLToPath } from "node:url";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig(async () => {
	// Read all migrations in the `migrations` directory
	const migrationsPath = path.join(import.meta.dirname, "drizzle");
	const migrations = await readD1Migrations(migrationsPath);

	return {
		plugins: [
			cloudflareTest({
				wrangler: {
					configPath: "./wrangler.jsonc",
					environment: "production",
				},
				miniflare: {
					// Add a test-only binding for migrations, so we can apply them in a
					// setup file
					bindings: { TEST_MIGRATIONS: migrations },
				},
			}),
		],
		test: {
			// reporters: ["default"],
			// // These timeouts are very large because the Windows CI jobs regularly take up ot 42 secs.
			// // Ideally we should not have such high defaults across all tests, but instead be able to
			// // increase timeouts for certain sets of tests.
			// // But this might need some vitest/turborepo magical incantations and bumping the values
			// // here is a simpler short term fix.
			// // Note that this will not cause tests to pass that should fail. It just means that hanging
			// // tests will take longer to fail than they would before.
			// testTimeout: 50_000,
			// hookTimeout: 50_000,
			// teardownTimeout: 50_000,
			// restoreMocks: true,
			// // The old network-based dev registry caused widespread flakiness, but it was
			// // replaced with a file-based registry in late 2024. Keep one retry as a safety
			// // net for general CI flakiness (resource pressure, timing, etc.).
			// retry: 1,
			setupFiles: ["./test/apply-migrations.ts"],
		},
		resolve: {
			alias: {
				"@": fileURLToPath(new URL("./src", import.meta.url).href),
			},
		},
	};
});
