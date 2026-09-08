-- DropIndex
DROP INDEX "Dictionary_kanji_key";

-- AlterTable
ALTER TABLE "Dictionary" ALTER COLUMN "kanji" DROP NOT NULL;
