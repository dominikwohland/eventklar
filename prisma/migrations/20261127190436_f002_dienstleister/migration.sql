-- CreateTable
CREATE TABLE "Dienstleister" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "kontaktangabe" TEXT,
    "erfahrungsstatus" TEXT NOT NULL,
    "kontaktart" TEXT NOT NULL
);
