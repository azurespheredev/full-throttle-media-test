-- CreateEnum
CREATE TYPE "SummaryStyle" AS ENUM ('CONCISE', 'DETAILED', 'BULLETS');

-- CreateTable
CREATE TABLE "Summary" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "text" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "style" "SummaryStyle" NOT NULL DEFAULT 'CONCISE',
    "model" TEXT,

    CONSTRAINT "Summary_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Summary_createdAt_idx" ON "Summary"("createdAt");
