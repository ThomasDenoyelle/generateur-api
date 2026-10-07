import { Hono } from "hono";
import { generateVocabulary } from "../services/kuromoji.js";

const app = new Hono<{ Variables: { userId: number } }>();

app.post("/api/generate", async (c) => {
  try {
    const body = await c.req.json();
    const { text, title } = body;

    if (!text || typeof text !== "string") {
      return c.json({ error: "Text and title are required" }, 400);
    }
    const vocabulary = await generateVocabulary(text);

    return c.json({
      success: true,
      count: vocabulary.length,
      vocabulary,
    }, 200);
  } catch (e) {
    return c.json({ error: "Failed to generate vocabulary" }, 500);
  }
});

export default app;
