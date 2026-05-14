-- CreateTable
CREATE TABLE "Prayer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "locationDetail" TEXT,
    "prayedAt" DATETIME NOT NULL,
    "onTime" BOOLEAN NOT NULL DEFAULT true,
    "inJamaah" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "Prayer_prayedAt_idx" ON "Prayer"("prayedAt");

-- CreateIndex
CREATE INDEX "Prayer_name_prayedAt_idx" ON "Prayer"("name", "prayedAt");
