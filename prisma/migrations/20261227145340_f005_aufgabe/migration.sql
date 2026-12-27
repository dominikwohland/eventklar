-- CreateTable
CREATE TABLE "Aufgabe" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titel" TEXT NOT NULL,
    "faelligkeit" DATETIME NOT NULL,
    "bearbeitungsstatus" TEXT NOT NULL,
    "zustaendigkeit" TEXT,
    "eventId" INTEGER NOT NULL,
    CONSTRAINT "Aufgabe_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Aufgabe_eventId_idx" ON "Aufgabe"("eventId");
