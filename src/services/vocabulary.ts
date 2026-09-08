import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import PDFDocument from "pdfkit";
import path from "path";

export async function findAllVocabularySets(
  userId: number,
): Promise<Array<VocabularySetPartial>> {
  const vocabularySets = await prisma.vocabularySet.findMany({
    select: {
      id: true,
      title: true,
      createdAt: true,
    },
    where: {
      userId: userId,
    },
  });

  return vocabularySets;
}

export async function findOneVocabularySets(
  userId: number,
  vocabularyId: number,
) {
  const vocabulary = await prisma.vocabularySet.findFirst({
    select: {
      id: true,
      title: true,
      createdAt: true,
      vocabulary: true,
    },
    where: {
      id: vocabularyId,
      userId: userId,
    },
  });

  return vocabulary;
}

export async function deleteVocabularySet(
  userId: number,
  vocabularyId: number,
) {
  const vocabulary = await prisma.vocabularySet.delete({
    where: {
      id: vocabularyId,
      userId: userId,
    },
  });

  return vocabulary;
}

export async function exportPdf(
  vocabularySet: VocabularyPartial,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const pdf = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    pdf.on("data", (chunk) => chunks.push(chunk));
    pdf.on("end", () => resolve(Buffer.concat(chunks)));
    pdf.on("error", reject);

    const fontPath = path.join(
      process.cwd(),
      "src",
      "assets",
      "fonts",
      "NotoSansJP.ttf",
    );
    pdf.font(fontPath);

    pdf
      .fontSize(24)
      .fillColor("#0e131f")
      .text(vocabularySet.title, { align: "center" });
    pdf.moveDown(0.5);

    pdf
      .fontSize(10)
      .fillColor("gray")
      .text(
        `Créé le : ${new Date(vocabularySet.createdAt).toLocaleDateString()}`,
        { align: "center" },
      );
    pdf.moveDown(2);

    const tableTop = pdf.y;
    const colKanjiX = 50;
    const colReadingX = 200;
    const colTranslationX = 350;
    const rowHeight = 30;

    pdf.fontSize(12).fillColor("black");
    pdf.text("Kanji", colKanjiX, tableTop, { underline: false });
    pdf.text("Lecture", colReadingX, tableTop, { underline: false });
    pdf.text("Traduction", colTranslationX, tableTop, { underline: false });

    pdf
      .moveTo(50, tableTop + 20)
      .lineTo(550, tableTop + 20)
      .lineWidth(1)
      .stroke();

    let currentY = tableTop + 35;
    const vocabulary = vocabularySet.vocabulary as any[];

    vocabulary.forEach((word) => {
      if (currentY > 750) {
        pdf.addPage();
        currentY = 50;
      }

      pdf.fontSize(14).fillColor("black");
      pdf.text(word.kanji, colKanjiX, currentY);
      pdf.fontSize(12).text(word.reading, colReadingX, currentY + 2);

      const translationText =
        word.translation && word.translation.trim() !== ""
          ? word.translation
          : "-";
      pdf
        .fontSize(11)
        .fillColor("#555555")
        .text(translationText, colTranslationX, currentY + 2);

      pdf
        .moveTo(50, currentY + rowHeight - 5)
        .lineTo(550, currentY + rowHeight - 5)
        .lineWidth(0.5)
        .strokeColor("lightgray")
        .stroke();

      pdf.strokeColor("black");

      currentY += rowHeight;
    });

    pdf.end();
  });
}

export type VocabularySetPartial = Prisma.Result<
  typeof prisma.vocabularySet,
  { select: { id: true; title: true; createdAt: true } },
  "findMany"
>[number];

export type VocabularyPartial = Prisma.Result<
  typeof prisma.vocabularySet,
  { select: { id: true; title: true; createdAt: true; vocabulary: true } },
  "findMany"
>[number];
