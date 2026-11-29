import { Hono } from "hono";
import { cors } from "hono/cors";
import { authMiddleware, type AuthEnv } from "./middleware/auth";
import instagram from "./routes/instagram";
import instagramOauth from "./routes/instagram-oauth";

const app = new Hono<AuthEnv>();

// Enable CORS for frontend
app.use(
  "*",
  cors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
    allowHeaders: ["Authorization", "Content-Type", "Accept"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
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
export default {
  port: 3001,
  fetch: app.fetch,
};
