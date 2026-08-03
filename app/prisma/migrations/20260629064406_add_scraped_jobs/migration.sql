-- CreateTable
CREATE TABLE "ScrapedJob" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "postedAt" TEXT NOT NULL,
    "applyUrl" TEXT NOT NULL,
    "snippet" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "tags" TEXT NOT NULL DEFAULT '[]',
    "salaryMin" REAL,
    "salaryMax" REAL,
    "source" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'all',
    "scrapedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "ScrapedJob_city_expiresAt_idx" ON "ScrapedJob"("city", "expiresAt");

-- CreateIndex
CREATE INDEX "ScrapedJob_source_idx" ON "ScrapedJob"("source");
