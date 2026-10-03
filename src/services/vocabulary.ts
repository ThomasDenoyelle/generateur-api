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
    const pdf = new PDFDocument({ margin: 50, autoFirstPage: true });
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
      .fontSize(22)
      .fillColor("#0e131f")
      .text(vocabularySet.title, { align: "center" });
    pdf.moveDown(0.3);

    pdf
      .fontSize(10)
      .fillColor("gray")
      .text(
        `Créé le : ${new Date(vocabularySet.createdAt).toLocaleDateString()}`,
        { align: "center" },
      );
    pdf.moveDown(1.5);

    const colKanjiX = 50;
    const colReadingX = 190;
    const colTranslationX = 330;
    const tableWidth = 500;
    const translationColWidth = 210;

    const drawTableHeader = (y: number) => {
      pdf.fontSize(11).fillColor("#111827");
      pdf.text("Kanji", colKanjiX, y, { width: 130 });
      pdf.text("Lecture", colReadingX, y, { width: 130 });
      pdf.text("Traduction", colTranslationX, y, {
        width: translationColWidth,
      });

      pdf
        .moveTo(50, y + 16)
        .lineTo(550, y + 16)
        .lineWidth(1)
        .strokeColor("#9ca3af")
        .stroke();

      return y + 26;
    };

    let currentY = drawTableHeader(pdf.y);
    const vocabulary = vocabularySet.vocabulary as any[];

    vocabulary.forEach((word) => {
      const translationText =
        word.translation && word.translation.trim() !== ""
          ? word.translation
          : "-";

      pdf.fontSize(10);
      const textHeight = pdf.heightOfString(translationText, {
        width: translationColWidth,
      });
      const currentRowHeight = Math.max(textHeight + 12, 28);

      if (currentY + currentRowHeight > 740) {
        pdf.addPage();
        currentY = drawTableHeader(50);
      }

      pdf.fontSize(13).fillColor("#000000");
      pdf.text(word.kanji, colKanjiX, currentY, { width: 130 });

      pdf.fontSize(11).fillColor("#374151");
      pdf.text(word.reading, colReadingX, currentY + 2, { width: 130 });

      pdf.fontSize(10).fillColor("#4b5563");
      pdf.text(translationText, colTranslationX, currentY + 2, {
        width: translationColWidth,
      });

      pdf
        .moveTo(50, currentY + currentRowHeight - 4)
        .lineTo(550, currentY + currentRowHeight - 4)
        .lineWidth(0.5)
        .strokeColor("#e5e7eb")
        .stroke();

      currentY += currentRowHeight;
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
