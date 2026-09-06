import { Hono } from "hono";
import {
  createVocabularySet,
  generateVocabulary,
} from "../services/kuromoji.js";

const app = new Hono<{ Variables: { userId: number } }>();

app.post("/api/generate", async (c) => {
  try {
    const body = await c.req.json();
    const { text, title } = body;

    if (!text || !title) {
      return c.json({ error: "Text and title are required" }, 400);
    }
    const userId = c.get("userId");
    const vocabulary = await generateVocabulary(text);
    const vocabularySet = await createVocabularySet(userId, title, vocabulary);

    return c.json(vocabularySet, 201);
  } catch (e) {
    return c.json({ error: "Failed to generate vocabulary" }, 500);
  }
});

export default app;
