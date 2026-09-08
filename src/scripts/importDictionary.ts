import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import { prisma } from "../lib/prisma.js";

const dictionaryPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../data/jmdict.json",
);

async function importDictionary() {
  console.log("📖 Loading jmdict-simplified from local JSON...");

  // Lecture native pour contourner l'erreur de la librairie externe
  const rawData = fs.readFileSync(dictionaryPath, "utf-8");
  const dictionary = JSON.parse(rawData);

  console.log(`📝 Processing ${dictionary.words.length} entries...`);

  const entriesToInsert = [];
  let skipped = 0;

  for (const word of dictionary.words) {
    // Extraction sécurisée du premier Kanji et premier Kana
    const firstKanji =
      word.kanji && word.kanji.length > 0 ? word.kanji[0].text : null;
    const firstKana =
      word.kana && word.kana.length > 0 ? word.kana[0].text : null;

    if (!firstKanji && !firstKana) {
      skipped++;
      continue;
    }

    let frenchMeaning = "";

    for (const sense of word.sense ?? []) {
      const frenchGloss = sense.gloss?.find(
        (gloss: any) => gloss.lang === "fr" || gloss.lang === "fre",
      );

      if (frenchGloss) {
        frenchMeaning = frenchGloss.text;
        break;
      }
    }

    if (!frenchMeaning) {
      skipped++;
      continue;
    }

    entriesToInsert.push({
      kanji: firstKanji,
      hiragana: firstKana || "",
      meaning: frenchMeaning,
    });
  }

  const CHUNK_SIZE = 5000;

  for (let i = 0; i < entriesToInsert.length; i += CHUNK_SIZE) {
    const chunk = entriesToInsert.slice(i, i + CHUNK_SIZE);

    await prisma.dictionary.createMany({
      data: chunk,
      skipDuplicates: true,
    });

    console.log(
      `✅ Inserted ${Math.min(i + CHUNK_SIZE, entriesToInsert.length)} / ${entriesToInsert.length}`,
    );
  }

  console.log("🎉 Import complete!");
  console.log(`   Skipped: ${skipped}`);
}

importDictionary()
  .catch((error) => {
    console.error("❌ Fatal error:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
