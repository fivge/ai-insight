import { honoFactory } from "@/core/factory";
import { authMiddleware, dbMiddleware } from "@/core/middleware";
import { authApp } from "./auth";
import { ideasApp } from "./ideas";

const routes = honoFactory.createApp().basePath("/api");

routes.route("/auth", authApp);

routes.use("/ideas/*", authMiddleware, dbMiddleware);

routes.route("/ideas", ideasApp);

export { routes };
