CREATE TABLE "NewsletterSubscriber" ("id" TEXT NOT NULL, "email" TEXT NOT NULL, "consentedAt" TIMESTAMP(3) NOT NULL, "unsubscribedAt" TIMESTAMP(3), "unsubscribeTokenHash" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "NewsletterSubscriber_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "NewsletterSubscriber_email_key" ON "NewsletterSubscriber"("email");
CREATE UNIQUE INDEX "NewsletterSubscriber_unsubscribeTokenHash_key" ON "NewsletterSubscriber"("unsubscribeTokenHash");
CREATE INDEX "NewsletterSubscriber_unsubscribedAt_createdAt_idx" ON "NewsletterSubscriber"("unsubscribedAt", "createdAt");
