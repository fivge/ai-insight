import { honoFactory } from "@core/factory";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { routes } from "./routes";

const app = honoFactory.createApp({ strict: false });

app.use("/*", cors());

app.get("/ping", (c) => {
	return c.text("pong");
});

app.route("/", routes);

app.onError((error) => {
	if (error instanceof HTTPException) {
		return error.getResponse();
	}

	return new Response(
		JSON.stringify({
			success: false,
			message: error.message || "Internal Server Error",
		}),
		{
			status: 500,
		},
	);
});

export default app;
