import { cors } from "hono/cors";
import { auth } from "@/core/auth";
import { honoFactory } from "@/core/factory";

const authApp = honoFactory.createApp();

authApp.use("/api/auth/*", async (c, next) => {
	const corsMiddleware = cors({
		origin: c.env.CORS_ORIGIN,
		allowHeaders: ["Content-Type", "Authorization"],
		allowMethods: ["POST", "GET", "OPTIONS"],
		exposeHeaders: ["Content-Length"],
		maxAge: 600,
		credentials: true,
	});
	return corsMiddleware(c, next);
});

authApp.on(["GET", "POST"], "/*", async (c) => {
	const res = await auth(c).handler(c.req.raw);
	res.headers.delete("set-cookie");
	return res;
});

export { authApp };
