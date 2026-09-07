-- CreateTable
CREATE TABLE "Dictionary" (
    "id" SERIAL NOT NULL,
    "kanji" TEXT NOT NULL,
    "hiragana" TEXT NOT NULL,
    "meaning" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Dictionary_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Dictionary_kanji_key" ON "Dictionary"("kanji");

-- CreateIndex
CREATE INDEX "Dictionary_kanji_idx" ON "Dictionary"("kanji");
