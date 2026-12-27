-- CreateTable
CREATE TABLE "Gewerkbudget" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "planbetrag" INTEGER NOT NULL,
    "planungsnotiz" TEXT,
    "eventId" INTEGER NOT NULL,
    "gewerkId" INTEGER NOT NULL,
    CONSTRAINT "Gewerkbudget_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Gewerkbudget_gewerkId_fkey" FOREIGN KEY ("gewerkId") REFERENCES "Gewerk" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Gewerkbudget_gewerkId_idx" ON "Gewerkbudget"("gewerkId");

-- CreateIndex
CREATE UNIQUE INDEX "Gewerkbudget_eventId_gewerkId_key" ON "Gewerkbudget"("eventId", "gewerkId");
