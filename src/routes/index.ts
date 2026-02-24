import { honoFactory } from "@core/factory";
import { insights } from "./insights";

const routes = honoFactory.createApp().basePath("/api");

routes.route("/insights", insights);

export { routes };
