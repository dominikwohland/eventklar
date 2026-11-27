-- CreateTable
CREATE TABLE "Gewerk" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bezeichnung" TEXT NOT NULL,
    "beschreibung" TEXT
);

-- CreateTable
CREATE TABLE "Buchung" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "vereinbarterPreis" INTEGER NOT NULL,
    "buchungsstatus" TEXT NOT NULL,
    "zahlungsfrist" DATETIME,
    "verbindlichkeitsgrund" TEXT,
    "eventId" INTEGER NOT NULL,
    "dienstleisterId" INTEGER NOT NULL,
    "gewerkId" INTEGER NOT NULL,
    CONSTRAINT "Buchung_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Buchung_dienstleisterId_fkey" FOREIGN KEY ("dienstleisterId") REFERENCES "Dienstleister" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Buchung_gewerkId_fkey" FOREIGN KEY ("gewerkId") REFERENCES "Gewerk" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Buchung_eventId_idx" ON "Buchung"("eventId");

-- CreateIndex
CREATE INDEX "Buchung_dienstleisterId_idx" ON "Buchung"("dienstleisterId");

-- CreateIndex
CREATE INDEX "Buchung_gewerkId_idx" ON "Buchung"("gewerkId");
