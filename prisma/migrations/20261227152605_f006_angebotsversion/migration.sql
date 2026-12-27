-- CreateTable
CREATE TABLE "Angebotsversion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "versionsnummer" INTEGER NOT NULL,
    "leistungsumfang" TEXT NOT NULL,
    "angebotspreis" INTEGER NOT NULL,
    "bestaetigtAm" DATETIME,
    "eventId" INTEGER NOT NULL,
    CONSTRAINT "Angebotsversion_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Angebotsversion_eventId_versionsnummer_key" ON "Angebotsversion"("eventId", "versionsnummer");
