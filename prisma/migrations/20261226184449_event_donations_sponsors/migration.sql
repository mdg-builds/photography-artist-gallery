-- AlterTable
ALTER TABLE "SiteContent" ADD COLUMN     "donateTextEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "donateTextEs" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "donateUrl" TEXT,
ADD COLUMN     "eventAddress" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "eventVenue" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "eventWhenEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "eventWhenEs" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "Sponsor" (
    "id" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT NOT NULL,
    "linkUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sponsor_pkey" PRIMARY KEY ("id")
);
