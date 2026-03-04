import { auth } from "@core/auth";
import { honoFactory } from "@core/factory";
import { cors } from "hono/cors";

const app = honoFactory.createApp();

app.use(
	"/api/auth/*",
	cors({
		origin: "http://localhost:3001", // replace with your origin
		allowHeaders: ["Content-Type", "Authorization"],
		allowMethods: ["POST", "GET", "OPTIONS"],
		exposeHeaders: ["Content-Length"],
		maxAge: 600,
		credentials: true,
	}),
);

app.on(["GET", "POST"], "/*", async (c) => {
	const res = await auth(c).handler(c.req.raw);
	res.headers.delete("set-cookie");
	return res;
});

export { app as auth };
