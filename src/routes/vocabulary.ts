import { Hono } from "hono";
import {
  findAllVocabularySets,
} from "../services/vocabulary.js";

const app = new Hono<{ Variables: { userId: number } }>();

app.get("/api/vocabulary-sets", async (c) => {
  try {
    const userId = c.get("userId");
    const vocabularySets = await findAllVocabularySets(userId);

    return c.json(vocabularySets);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Une erreur est survenue";
    return c.json({ error: message }, 500);
  }
});

export default app;
