import { Hono } from "hono";
import {
  deleteVocabularySet,
  exportPdf,
  findAllVocabularySets,
  findOneVocabularySets,
} from "../services/vocabulary.js";

const app = new Hono<{ Variables: { userId: number } }>();

app.get("/api/vocabulary-sets", async (c) => {
  try {
    const userId = c.get("userId");
    const vocabularySets = await findAllVocabularySets(userId);

    return c.json(vocabularySets);
  } catch (e) {
    const message = e instanceof Error ? e.message : "New error";
    return c.json({ error: message }, 500);
  }
});

app.get("/api/vocabulary-sets/:id", async (c) => {
  try {
    const vocabularyId = parseInt(c.req.param("id"));
    const userId = c.get("userId");

    if (!vocabularyId) {
      throw new Error("Vocabulary Id missing");
    }

    const vocabularySet = await findOneVocabularySets(userId, vocabularyId);

    if (!vocabularySet) {
      throw new Error("No vocabulary set find");
    }

    return c.json(vocabularySet);
  } catch (e) {
    const message = e instanceof Error ? e.message : "New error";
    return c.json({ error: message }, 500);
  }
});

app.delete("/api/vocabulary-sets/:id", async (c) => {
  try {
    const vocabularyId = parseInt(c.req.param("id"));
    const userId = c.get("userId");

    if (!vocabularyId) {
      throw new Error("Vocabulary Id missing");
    }

    const deletedVocabulary = await deleteVocabularySet(userId, vocabularyId);

    if (!deletedVocabulary) {
      throw new Error("No vocabulary set find");
    }

    return c.text("VocabularySet deleted successfully");
  } catch (e) {
    const message = e instanceof Error ? e.message : "New error";
    return c.json({ error: message }, 500);
  }
});

app.get("/api/vocabulary-sets/:id/json", async (c) => {
  try {
    const vocabularyId = parseInt(c.req.param("id"));
    const userId = c.get("userId");
    if (!vocabularyId) {
      throw new Error("Vocabulary Id missing");
    }

    const vocabularySet = await findOneVocabularySets(userId, vocabularyId);

    if (!vocabularySet) {
      throw new Error("No vocabulary set find");
    }

    c.header(
      "Content-Disposition",
      `attachment; filename="vocabulary_set_${vocabularySet.title}.json"`,
    );
    c.header("Content-Type", "application/json");

    return c.json({
      title: vocabularySet.title,
      vocabulary: vocabularySet.vocabulary,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "New error";
    return c.json({ error: message }, 500);
  }
});

app.get("/api/vocabulary-sets/:id/pdf", async (c) => {
  try {
    const vocabularyId = parseInt(c.req.param("id"));
    const userId = c.get("userId");
    if (!vocabularyId) {
      throw new Error("Vocabulary Id missing");
    }

    const vocabularySet = await findOneVocabularySets(userId, vocabularyId);

    if (!vocabularySet) {
      throw new Error("No vocabulary set find");
    }

    const pdfBuffer = await exportPdf(vocabularySet);
    c.header(
      "Content-Disposition",
      `attachment; filename="vocabulary_${vocabularySet.id}.pdf"`,
    );
    c.header("Content-Type", "application/pdf");

    const pdfArrayBuffer = pdfBuffer.buffer.slice(
      pdfBuffer.byteOffset,
      pdfBuffer.byteOffset + pdfBuffer.byteLength,
    ) as ArrayBuffer;

    return c.body(pdfArrayBuffer);
  } catch (e) {
    const message = e instanceof Error ? e.message : "New Error";
    const status = message.includes("not found") ? 404 : 500;
    return c.json({ error: message }, status);
  }
});

export default app;
