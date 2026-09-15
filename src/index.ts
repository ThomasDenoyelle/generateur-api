import { serve } from "@hono/node-server";
import { Hono } from "hono";
import generateRoutes from "./routes/generate.js";
import authRoutes from "./routes/auth.js";
import vocabularyRoutes from "./routes/vocabulary.js";
import { initializeKuromoji } from "./services/kuromoji.js";
import { authMiddleware } from "./middleware/auth.js";
import { cors } from 'hono/cors'

console.log("✅ Prisma connected");

await initializeKuromoji();

const app = new Hono();

app.use('/api/*', cors({
  origin: 'http://localhost:5173', // Remplace par le port exact de ton frontend Vite
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['POST', 'GET', 'OPTIONS'],
}))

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
