import { honoFactory } from "@core/factory";
import { auth } from "./auth";
import { insights } from "./insights";

const routes = honoFactory.createApp().basePath("/api");

routes.route("/insights", insights);

routes.route("/auth", auth);

export { routes };
