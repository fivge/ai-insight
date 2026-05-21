import { honoFactory } from "@core/factory";
import { bearerAuthMiddle, dbMiddle } from "@/common/middleware";
import { auth } from "./auth";
import { ideasRouter } from "./ideas";

const routes = honoFactory.createApp().basePath("/api");

routes.route("/auth", auth);

routes.use("/ideas/*", bearerAuthMiddle, dbMiddle);

routes.route("/ideas", ideasRouter);

export { routes };
