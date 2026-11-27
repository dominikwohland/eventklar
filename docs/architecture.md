# Architektur

Diese Datei hält die technische Grundwahl des Projekts fest. Sie ergänzt `AGENTS.md` (Stack, Design, Arbeitsweise) und `SPEC.md` (Fachlichkeit). Änderungen an dieser Wahl werden hier mit Datum und Begründung ergänzt.

## Stand

27. November 2026 — Projekt aufgesetzt. F-001 (Kunde, Event, Reservierungsnachweis) umgesetzt.

## Entscheidungen

| Datum | Entscheidung | Warum |
|---|---|---|
| 2026-11-27 | Next.js (App Router) mit TypeScript | Vorgabe aus `AGENTS.md`; App Router ist der aktuelle Standard und passt zu Server-Komponenten mit Datenbankzugriff. |
| 2026-11-27 | Tailwind CSS v4 | Vorgabe aus `AGENTS.md`; v4 braucht keine `tailwind.config`-Datei mehr, das Theme steht in `app/globals.css`. |
| 2026-11-27 | Prisma 7 mit SQLite (lokale Datei) | Vorgabe aus `AGENTS.md`; kein Datenbankserver, einfach mitzuführen. |
| 2026-11-27 | Generator `prisma-client` mit Pflicht-`output` in `generated/prisma` | In Prisma 7 ist `prisma-client` der Standard und `output` verpflichtend; der Client liegt sichtbar im Projekt statt in `node_modules`. |
| 2026-11-27 | SQLite über den Driver-Adapter `better-sqlite3` | Prisma 7 verbindet SQLite nur noch über einen Driver-Adapter. |
| 2026-11-27 | Konfiguration in `prisma.config.ts` | Ab Prisma 7 steht die Datenbank-URL nicht mehr im Schema, sondern in der Config-Datei. |
| 2026-11-27 | Projektdateien von Hand angelegt statt `create-next-app` | Der Ordner enthält bereits `README.md`, `SPEC.md`, `AGENTS.md` und `docs/`; `create-next-app` würde vorhandene Dateien überschreiben. |
| 2026-11-27 | Beträge als ganze Cent (`Int`), Business Rules in reinen Funktionen | Siehe `docs/decisions.md`. |
| 2026-11-27 | Test-Runner Vitest | Schnelle, datenbankfreie Tests der Business Rules. |

## Struktur

| Pfad | Zweck |
|---|---|
| `app/` | Seiten und Layout (App Router): Startseite, `/kunden`, `/kunden/[id]`, `/events`, `/events/[id]`. |
| `components/` | Wiederverwendbare UI (`ui.tsx`) und Formulare (Client-Komponenten). |
| `lib/prisma.ts` | Einzige Prisma-Client-Instanz (Singleton über den SQLite-Adapter). |
| `lib/reservation.ts` | Business Rules (BR2) und Formatierung, testbar ohne Datenbank. |
| `lib/dienstleister.ts` | Business Rule BR1 (Auswahl/Empfehlung) und Werte-Prüfungen, testbar ohne Datenbank. |
| `lib/actions.ts` | Server Actions für Anlegen und Speichern. |
| `prisma/schema.prisma` | Datenmodell: Kunde, Event, Reservierungsnachweis, Dienstleister. |
| `prisma.config.ts` | Prisma-CLI-Konfiguration (Schema, Migrationen, Datenbank-URL). |
| `prisma/migrations/` | Prisma-Migrationen (eingecheckt). |
| `generated/prisma/` | Von Prisma erzeugter Client, gitignoriert. |
| `docs/` | Backlog und diese Architekturdoku. |

## Datenbank

- Verbindung: `DATABASE_URL` aus `.env` (`file:./prisma/dev.db`); die Datei ist gitignoriert.
- Modelle: `Kunde` (1:n zu `Event`, B1), `Event`, `Reservierungsnachweis` (1:0..1 zu `Event`, B8, `eventId @unique`).
- Nach Schemaänderungen: `npx prisma migrate dev` und `npx prisma generate` (der Client wird nicht mehr automatisch erzeugt).

## Noch offen

- Design-Richtung steht in `docs/decisions.md` (ruhig und editorial).
- Tests laufen mit `npm test` (Vitest).
