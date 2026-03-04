import { honoFactory } from "@core/factory";
import { bearerAuthMiddle } from "@/common/middleware";
import { auth } from "./auth";
import { insights } from "./insights";

const routes = honoFactory.createApp().basePath("/api");

routes.route("/auth", auth);

routes.use("/insights/*", bearerAuthMiddle);

routes.route("/insights", insights);

export { routes };
