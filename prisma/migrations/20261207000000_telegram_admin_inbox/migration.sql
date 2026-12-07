ALTER TABLE "ProductReview"
ADD COLUMN "isRejected" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "ProductReview_isRejected_createdAt_idx"
ON "ProductReview"("isRejected", "createdAt");

CREATE TABLE "ContactInquiry" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "phone" VARCHAR(60) NOT NULL,
    "email" VARCHAR(180),
    "inquiryType" VARCHAR(80) NOT NULL,
    "meetingType" VARCHAR(80),
    "preferredDate" VARCHAR(10),
    "message" VARCHAR(2000) NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactInquiry_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ContactInquiry_createdAt_idx" ON "ContactInquiry"("createdAt");
