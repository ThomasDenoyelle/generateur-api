import { serve } from "@hono/node-server";
import { Hono } from "hono";
import generateRoutes from "./routes/generate.js";
import { initializeKuromoji } from "./services/kuromoji.js";

await initializeKuromoji();

const app = new Hono();

app.get("/", (c) => {
  return c.text("Hello Hono!");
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
