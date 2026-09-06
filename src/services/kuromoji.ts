import type { VocabularySet } from "@prisma/client";
import kuromoji, { type IpadicFeatures } from "kuromoji";
import { toHiragana } from "wanakana";
import { prisma } from "../lib/prisma.js";

let tokenizer: kuromoji.Tokenizer<IpadicFeatures> | null = null;

export async function initializeKuromoji(): Promise<void> {
  return new Promise((resolve, reject) => {
    const dicPath = "node_modules/kuromoji/dict";

    kuromoji.builder({ dicPath }).build((err, tok) => {
      if (err) {
        reject(new Error(`Failed to initialize Kuromoji: ${err}`));
      } else {
        tokenizer = tok;
        console.log("✅ Kuromoji initialized");
        resolve();
      }
    });
  });
}

interface VocabularyItem {
  kanji: string;
  reading: string;
  translation: string;
}

export async function generateVocabulary(
  text: string,
): Promise<VocabularyItem[]> {
  if (!tokenizer) throw new Error("Kuromoji not initialized");

  const token = tokenizer.tokenize(text);
  const filtered_token = token.filter(
    (token) =>
      token.pos === "名詞" || token.pos === "動詞" || token.pos === "形容詞",
  );

  const vocabulary_list = filtered_token.map((token) => {
    return {
      kanji: token.surface_form,
      reading: toHiragana(token.reading),
      translation: "",
    };
  });

  return vocabulary_list;
}

export async function createVocabularySet(userId: number, title: string, vocabulary: VocabularyItem[]): Promise<VocabularySet> {
    const vocabularySet = await prisma.vocabularySet.create({
      data: {
        title: title,
        vocabulary: JSON.parse(JSON.stringify(vocabulary)),
        userId: userId,
      },
    });
    return vocabularySet;
}