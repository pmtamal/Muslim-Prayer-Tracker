-- CreateTable
CREATE TABLE "Settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "latitude" DOUBLE PRECISION NOT NULL DEFAULT 23.8103,
    "longitude" DOUBLE PRECISION NOT NULL DEFAULT 90.4125,
    "calculationMethod" TEXT NOT NULL DEFAULT 'MoonsightingCommittee',
    "madhab" TEXT NOT NULL DEFAULT 'SHAFI',
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Dhaka',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Settings_pkey" PRIMARY KEY ("id")
);
