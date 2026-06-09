import { DrizzleQueryError } from "drizzle-orm";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { logger } from "hono/logger";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { HttpError } from "@/core/api";
import { honoFactory } from "@/core/factory";
import { httpResponseMiddleware } from "@/core/middleware";
import { routes } from "./routes";

const app = honoFactory.createApp({ strict: false });

app.use(requestId());
app.use(logger());
app.use(secureHeaders());
app.use(
	"/*",
	cors({
		origin: (origin) => {
			// TODO: more safe
			if (
				origin.startsWith("http://localhost:") ||
				origin.startsWith("http://127.0.0.1:")
			) {
				return origin;
			}
			return origin;
		},
		credentials: true,
	}),
);
app.use("/*", httpResponseMiddleware);

app.get("/ping", (c) => {
	return c.text("pong");
});

app.get("/error/js", () => {
	throw new Error("This is a demo error to test onError handler");
});

app.get("/error/business", () => {
	throw HttpError({ message: "This is a demo HTTP error" });
});

app.route("/", routes);

app.onError((error, c) => {
	if (error instanceof HTTPException) {
		return error.getResponse();
	}

	if (error instanceof DrizzleQueryError) {
		// TODO: better error handling for different types of DrizzleQueryError
		console.error(error);

		return c.json(
			{
				success: false,
				message: "DB Error",
			},
			400,
		);
	}

	console.error(error);

	return c.json(
		{
			success: false,
			message: error.message || "Internal Server Error",
		},
		500,
	);
});

app.notFound((c) => {
	return c.json(
		{
			success: false,
			message: "Not Found",
		},
		404,
	);
});

export default app;
