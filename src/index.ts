import { serve } from "@hono/node-server";
import { Hono } from "hono";
import generateRoutes from "./routes/generate.js";
import { initializeKuromoji } from "./services/kuromoji.js";

console.log("✅ Prisma connected");

await initializeKuromoji();

const app = new Hono();

app.use("/api/*", async (c, next) => {
  const apiKey = c.req.header("X-API-KEY");

  if (!apiKey || apiKey !== process.env.INTERNAL_API_KEY) {
    return c.json({ error: "Unauthorized: Invalid API Key" }, 401);
  }

  await next();
});

app.route("/", generateRoutes);

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
