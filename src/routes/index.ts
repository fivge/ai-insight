import { authMiddleware, dbMiddleware } from "@/common/middleware";
import { honoFactory } from "@/core/factory";
import { authApp } from "./auth";
import { ideasApp } from "./ideas";

const routes = honoFactory.createApp().basePath("/api");

routes.route("/auth", authApp);

routes.use("/ideas/*", authMiddleware, dbMiddleware);

routes.route("/ideas", ideasApp);

export { routes };
