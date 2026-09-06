import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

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

export type VocabularySetPartial = Prisma.Result<
  typeof prisma.vocabularySet,
  { select: { id: true; title: true; createdAt: true } },
  "findMany"
>[number];
