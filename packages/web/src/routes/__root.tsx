import { Provider } from "@react-spectrum/s2/Provider";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	type NavigateOptions,
	Scripts,
	type ToOptions,
	useRouter,
} from "@tanstack/react-router";
// import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";
// import appCss from "../styles.css?url";
import appCss from "../app.css?url";

// Configure the type of the `href` and `routerOptions` props on all React Spectrum components.
declare module "@react-spectrum/s2/Provider" {
	interface RouterConfig {
		href: ToOptions;
		routerOptions: Omit<NavigateOptions, keyof ToOptions>;
	}
}

interface MyRouterContext {
	queryClient: QueryClient;
}

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`;

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "TanStack Start Starter",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	const router = useRouter();

	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				{/** biome-ignore lint/security/noDangerouslySetInnerHtml: TODO demo only */}
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
				<HeadContent />
			</head>
			<body className="font-sans antialiased [overflow-wrap:anywhere]">
				<Provider
					// elementType="html"
					// locale="en-US"
					// suppressHydrationWarning
					// background="base"
					router={{
						// TODO: temp type
						navigate: (href: ToOptions, opts) => {
							console.log("navigate", { href, opts });
							if (typeof href === "string") return;
							return router.navigate({ ...href, ...opts });
						},
						useHref: (href) => {
							if (typeof href === "string") return href;
							return router.buildLocation(href).href;
						},
					}}
				>
					{children}
				</Provider>

				{/* <TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
						TanStackQueryDevtools,
					]}
				/> */}
				<Scripts />
			</body>
		</html>
	);
}
