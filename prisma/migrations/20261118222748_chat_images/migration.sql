-- AlterEnum
ALTER TYPE "MessageType" ADD VALUE 'Image';

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "imageHeight" INTEGER,
ADD COLUMN     "imageWidth" INTEGER;
