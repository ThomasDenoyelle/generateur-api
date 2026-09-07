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
    const pdf = new PDFDocument();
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

    pdf.fontSize(20).text(vocabularySet.title, { align: "center" });
    pdf.moveDown(0.5);

    pdf
      .fontSize(10)
      .text(
        `Created: ${new Date(vocabularySet.createdAt).toLocaleDateString()}`,
        { align: "center" },
      );
    pdf.moveDown(1);

    pdf.moveTo(50, pdf.y).lineTo(550, pdf.y).stroke();
    pdf.moveDown(0.5);

    pdf.fontSize(12);
    const vocabulary = vocabularySet.vocabulary as any[];

    vocabulary.forEach((word) => {
      pdf.fontSize(14).text(`${word.kanji} (${word.reading})`, {
        underline: true,
      });

      if (word.translation) {
        pdf.fontSize(10).text(`→ ${word.translation}`, { indent: 20 });
      }

      pdf.moveDown(0.5);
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
