import { Hammer } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { GewerkForm } from "@/components/gewerk-form";

export const dynamic = "force-dynamic";

export default async function GewerkePage() {
  const gewerke = await prisma.gewerk.findMany({
    orderBy: { bezeichnung: "asc" },
    include: { _count: { select: { buchungen: true } } },
  });

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-12">
      <PageHeader
        eyebrow="Kleist Events"
        title="Gewerke"
        description="Leistungsbereiche wie Catering, Technik oder Fotografie. Jede Buchung betrifft genau ein Gewerk."
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-3">
          {gewerke.length === 0 ? (
            <EmptyState
              icon={<Hammer className="size-5" aria-hidden />}
              title="Noch keine Gewerke"
              description="Lege rechts das erste Gewerk an, z. B. Catering. Danach kannst du Dienstleister dafür buchen."
            />
          ) : (
            <ul className="space-y-3">
              {gewerke.map((gewerk) => (
                <li key={gewerk.id}>
                  <Card className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-medium">{gewerk.bezeichnung}</p>
                      {gewerk.beschreibung ? (
                        <p className="text-sm text-muted">
                          {gewerk.beschreibung}
                        </p>
                      ) : null}
                    </div>
                    <Badge tone="muted">
                      {gewerk._count.buchungen}{" "}
                      {gewerk._count.buchungen === 1 ? "Buchung" : "Buchungen"}
                    </Badge>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Card className="h-fit space-y-4">
          <div className="flex items-center gap-2">
            <Hammer className="size-4 text-accent" aria-hidden />
            <h2 className="font-display text-lg font-semibold">
              Gewerk anlegen
            </h2>
          </div>
          <GewerkForm />
        </Card>
      </div>
    </main>
  );
}
