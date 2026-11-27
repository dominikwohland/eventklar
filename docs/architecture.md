# Architektur

Diese Datei hält die technische Grundwahl des Projekts fest. Sie ergänzt `AGENTS.md` (Stack, Design, Arbeitsweise) und `SPEC.md` (Fachlichkeit). Änderungen an dieser Wahl werden hier mit Datum und Begründung ergänzt.

## Stand

27. November 2026 — Projekt aufgesetzt, noch ohne Feature und ohne Datenmodell.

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

## Struktur

| Pfad | Zweck |
|---|---|
| `app/` | Seiten und Layout (App Router), `globals.css` mit Design-Token. |
| `lib/prisma.ts` | Einzige Prisma-Client-Instanz (Singleton über den SQLite-Adapter). |
| `prisma/schema.prisma` | Datenmodell; enthält noch keine Modelle. |
| `prisma.config.ts` | Prisma-CLI-Konfiguration (Schema, Migrationen, Datenbank-URL). |
| `generated/prisma/` | Von Prisma erzeugter Client, gitignoriert. |
| `docs/` | Backlog und diese Architekturdoku. |

## Datenbank

- Verbindung: `DATABASE_URL` aus `.env` (`file:./prisma/dev.db`); die Datei ist gitignoriert.
- Das Schema enthält bewusst noch keine Modelle. Erste Migration und `prisma generate` entstehen mit Feature F-001, weil Prisma 7 zum Generieren Modelle erwartet.

## Noch offen

- Design-Richtung (Richtung, Akzentfarbe, Schrift) wird laut `AGENTS.md` beim ersten Feature festgelegt und dann hier und in `docs/decisions.md` ergänzt.
- Tests: Test-Runner und Business-Rule-Tests kommen mit F-001.
