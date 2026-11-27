import { Building2, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, PageHeader } from "@/components/ui";
import { DienstleisterForm } from "@/components/dienstleister-form";
import { DienstleisterList } from "@/components/dienstleister-list";

export const dynamic = "force-dynamic";

export default async function DienstleisterPage() {
  const dienstleister = await prisma.dienstleister.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-12">
      <PageHeader
        eyebrow="Kleist Events"
        title="Dienstleister"
        description="Anbieter mit Erfahrungsstatus und Kontaktart. Die Auswahlhilfe ordnet die Liste nach Anlass."
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <DienstleisterList dienstleister={dienstleister} />

        <Card className="h-fit space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="size-4 text-accent" aria-hidden />
            <h2 className="font-display text-lg font-semibold">
              Dienstleister anlegen
            </h2>
          </div>
          <DienstleisterForm />
          <p className="flex items-start gap-2 border-t border-line pt-4 text-xs text-muted">
            <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Stamm/Neu und regulär/privat sind unabhängige Merkmale.
          </p>
        </Card>
      </div>
    </main>
  );
}
