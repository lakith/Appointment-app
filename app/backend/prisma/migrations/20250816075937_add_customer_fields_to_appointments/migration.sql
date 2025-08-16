-- AlterTable
ALTER TABLE "public"."appointments" ADD COLUMN     "customerEmail" TEXT,
ADD COLUMN     "customerNIC" TEXT,
ADD COLUMN     "customerName" TEXT,
ADD COLUMN     "customerPhone" TEXT,
ALTER COLUMN "userId" DROP NOT NULL;
