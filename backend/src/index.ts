import { Hono } from "hono";
import { cors } from "hono/cors";
import { authMiddleware, type AuthEnv } from "./middleware/auth";
import instagram from "./routes/instagram";
import instagramOauth from "./routes/instagram-oauth";
import automations from './routes/automations'

const app = new Hono<AuthEnv>();

// Enable CORS for frontend.
// FRONTEND_URL is read from the environment so the Docker / production build
// can pass the real public origin without changing source code.
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  ...(process.env.FRONTEND_URL ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean),
];

app.use(
  "*",
  cors({
    origin: allowedOrigins,
    allowHeaders: ["Authorization", "Content-Type", "Accept"],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  })
);

// Public route
app.get("/", (c) => {
  return c.json({
    message: "Instagram Automation API is running!",
  });
});

// Authentication test
app.get("/api/me", authMiddleware, (c) => {
  const user = c.get("user");

  return c.json({
    message: "Authenticated successfully!",
    user: {
      id: user.id,
      email: user.email,
    },
  });
});

// Instagram account routes
app.route("/api/instagram-accounts", instagram);
app.route("/api/instagram", instagramOauth);
app.route("/api/automations", automations);


export default app;
