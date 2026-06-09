import { honoFactory } from "@/core/factory";
import { authMiddleware, dbMiddleware } from "@/core/middleware";
import { authApp } from "./auth";
import { ideasApp } from "./ideas";

const routes = honoFactory
	.createApp()
	.basePath("/api")
	.use("/ideas/*", authMiddleware, dbMiddleware)
	.route("/ideas", ideasApp);

routes.route("/auth", authApp);

export { routes };
