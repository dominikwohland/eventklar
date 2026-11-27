-- CreateTable
CREATE TABLE "Kunde" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "telefon" TEXT
);

-- CreateTable
CREATE TABLE "Event" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bezeichnung" TEXT NOT NULL,
    "eventdatum" DATETIME NOT NULL,
    "gesamtplanbudget" INTEGER NOT NULL,
    "locationangabe" TEXT,
    "kundeId" INTEGER NOT NULL,
    CONSTRAINT "Event_kundeId_fkey" FOREIGN KEY ("kundeId") REFERENCES "Kunde" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Reservierungsnachweis" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "kundenunterschriftAm" DATETIME,
    "erforderlicheAnzahlung" INTEGER NOT NULL,
    "eingegangeneAnzahlung" INTEGER NOT NULL DEFAULT 0,
    "eventId" INTEGER NOT NULL,
    CONSTRAINT "Reservierungsnachweis_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Event_kundeId_idx" ON "Event"("kundeId");

-- CreateIndex
CREATE UNIQUE INDEX "Reservierungsnachweis_eventId_key" ON "Reservierungsnachweis"("eventId");
