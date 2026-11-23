import react from "@vitejs/plugin-react";
import macros from "unplugin-parcel-macros";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [macros.vite(), react()],
	test: {
		environment: "jsdom",
		include: ["src/**/__tests__/*.spec.{ts,tsx}"],
		setupFiles: ["./test/setup.ts"],
		server: { deps: { inline: [/@react-spectrum\/s2/] } },
	},
});
