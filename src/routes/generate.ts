import { Hono } from "hono";
import { generateVocabulary } from "../services/kuromoji.js";

const app = new Hono();

app.post("/api/generate", async (c) => {
  try {
    const body = await c.req.json();
    const text = body.text;
    if (!text) {
      return c.text("Text is required", 400);
    }
    
    const vocabulary = await generateVocabulary(text);
    
    return c.json({ vocabulary });
  } catch (e) {
    return c.json({ error: "Failed to generate vocabulary" }, 500);
  }
});

export default app;
