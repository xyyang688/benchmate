/** Small presentational pieces shared across pages. */

import Link from "next/link";
import { Clock, Users, Wallet } from "lucide-react";
import { cn } from "@/utils/cn";

export type Status =
  | "submitted"
  | "reviewing"
  | "interview"
  | "accepted"
  | "declined"
  | "withdrawn";

const statusStyles: Record<Status, string> = {
  submitted: "bg-blue-100 text-blue-700",
  reviewing: "bg-amber-50 text-amber-700",
  interview: "bg-purple-100 text-purple-700",
  accepted: "bg-green-100 text-green-700",
  declined: "bg-red-50 text-red-600",
  withdrawn: "bg-gray-100 text-gray-500",
};

const statusLabels: Record<Status, string> = {
  submitted: "Submitted",
  reviewing: "Under review",
  interview: "Interview",
  accepted: "Accepted",
  declined: "Declined",
  withdrawn: "Withdrawn",
};

export const STATUS_STEPS: Status[] = ["submitted", "reviewing", "interview", "accepted"];

export function StatusStamp({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", statusStyles[status])}>
      {statusLabels[status]}
    </span>
  );
}

/** Step indicator showing where an application is in the pipeline. */
export function StatusRail({ status }: { status: Status }) {
  const reached = STATUS_STEPS.indexOf(status);
  const ended = status === "declined" || status === "withdrawn";
  return (
    <ol className="flex items-start">
      {STATUS_STEPS.map((step, i) => {
        const done = !ended && i <= reached;
        return (
          <li key={step} className="flex flex-1 flex-col items-center gap-1.5 text-center">
            <div className="flex w-full items-center">
              <span className={cn("h-0.5 flex-1", i === 0 ? "bg-transparent" : done ? "bg-brand" : "bg-gray-200")} />
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold",
                  done ? "bg-brand text-white" : "bg-gray-100 text-gray-400",
                )}
              >
                {i + 1}
              </span>
              <span
                className={cn(
                  "h-0.5 flex-1",
                  i === STATUS_STEPS.length - 1 ? "bg-transparent" : !ended && i < reached ? "bg-brand" : "bg-gray-200",
                )}
              />
            </div>
            <span className={cn("text-[11px]", done ? "text-gray-700" : "text-gray-400")}>{statusLabels[step]}</span>
          </li>
        );
      })}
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
    "rounded-full border px-3.5 py-1 text-[12px] font-medium whitespace-nowrap transition-colors",
    active
      ? "border-brand bg-brand text-white"
      : "border-gray-100 bg-[#F8FAFC] text-gray-500",
    onClick && !active && "hover:border-brand/50 hover:text-brand",
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={cls}>
      {name}
    </button>
  ) : (
    <span className={cls}>{name}</span>
  );
}

const compLabels: Record<string, string> = {
  paid: "Paid",
  credit: "For credit",
  volunteer: "Volunteer",
};
export const compensationLabel = (c: string) => compLabels[c] ?? c;

const compStyles: Record<string, string> = {
  paid: "bg-green-50 text-green-700",
  credit: "bg-blue-50 text-blue-700",
  volunteer: "bg-slate-100 text-slate-700",
};

export function CompBadge({ c }: { c: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", compStyles[c])}>
      <Wallet className="size-3" /> {compensationLabel(c)}
    </span>
  );
}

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

/** Rounded white card summarizing a research position. */
export function PositionCard({ p }: { p: PositionCardData }) {
  const initials = p.lab.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <Link
      href={`/positions/${p.id}`}
      className="group hover:border-brand/50 relative flex flex-col gap-4 rounded-[1.75rem] border border-gray-100 bg-white p-6 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5"
    >
      <div className="flex items-start gap-4">
        <span className="from-brand/15 to-navy/15 text-navy grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br text-sm font-semibold ring-4 ring-gray-50">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="group-hover:text-brand truncate text-lg font-bold text-gray-900 transition-colors duration-300">
            {p.title}
          </h3>
          <p className="truncate text-sm text-gray-500">
            <span className="font-medium text-gray-700">{p.lab.name}</span>
            <span className="ml-1 text-gray-400">· {p.lab.department}</span>
          </p>
        </div>
        {!p.isOpen && <StatusStamp status="withdrawn" />}
      </div>
      <p className="line-clamp-2 text-sm leading-relaxed text-gray-500">{p.description}</p>
      <div className="flex flex-wrap gap-2">
        {p.topics.map((t) => (
          <TopicChip key={t.id} name={t.name} />
        ))}
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
          <Clock className="size-3" /> {p.hoursPerWeek} hrs/week
        </span>
        <CompBadge c={p.compensation} />
        {p.applicantCount !== undefined && (
          <span className="ml-auto inline-flex items-center gap-1 text-gray-400">
            <Users className="size-3" /> {p.applicantCount} applied
          </span>
        )}
      </div>
    </Link>
  );
}

export function PageTitle({
  kicker,
  title,
  subtitle,
  children,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {kicker && <p className="text-brand mb-1 text-sm font-semibold">{kicker}</p>}
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">{title}</h1>
        {subtitle && <p className="mt-1 text-gray-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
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
    <section className={cn("rounded-2xl border border-gray-200 bg-white p-6", className)}>{children}</section>
  );
}

export function StatCard({ label, value, note, tone = "neutral" }: {
  label: string;
  value: number | string;
  note: string;
  tone?: "positive" | "negative" | "neutral";
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
      <p
        className={cn(
          "mt-2 text-sm",
          tone === "positive" ? "text-green-600" : tone === "negative" ? "text-red-600" : "text-gray-500",
        )}
      >
        {note}
      </p>
    </div>
  );
}

/** Formats tRPC/Supabase errors for display. */
export const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong.";
