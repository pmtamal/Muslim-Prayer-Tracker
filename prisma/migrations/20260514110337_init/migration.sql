-- CreateEnum
CREATE TYPE "PrayerName" AS ENUM ('FAJR', 'DHUHR', 'ASR', 'MAGHRIB', 'ISHA');

-- CreateEnum
CREATE TYPE "Location" AS ENUM ('MOSQUE', 'HOME', 'VEHICLE', 'OTHER');

-- CreateTable
CREATE TABLE "Prayer" (
    "id" TEXT NOT NULL,
    "name" "PrayerName" NOT NULL,
    "location" "Location" NOT NULL,
    "locationDetail" TEXT,
    "prayedAt" TIMESTAMP(3) NOT NULL,
    "onTime" BOOLEAN NOT NULL DEFAULT true,
    "inJamaah" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Prayer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Prayer_prayedAt_idx" ON "Prayer"("prayedAt");

-- CreateIndex
CREATE INDEX "Prayer_name_prayedAt_idx" ON "Prayer"("name", "prayedAt");
