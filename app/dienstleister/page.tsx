import { Building2, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FormCard, Page, PageHeader } from "@/components/ui";
import { DienstleisterForm } from "@/components/dienstleister-form";
import { DienstleisterList } from "@/components/dienstleister-list";

export const dynamic = "force-dynamic";

export default async function DienstleisterPage() {
  const dienstleister = await prisma.dienstleister.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <Page>
      <PageHeader
        eyebrow="Kleist Events"
        title="Dienstleister"
        description="Anbieter mit Erfahrungsstatus und Kontaktart. Die Auswahlhilfe ordnet die Liste nach Anlass."
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <DienstleisterList dienstleister={dienstleister} />

        <FormCard
          icon={<Building2 className="size-4" aria-hidden />}
          title="Dienstleister anlegen"
          footnote={
            <>
              <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Stamm/Neu und regulär/privat sind unabhängige Merkmale.
            </>
          }
        >
          <DienstleisterForm />
        </FormCard>
      </div>
    </Page>
  );
}
