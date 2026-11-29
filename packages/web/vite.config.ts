import { cloudflare } from "@cloudflare/vite-plugin";
import pandacss from "@pandacss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		pandacss(),
		devtools(),
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		tanstackStart({
			spa: {
				enabled: true,
			},
		}),
		viteReact(),
	],
	server: {
		port: 4001,
	},
});

export default config;
