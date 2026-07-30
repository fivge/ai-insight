import { cloudflare } from "@cloudflare/vite-plugin";
import optimizeLocales from "@react-aria/optimize-locales-plugin";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import macros from "unplugin-parcel-macros";
import { defineConfig, type PluginOption } from "vite";

// biome-ignore lint/suspicious/noExplicitAny: any
function withNormalizedMacroIds(plugin: any): PluginOption {
	return {
		...plugin,
		name: `${plugin.name}-normalized-ids`,
		async transform(code, id) {
			const [filePath, query] = id.split("?", 2);
			// Keep TanStack's split modules distinct while preserving a valid file
			// extension for the Parcel macro transformer.
			const macroId = query
				? filePath.replace(
						/(\.[^./]+)$/,
						`.macro-${query.replaceAll(/[^a-zA-Z0-9_-]/g, "-")}$1`,
					)
				: filePath;

			const result = await plugin.transform?.call(this, code, macroId);

			// SPA styles are emitted by the client build. Virtual CSS imports must
			// not leak into the subsequent Cloudflare SSR bundle.
			if (this.environment.name === "ssr" && result?.code) {
				return {
					...result,
					code: result.code.replaceAll(/\nimport "macro-[^"]+\.css";/g, ""),
				};
			}

			return result;
		},
	};
}

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		// macros.vite(), // Must be first!
		withNormalizedMacroIds(macros.vite()), // Must be first!
		{
			...optimizeLocales.vite({
				locales: ["en-US", "zh-CN"],
			}),
			enforce: "pre",
		},
		devtools(),
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		tanstackStart({
			spa: {
				enabled: true,
			},
		}),
		viteReact(),
	],
	build: {
		// target: ["es2022"],
		// Lightning CSS produces a much smaller CSS bundle than the default minifier.
		cssMinify: "lightningcss",
		rollupOptions: {
			output: {
				// Bundle all S2 and style-macro generated CSS into a single bundle instead of code splitting.
				// Because atomic CSS has so much overlap between components, loading all CSS up front results in
				// smaller bundles instead of producing duplication between pages.
				manualChunks(id) {
					if (
						/macro-(.*)\.css$/.test(id) ||
						/@react-spectrum\/s2\/.*\.css$/.test(id)
					) {
						return "s2-styles";
					}
				},
			},
		},
	},
	server: {
		port: 4001,
	},
});

export default config;
