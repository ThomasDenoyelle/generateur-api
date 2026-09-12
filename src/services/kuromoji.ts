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
    (t) => t.pos === "名詞" || t.pos === "動詞" || t.pos === "形容詞",
  );

  const searchWordsList = filtered_token.map((t) => {
    return t.basic_form && t.basic_form !== "*" ? t.basic_form : t.surface_form;
  });

  const searchWordsAndHiragana = searchWordsList.flatMap((word) => [
    word,
    toHiragana(word),
  ]);

  const dictionaries = await prisma.dictionary.findMany({
    where: {
      OR: [
        { kanji: { in: searchWordsAndHiragana } },
        { hiragana: { in: searchWordsAndHiragana } },
      ],
    },
  });

  const translationMap: Record<string, string> = {};
  dictionaries.forEach((dict) => {
    if (dict.kanji) translationMap[dict.kanji] = dict.meaning;
    translationMap[dict.hiragana] = dict.meaning;
  });

  const missingWords: string[] = [];
  const missingSet = new Set<string>();

  filtered_token.forEach((t) => {
    const searchWord =
      t.basic_form && t.basic_form !== "*" ? t.basic_form : t.surface_form;
    const searchHiragana = toHiragana(searchWord);

    if (
      !translationMap[searchWord] &&
      !translationMap[searchHiragana] &&
      !missingSet.has(searchWord)
    ) {
      missingWords.push(searchWord);
      missingSet.add(searchWord);
    }
  });

  const deeplTranslations: Record<string, string> = {};

  if (missingWords.length > 0 && process.env.DEEPL_API_KEY) {
    try {
      const deeplResponse = await fetch(
        "https://api-free.deepl.com/v2/translate",
        {
          method: "POST",
          headers: {
            Authorization: `DeepL-Auth-Key ${process.env.DEEPL_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: missingWords,
            target_lang: "FR",
          }),
        },
      );

      if (deeplResponse.ok) {
        const deeplData = await deeplResponse.json();
        if (deeplData.translations) {
          const newDictionaryEntries: any[] = [];

          deeplData.translations.forEach((translation: any, index: number) => {
            const word = missingWords[index];
            const meaning = translation.text.toLowerCase();

            deeplTranslations[word] = meaning;

            newDictionaryEntries.push({
              kanji: word,
              hiragana: toHiragana(word),
              meaning: meaning,
            });
          });

          if (newDictionaryEntries.length > 0) {
            await prisma.dictionary.createMany({
              data: newDictionaryEntries,
              skipDuplicates: true,
            });
            console.log(
              `📚 ${newDictionaryEntries.length} nouveaux mots appris et ajoutés au dico !`,
            );
          }
        }
      }
    } catch (err) {
      console.error("DeepL translation failed:", err);
    }
  }

  const vocabulary_list = filtered_token.map((token) => {
    const searchWord =
      token.basic_form && token.basic_form !== "*"
        ? token.basic_form
        : token.surface_form;
    const searchHiragana = toHiragana(searchWord);

    const translation =
      translationMap[searchWord] ||
      translationMap[searchHiragana] ||
      deeplTranslations[searchWord] ||
      "";

    return {
      kanji: token.surface_form,
      reading: token.reading ? toHiragana(token.reading) : "",
      translation: translation,
    };
  });

  const uniqueMap = new Map<string, VocabularyItem>();

  vocabulary_list.forEach((item) => {
    if (item.translation !== "" && !uniqueMap.has(item.kanji)) {
      uniqueMap.set(item.kanji, item);
    }
  });

  return Array.from(uniqueMap.values());
}

export async function createVocabularySet(
  userId: number,
  title: string,
  vocabulary: VocabularyItem[],
): Promise<VocabularySet> {
  const vocabularySet = await prisma.vocabularySet.create({
    data: {
      title: title,
      vocabulary: JSON.parse(JSON.stringify(vocabulary)),
      userId: userId,
    },
  });
  return vocabularySet;
}
