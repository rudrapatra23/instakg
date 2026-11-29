import { serve } from "bun";
import index from "./index.html";

const server = serve({
  routes: {
    // Static assets
    "/image.png": async () => {
      const file = Bun.file(new URL("../public/image.png", import.meta.url));
      return new Response(file);
    },

    "/api/hello": {
      async GET() {
        return Response.json({
          message: "Hello from InstaKG!",
          method: "GET",
        });
      },
    },

    // HTML bundle handles index.html, transpiles TSX, and serves bundled assets
    "/*": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
