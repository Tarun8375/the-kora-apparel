ALTER TABLE "FinanceExpense" ADD COLUMN "vendor" TEXT;
ALTER TABLE "FinanceExpense" ADD COLUMN "paymentMethod" TEXT;
ALTER TABLE "FinanceExpense" ADD COLUMN "paymentReference" TEXT;
ALTER TABLE "FinanceExpense" ADD COLUMN "receiptMediaId" TEXT;
ALTER TABLE "FinanceExpense" ADD CONSTRAINT "FinanceExpense_receiptMediaId_fkey" FOREIGN KEY ("receiptMediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE TABLE "FinanceExpenseCorrection" ("id" TEXT NOT NULL, "expenseId" TEXT NOT NULL, "deltaPaise" INTEGER NOT NULL, "note" TEXT NOT NULL, "createdById" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "FinanceExpenseCorrection_pkey" PRIMARY KEY ("id"));
ALTER TABLE "FinanceExpenseCorrection" ADD CONSTRAINT "FinanceExpenseCorrection_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES "FinanceExpense"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "FinanceExpenseCorrection_expenseId_createdAt_idx" ON "FinanceExpenseCorrection"("expenseId", "createdAt");
