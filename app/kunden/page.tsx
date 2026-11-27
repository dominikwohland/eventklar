import Link from "next/link";
import { Mail, Phone, UserPlus, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { KundeForm } from "@/components/kunde-form";

export const dynamic = "force-dynamic";

export default async function KundenPage() {
  const kunden = await prisma.kunde.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { events: true } } },
  });

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-12">
      <PageHeader
        eyebrow="Kleist Events"
        title="Kunden"
        description="Alle Auftraggeber und die Anzahl ihrer Events."
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-3">
          {kunden.length === 0 ? (
            <EmptyState
              icon={<Users className="size-5" aria-hidden />}
              title="Noch keine Kunden"
              description="Lege rechts den ersten Kunden an. Danach kannst du Events und Reservierungen erfassen."
            />
          ) : (
            <ul className="space-y-3">
              {kunden.map((kunde) => (
                <li key={kunde.id}>
                  <Link href={`/kunden/${kunde.id}`}>
                    <Card className="flex items-center justify-between gap-4 transition hover:border-accent/40">
                      <div className="space-y-1">
                        <p className="font-medium">{kunde.name}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                          {kunde.email ? (
                            <span className="flex items-center gap-1.5">
                              <Mail className="size-3.5" aria-hidden />
                              {kunde.email}
                            </span>
                          ) : null}
                          {kunde.telefon ? (
                            <span className="flex items-center gap-1.5 tabular-nums">
                              <Phone className="size-3.5" aria-hidden />
                              {kunde.telefon}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-canvas px-3 py-1 text-xs font-medium text-muted tabular-nums">
                        {kunde._count.events}{" "}
                        {kunde._count.events === 1 ? "Event" : "Events"}
                      </span>
                    </Card>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Card className="h-fit space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="size-4 text-accent" aria-hidden />
            <h2 className="font-display text-lg font-semibold">
              Kunde anlegen
            </h2>
          </div>
          <KundeForm />
        </Card>
      </div>
    </main>
  );
}
