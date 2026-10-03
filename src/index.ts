import { serve } from "@hono/node-server";
import { Hono } from "hono";
import generateRoutes from "./routes/generate.js";
import authRoutes from "./routes/auth.js";
import vocabularyRoutes from "./routes/vocabulary.js";
import { initializeKuromoji } from "./services/kuromoji.js";
import { authMiddleware } from "./middleware/auth.js";
import { cors } from "hono/cors";

console.log("✅ Prisma connected");

await initializeKuromoji();

const app = new Hono();

app.use("/*", cors());

app.use("/api/generate/*", authMiddleware);
app.route("/", generateRoutes);
app.route("/", authRoutes);
app.route("/", vocabularyRoutes);

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
