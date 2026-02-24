import { honoFactory } from "@core/factory";
import { cors } from "hono/cors";
import { routes } from "./routes";

const app = honoFactory.createApp({ strict: false });

app.use("/*", cors());

app.get("/ping", (c) => {
	return c.text("pong");
});

app.route("/", routes);

export default app;
