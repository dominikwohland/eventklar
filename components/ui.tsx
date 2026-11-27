import type { ReactNode } from "react";

/** Einheitlicher Seitenrahmen: zentrierte Spalte, feste Abstände. */
export function Page({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main className={`mx-auto max-w-5xl space-y-8 px-6 py-12 ${className}`}>
      {children}
    </main>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-6 shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="max-w-prose text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1 text-sm font-medium text-ink"
      >
        {label}
        {required ? <span className="text-accent">*</span> : null}
      </label>
      {children}
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
      {error ? <p className="text-xs text-accent">{error}</p> : null}
    </div>
  );
}

export const inputClass =
  "w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 placeholder:text-muted/60";

export const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-60";

export function Badge({
  tone,
  children,
}: {
  tone: "success" | "muted" | "warning";
  children: ReactNode;
}) {
  const tones: Record<typeof tone, string> = {
    success: "bg-accent/10 text-accent ring-1 ring-accent/20",
    muted: "bg-canvas text-muted ring-1 ring-line",
    warning: "bg-amber-100 text-amber-800 ring-1 ring-amber-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-canvas text-muted">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="font-medium text-ink">{title}</p>
        <p className="mx-auto max-w-sm text-sm text-muted">{description}</p>
      </div>
    </div>
  );
}

/** Einheitlicher Tabellenrahmen: Karte mit horizontalem Scroll bei Bedarf. */
export function Table({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={`overflow-hidden p-0 ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">{children}</table>
      </div>
    </Card>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="border-b border-line bg-canvas/60 text-xs uppercase tracking-wide text-muted">
      <tr>{children}</tr>
    </thead>
  );
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-line">{children}</tbody>;
}

export function Tr({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <tr className={`transition-colors hover:bg-canvas/60 ${className}`}>
      {children}
    </tr>
  );
}

export function Th({
  children,
  align = "left",
  className = "",
}: {
  children?: ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <th
      className={`px-6 py-3 font-medium ${
        align === "right" ? "text-right" : ""
      } ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  align = "left",
  className = "",
}: {
  children?: ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <td
      className={`px-6 py-4 ${
        align === "right" ? "text-right" : ""
      } ${className}`}
    >
      {children}
    </td>
  );
}

/** Einheitliche Formularkarte: Icon, Titel, Formular und optionaler Fußhinweis. */
export function FormCard({
  icon,
  title,
  children,
  footnote,
}: {
  icon?: ReactNode;
  title: string;
  children: ReactNode;
  footnote?: ReactNode;
}) {
  return (
    <Card className="h-fit space-y-4">
      <div className="flex items-center gap-2">
        {icon ? <span className="text-accent">{icon}</span> : null}
        <h2 className="font-display text-lg font-semibold">{title}</h2>
      </div>
      {children}
      {footnote ? (
        <div className="flex items-start gap-2 border-t border-line pt-4 text-xs text-muted">
          {footnote}
        </div>
      ) : null}
    </Card>
  );
}
