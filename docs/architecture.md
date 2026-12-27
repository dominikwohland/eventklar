# Architektur

Diese Datei hält die technische Grundwahl des Projekts fest. Sie ergänzt `AGENTS.md` (Stack, Design, Arbeitsweise) und `SPEC.md` (Fachlichkeit). Änderungen an dieser Wahl werden hier mit Datum und Begründung ergänzt.

## Stand

27. November 2026 — Projekt aufgesetzt. F-001 (Kunde, Event, Reservierungsnachweis), F-002 (Dienstleister) und F-003 (Gewerk, Buchung) umgesetzt. Layout und UI-Bausteine vereinheitlicht.

27. Dezember 2026 — F-004 (Gewerkbudget, Budgetübersicht, Freigabe, Buchung ändern) und F-005 (Aufgabe) umgesetzt. F-006 (Angebotsversion je Event) umgesetzt.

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
| 2026-11-27 | Einheitliche Layout-Bausteine in `components/ui.tsx` | Statt Utilities pro Seite: `Page`, `PageHeader`, `Card`, `FormCard`, `Table`/`THead`/`TBody`/`Tr`/`Th`/`Td`, `Badge`, `EmptyState`, `Field`, `inputClass`, `buttonClass`. So bleiben Abstände, Tabellen und Formulare überall gleich. |
| 2026-11-27 | Navigation als Client-Komponente `components/nav.tsx` | `usePathname` markiert den aktiven Menüpunkt (`aria-current="page"`, Akzentfarbe); zuvor war kein Punkt hervorgehoben. |
| 2026-11-27 | Tailwind v4 liefert CSS über PostCSS (`@tailwindcss/postcss`) | Kein `tailwind.config`: Theme-Tokens stehen in `app/globals.css` (`@theme`). „Kein Styling“ kam von einem veralteten `.next`-Cache; `rm -rf .next` + Neustart behebt das. |

## Struktur

| Pfad | Zweck |
|---|---|
| `app/` | Seiten und Layout (App Router): Startseite, `/kunden`, `/kunden/[id]`, `/events`, `/events/[id]`, `/dienstleister`, `/gewerke`. |
| `components/ui.tsx` | Zentrale UI-Bausteine (Layout, Tabellen, Formulare, Badges, Leerzustände). |
| `components/nav.tsx` | Navigation mit aktivem Menüpunkt. |
| `components/*-form.tsx` | Client-Formulare (Kunde, Event, Reservierung, Dienstleister, Gewerk, Buchung, Aufgabe, Angebot). |
| `components/*-list.tsx` | Listen (Dienstleister mit Auswahlhilfe, Buchungen mit Verbindlichkeits-Badges, Aufgaben nach Fälligkeit, Angebotsversionen mit gültigem Stand). |
| `lib/prisma.ts` | Einzige Prisma-Client-Instanz (Singleton über den SQLite-Adapter). |
| `lib/reservation.ts` | Business Rules (BR2) und Formatierung, testbar ohne Datenbank. |
| `lib/dienstleister.ts` | Business Rule BR1 (Auswahl/Empfehlung) und Werte-Prüfungen, testbar ohne Datenbank. |
| `lib/buchung.ts` | Business Rule BR3 (Verbindlichkeit, Bestätigungsfrist), testbar ohne Datenbank. |
| `lib/angebot.ts` | Business Rule BR5 (verbindliche Angebotsversion) und BR4 bei Angebotsänderungen, testbar ohne Datenbank. |
| `lib/budget.ts` | Business Rule BR4 (Freigabe) und Budgetrechnung je Event und Gewerk, testbar ohne Datenbank. |
| `lib/aufgabe.ts` | Aufgaben: Prüfung, Überfälligkeit, Sortierung und Zählung, testbar ohne Datenbank. |
| `lib/actions.ts` | Server Actions für Anlegen und Speichern. |
| `prisma/schema.prisma` | Datenmodell: Kunde, Event, Reservierungsnachweis, Dienstleister, Gewerk, Buchung, Gewerkbudget, Aufgabe, Angebotsversion. |
| `prisma.config.ts` | Prisma-CLI-Konfiguration (Schema, Migrationen, Datenbank-URL). |
| `prisma/migrations/` | Prisma-Migrationen (eingecheckt). |
| `generated/prisma/` | Von Prisma erzeugter Client, gitignoriert. |
| `docs/` | Backlog und diese Architekturdoku. |

## Datenbank

- Verbindung: standardmäßig `file:./prisma/dev.db`, hinterlegt in `lib/prisma.ts` und `prisma.config.ts` (beide gleich halten). Wer eine andere Datei will, setzt `DATABASE_URL` in einer `.env`. Datenbank und `.env` sind gitignoriert.
- Erststart nach dem Klonen: `npx prisma migrate deploy` legt die Datenbank aus den eingecheckten Migrationen an, `npx prisma generate` erzeugt den Client.
- Modelle: `Kunde` (1:n zu `Event`, B1), `Event`, `Reservierungsnachweis` (1:0..1 zu `Event`, B8, `eventId @unique`), `Dienstleister`, `Gewerk`, `Buchung` (B2/B3/B4; bewusst ohne Eindeutigkeit auf `(eventId, dienstleisterId)`, damit mehrere getrennte Buchungen möglich sind), `Gewerkbudget` (B6/B7; eindeutig je `(eventId, gewerkId)`), `Aufgabe` (B5, ohne Bezug zu einer Buchung), `Angebotsversion` (Ausbau V2, 1:n zu `Event`; eindeutig je `(eventId, versionsnummer)`, `bestaetigtAm` leer = Entwurf).
- Nach Schemaänderungen: `npx prisma migrate dev` und `npx prisma generate` (der Client wird nicht mehr automatisch erzeugt).
- Nur `prisma migrate dev` verwenden, kein `db push` (siehe `docs/decisions.md`).

## Layout und Design

- Design-Richtung „ruhig und editorial“ (siehe `docs/decisions.md`): warmes Stein-Off-White als Grundfläche, Terrakotta `#b4532a` als einzige Akzentfarbe, Fraunces für Überschriften, Inter für Text.
- Theme-Tokens in `app/globals.css` (`@theme`): `canvas`, `surface`, `ink`, `muted`, `line`, `accent`, `accent-ink`; Schriften über `next/font` in `app/layout.tsx`.
- Aufbau jeder Seite: `Page` (zentrierte Spalte `max-w-5xl`, feste Abstände) → `PageHeader` (Eyebrow, Titel, Beschreibung, optionale Aktion) → Inhalt.
- Listen und Tabellen: `Table` mit `THead`/`TBody`/`Tr`/`Th`/`Td`; dezente Trennlinien (`divide-line`), Hover (`hover:bg-canvas/60`), Zahlen rechtsbündig mit `tabular-nums`, Status als `Badge`.
- Formulare: `FormCard` (Icon, Titel, optionaler Fußhinweis) mit `Field` (Label über dem Feld, `*` bei Pflicht, Hinweis/Fehler am Feld), `inputClass` und `buttonClass`.
- Leere Listen nutzen `EmptyState`, Fehler erscheinen am Feld bzw. als Text in Akzentfarbe; Icons durchgängig aus `lucide-react`.

## Entwicklung

- Start: `npm run dev` → http://localhost:3000.
- Bei fehlendem Styling zuerst `rm -rf .next` und neu starten (Cache-Problem bei Tailwind v4), nicht das Setup umbauen.
- Tests: `npm test` (Vitest), Typen: `npx tsc --noEmit`, Lint: `npx eslint .`.
