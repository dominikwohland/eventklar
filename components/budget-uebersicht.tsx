import type { Budget } from "@/lib/budget";
import { formatiereEuro } from "@/lib/reservation";
import { Badge, Card, Table, TBody, Td, Th, THead, Tr } from "./ui";

export function BudgetUebersicht({ budget }: { budget: Budget }) {
  const prozent =
    budget.prozent === null
      ? null
      : budget.prozent.toLocaleString("de-DE", { maximumFractionDigits: 1 });

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">Budget</h2>
        {budget.ueberschritten ? (
          <Badge tone="warning">Budget überschritten</Badge>
        ) : null}
      </div>

      <Card className="space-y-5">
        <dl className="grid gap-5 sm:grid-cols-3">
          <Kennzahl
            label="Gesamtbudget"
            value={formatiereEuro(budget.gesamtplanbudget)}
          />
          <Kennzahl
            label="Verbindliche Kosten"
            value={formatiereEuro(budget.verbindlich)}
          />
          <Kennzahl
            label={budget.verbleibend < 0 ? "Über Budget" : "Verbleibend"}
            value={formatiereEuro(Math.abs(budget.verbleibend))}
          />
        </dl>
        {budget.prozent !== null ? (
          <div className="space-y-2">
            <div className="h-2 overflow-hidden rounded-full bg-line" aria-hidden>
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${Math.min(budget.prozent, 100)}%` }}
              />
            </div>
            <p className="text-sm text-muted tabular-nums">
              {prozent} % des Budgets sind verbindlich gebucht.
            </p>
          </div>
        ) : null}
        <p className="border-t border-line pt-4 text-sm text-muted tabular-nums">
          Noch unverbindlich angefragt oder zugesagt:{" "}
          {formatiereEuro(budget.unverbindlich)} (nicht in den Kosten enthalten).
          Auf Gewerke verplant: {formatiereEuro(budget.verplant)}
          {budget.verplant > budget.gesamtplanbudget
            ? ", mehr als das Gesamtbudget"
            : ""}
          .
        </p>
      </Card>

      {budget.gewerke.length > 0 ? (
        <Table>
          <THead>
            <Th>Gewerk</Th>
            <Th align="right">Plan</Th>
            <Th align="right">Verbindlich</Th>
            <Th align="right">Unverbindlich</Th>
          </THead>
          <TBody>
            {budget.gewerke.map((zeile) => (
              <Tr key={zeile.gewerkId}>
                <Td>
                  <p className="font-medium">{zeile.bezeichnung}</p>
                  {zeile.planungsnotiz ? (
                    <p className="text-xs text-muted">{zeile.planungsnotiz}</p>
                  ) : null}
                  {zeile.ueberschritten ? (
                    <div className="mt-1">
                      <Badge tone="warning">Über Plan</Badge>
                    </div>
                  ) : null}
                </Td>
                <Td align="right" className="tabular-nums">
                  {zeile.plan === null ? "—" : formatiereEuro(zeile.plan)}
                </Td>
                <Td align="right" className="tabular-nums">
                  {formatiereEuro(zeile.verbindlich)}
                </Td>
                <Td align="right" className="text-muted tabular-nums">
                  {formatiereEuro(zeile.unverbindlich)}
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      ) : null}
    </div>
  );
}

function Kennzahl({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="font-display text-2xl font-semibold tabular-nums">
        {value}
      </dd>
    </div>
  );
}
