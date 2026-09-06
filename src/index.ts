import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { prisma } from "./lib/prisma.js"; // ← Import d'abord
import generateRoutes from "./routes/generate.js";
import authRoutes from "./routes/auth.js";
import { initializeKuromoji } from "./services/kuromoji.js";

console.log("✅ Prisma connected");

await initializeKuromoji();

const app = new Hono();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.route("/", generateRoutes);
app.route("/", authRoutes);

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
