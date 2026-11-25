/** Small presentational pieces shared across pages. */

import Link from "next/link";
import { cn } from "@/utils/cn";

export type Status =
  | "submitted"
  | "reviewing"
  | "interview"
  | "accepted"
  | "declined"
  | "withdrawn";

const statusStyles: Record<Status, string> = {
  submitted: "bg-secondary text-foreground",
  reviewing: "bg-ochre/20 text-[#7a5612]",
  interview: "bg-clay/15 text-clay",
  accepted: "bg-primary text-primary-foreground",
  declined: "bg-foreground/10 text-muted-foreground line-through",
  withdrawn: "bg-foreground/5 text-muted-foreground",
};

export const STATUS_STEPS: Status[] = ["submitted", "reviewing", "interview", "accepted"];

export function StatusStamp({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "inline-block rounded-sm px-2 py-0.5 font-mono text-[11px] font-bold tracking-widest uppercase",
        statusStyles[status],
      )}
    >
      {status}
    </span>
  );
}

/** Horizontal progress rail showing where an application is in the pipeline. */
export function StatusRail({ status }: { status: Status }) {
  const reached = STATUS_STEPS.indexOf(status);
  const ended = status === "declined" || status === "withdrawn";
  return (
    <ol className="flex items-center gap-1">
      {STATUS_STEPS.map((step, i) => (
        <li key={step} className="flex flex-1 flex-col gap-1">
          <span
            className={cn(
              "h-1.5 rounded-full",
              ended ? "bg-foreground/10" : i <= reached ? "bg-primary" : "bg-secondary",
            )}
          />
          <span className="text-muted-foreground text-[10px] tracking-wider uppercase">
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function TopicChip({
  name,
  active,
  onClick,
}: {
  name: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const cls = cn(
    "rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
    active
      ? "border-foreground bg-foreground text-background"
      : "border-border bg-card hover:border-foreground",
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={cls}>
      {name}
    </button>
  ) : (
    <span className={cls}>#{name}</span>
  );
}

const compLabels: Record<string, string> = {
  paid: "Paid",
  credit: "For credit",
  volunteer: "Volunteer",
};
export const compensationLabel = (c: string) => compLabels[c] ?? c;

export type PositionCardData = {
  id: number;
  title: string;
  description: string;
  hoursPerWeek: number;
  compensation: string;
  isOpen: boolean;
  lab: { id: number; name: string; department: string };
  topics: { id: number; name: string }[];
  applicantCount?: number;
};

/** An index-card style summary of a position. */
export function PositionCard({ p }: { p: PositionCardData }) {
  return (
    <Link
      href={`/positions/${p.id}`}
      className="group bg-card relative flex flex-col gap-3 rounded-md border-2 border-foreground/80 p-5 shadow-[4px_4px_0_0_var(--foreground)] transition-transform hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--primary)]"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
          {p.lab.department} · {p.lab.name}
        </p>
        {!p.isOpen && <StatusStamp status="withdrawn" />}
      </div>
      <h3 className="text-xl leading-snug font-semibold group-hover:underline">{p.title}</h3>
      <p className="text-muted-foreground line-clamp-3 text-sm">{p.description}</p>
      <div className="flex flex-wrap gap-1.5">
        {p.topics.map((t) => (
          <TopicChip key={t.id} name={t.name} />
        ))}
      </div>
      <div className="mt-auto flex items-center gap-4 border-t border-dashed pt-3 font-mono text-xs">
        <span>{p.hoursPerWeek} hrs/wk</span>
        <span>{compensationLabel(p.compensation)}</span>
        {p.applicantCount !== undefined && (
          <span className="ml-auto">{p.applicantCount} applied</span>
        )}
      </div>
    </Link>
  );
}

export function PageTitle({
  kicker,
  title,
  children,
}: {
  kicker?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-2 border-b-2 border-foreground/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {kicker && (
          <p className="text-clay mb-1 font-mono text-xs font-bold tracking-[0.2em] uppercase">
            {kicker}
          </p>
        )}
        <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-muted-foreground rounded-md border-2 border-dashed p-10 text-center text-sm">
      {children}
    </div>
  );
}

export function Panel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("bg-card rounded-md border-2 border-foreground/80 p-5", className)}>
      {children}
    </section>
  );
}

/** Formats tRPC/Supabase errors for display. */
export const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong.";
